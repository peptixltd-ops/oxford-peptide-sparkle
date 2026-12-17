/**
 * Read-only abandoned cart / checkout list for the admin tab.
 * A checkout is a cart with an email and a shipping address that was never completed.
 * "Anonymous" (added later) lists baskets that have items but no email yet: visitors who added to the basket and never reached the
 * checkout form (the email is only attached when they press Pay). Same-basket duplicates created within 30 minutes of each other
 * are collapsed, and baskets that were later taken to the checkout with the same items are left out.
 * "Recovered" means the same email placed an order at or after the cart was created.
 */
const STORE = (process.env.STOREFRONT_URL || "https://oxfordresearchpeptides.com").replace(/\/$/, "")

export type AbandonedFilter = "open" | "recovered" | "all" | "anonymous"

export type AbandonedItem = { title: string; variant?: string | null; quantity: number; total: number }

export type AbandonedReminder = {
  template: string
  flow: string
  status: string
  reason?: string | null
  sent_at: string | null
  created_at: string
  step?: number | null
}

export type AbandonedCartRow = {
  id: string
  created_at: string
  updated_at: string
  email: string
  customer_name: string
  checkout: boolean
  currency: string
  item_total: number
  items: AbandonedItem[]
  reminders: AbandonedReminder[]
  reminders_sent: number
  recovered: boolean
  recovered_order?: { id: string; order_number: string; created_at: string } | null
  restore_url: string
  anonymous?: boolean
  item_count?: number
  last_activity?: string
}

const LIST_SQL = `
with base as (
  select c.id, c.created_at, c.updated_at, c.email, c.currency_code,
    c.shipping_address_id is not null as checkout,
    nullif(trim(both ' ' from concat_ws(' ', sa.first_name, sa.last_name)), '') as address_name,
    nullif(trim(both ' ' from concat_ws(' ', cu.first_name, cu.last_name)), '') as customer_name,
    (select coalesce(sum(li.unit_price * li.quantity), 0) from cart_line_item li
      where li.cart_id = c.id and li.deleted_at is null) as item_total
  from cart c
  left join cart_address sa on sa.id = c.shipping_address_id
  left join customer cu on cu.id = c.customer_id
  where c.deleted_at is null
    and c.email is not null and c.email <> ''
    and c.created_at >= ?
    and (?::boolean or c.email !~* '@example\\.')
    and (
      case when ? = 'open' then c.completed_at is null
           else true end
    )
),
ord as (
  select distinct on (lower(o.email), b.id)
    b.id as cart_id, o.id as order_id, o.created_at as order_at,
    coalesce(o.metadata->>'order_number', '#' || o.display_id::text) as order_number
  from base b
  join "order" o on lower(o.email) = lower(b.email)
    and o.created_at >= b.created_at and o.deleted_at is null
  order by lower(o.email), b.id, o.created_at asc
)
select b.*,
  coalesce(b.address_name, b.customer_name, '') as name,
  (o.order_id is not null) as recovered,
  o.order_id, o.order_number, o.order_at
from base b
left join ord o on o.cart_id = b.id
where (
  case when ? = 'open' then o.order_id is null and b.item_total > 0
       when ? = 'recovered' then o.order_id is not null
       else b.item_total > 0 or o.order_id is not null end
)
order by b.updated_at desc
limit ? offset ?
`

const COUNT_SQL = `
with base as (
  select c.id, c.email, c.completed_at, c.created_at,
    (select coalesce(sum(li.unit_price * li.quantity), 0) from cart_line_item li
      where li.cart_id = c.id and li.deleted_at is null) as item_total
  from cart c
  where c.deleted_at is null
    and c.email is not null and c.email <> ''
    and c.created_at >= ?
    and (?::boolean or c.email !~* '@example\\.')
),
tagged as (
  select b.*,
    exists(select 1 from "order" o where lower(o.email) = lower(b.email) and o.created_at >= b.created_at and o.deleted_at is null) as recovered
  from base b
)
select
  count(*) filter (where item_total > 0 and completed_at is null and not recovered) as open,
  count(*) filter (where recovered) as recovered,
  count(*) filter (where item_total > 0 or recovered) as all
from tagged
`


const ANON_LIST_SQL = `
with a as (
  select c.id, c.created_at, c.updated_at, c.currency_code,
    c.shipping_address_id is not null as checkout,
    (select coalesce(sum(li.unit_price * li.quantity), 0) from cart_line_item li where li.cart_id = c.id and li.deleted_at is null) as item_total,
    (select coalesce(sum(li.quantity), 0) from cart_line_item li where li.cart_id = c.id and li.deleted_at is null) as item_count,
    (select string_agg(li.variant_id || ':' || li.quantity, ',' order by li.variant_id) from cart_line_item li where li.cart_id = c.id and li.deleted_at is null) as sig,
    (select max(greatest(li.created_at, li.updated_at)) from cart_line_item li where li.cart_id = c.id and li.deleted_at is null) as items_at
  from cart c
  where c.deleted_at is null and c.completed_at is null
    and (c.email is null or c.email = '')
    and c.created_at >= ?
),
b as (
  select a.*, greatest(a.updated_at, coalesce(a.items_at, a.updated_at)) as last_activity from a where a.item_total > 0
),
t as (
  select b.*,
    exists (
      select 1 from cart c2
      where c2.deleted_at is null and c2.email is not null and c2.email <> ''
        and c2.created_at >= b.created_at and c2.created_at <= b.last_activity + interval '3 hours'
        and (select string_agg(li.variant_id || ':' || li.quantity, ',' order by li.variant_id) from cart_line_item li where li.cart_id = c2.id and li.deleted_at is null) = b.sig
    ) as went_to_checkout,
    exists (
      select 1 from b b2
      where b2.id <> b.id and b2.sig = b.sig
        and b2.created_at < b.created_at and b2.created_at > b.created_at - interval '30 minutes'
    ) as duplicate
  from b
)
select id, created_at, updated_at, last_activity, currency_code, checkout, item_total, item_count
from t where not went_to_checkout and not duplicate
order by last_activity desc
limit ? offset ?
`

const ANON_COUNT_SQL = `
with a as (
  select c.id, c.created_at, c.updated_at, c.currency_code,
    c.shipping_address_id is not null as checkout,
    (select coalesce(sum(li.unit_price * li.quantity), 0) from cart_line_item li where li.cart_id = c.id and li.deleted_at is null) as item_total,
    (select coalesce(sum(li.quantity), 0) from cart_line_item li where li.cart_id = c.id and li.deleted_at is null) as item_count,
    (select string_agg(li.variant_id || ':' || li.quantity, ',' order by li.variant_id) from cart_line_item li where li.cart_id = c.id and li.deleted_at is null) as sig,
    (select max(greatest(li.created_at, li.updated_at)) from cart_line_item li where li.cart_id = c.id and li.deleted_at is null) as items_at
  from cart c
  where c.deleted_at is null and c.completed_at is null
    and (c.email is null or c.email = '')
    and c.created_at >= ?
),
b as (
  select a.*, greatest(a.updated_at, coalesce(a.items_at, a.updated_at)) as last_activity from a where a.item_total > 0
),
t as (
  select b.*,
    exists (
      select 1 from cart c2
      where c2.deleted_at is null and c2.email is not null and c2.email <> ''
        and c2.created_at >= b.created_at and c2.created_at <= b.last_activity + interval '3 hours'
        and (select string_agg(li.variant_id || ':' || li.quantity, ',' order by li.variant_id) from cart_line_item li where li.cart_id = c2.id and li.deleted_at is null) = b.sig
    ) as went_to_checkout,
    exists (
      select 1 from b b2
      where b2.id <> b.id and b2.sig = b.sig
        and b2.created_at < b.created_at and b2.created_at > b.created_at - interval '30 minutes'
    ) as duplicate
  from b
)
select
  count(*) filter (where not went_to_checkout and not duplicate) as shown,
  count(*) filter (where went_to_checkout) as went_to_checkout,
  count(*) filter (where duplicate and not went_to_checkout) as duplicates,
  count(*) as with_items
from t
`

const ITEMS_SQL = `
select cart_id, coalesce(product_title, title) as title, variant_title as variant,
  quantity, (unit_price * quantity) as total
from cart_line_item
where deleted_at is null and cart_id = any(?)
order by created_at
`

const REMINDERS_SQL = `
select ref_id, template, flow, status, reason, sent_at, created_at,
  nullif(metadata->>'step', '')::int as step
from email_send
where deleted_at is null and flow in ('abandoned_checkout', 'abandoned_cart')
  and ref_id = any(?)
order by created_at
`

function sinceDays(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000)
}

function money(n: number) {
  return Math.round(Number(n || 0) * 100) / 100
}

function mapRow(r: any, items: AbandonedItem[], reminders: AbandonedReminder[]): AbandonedCartRow {
  return {
    id: r.id,
    created_at: new Date(r.created_at).toISOString(),
    updated_at: new Date(r.updated_at).toISOString(),
    email: r.email,
    customer_name: r.name || "",
    checkout: Boolean(r.checkout),
    currency: r.currency_code || "gbp",
    item_total: money(r.item_total),
    items,
    reminders,
    reminders_sent: reminders.filter((x) => x.status === "sent").length,
    recovered: Boolean(r.recovered),
    recovered_order: r.recovered && r.order_id
      ? { id: r.order_id, order_number: r.order_number, created_at: new Date(r.order_at).toISOString() }
      : null,
    restore_url: `${STORE}/cart/restore/${r.id}`,
  }
}

function mapAnon(r: any, items: AbandonedItem[]): AbandonedCartRow {
  return {
    id: r.id,
    created_at: new Date(r.created_at).toISOString(),
    updated_at: new Date(r.last_activity || r.updated_at).toISOString(),
    last_activity: new Date(r.last_activity || r.updated_at).toISOString(),
    email: "",
    customer_name: "",
    checkout: Boolean(r.checkout),
    currency: r.currency_code || "gbp",
    item_total: money(r.item_total),
    item_count: Number(r.item_count || 0),
    items,
    reminders: [],
    reminders_sent: 0,
    recovered: false,
    recovered_order: null,
    anonymous: true,
    restore_url: `${STORE}/cart/restore/${r.id}`,
  }
}

export async function listAbandonedCarts(
  pg: any,
  opts: { filter?: AbandonedFilter; days?: number; include_example?: boolean; limit?: number; offset?: number } = {},
) {
  const filter: AbandonedFilter = opts.filter === "recovered" || opts.filter === "all" || opts.filter === "anonymous" ? opts.filter : "open"
  const days = Math.min(Math.max(Number(opts.days) || 90, 1), 365)
  const limit = Math.min(Math.max(Number(opts.limit) || 50, 1), 200)
  const offset = Math.max(Number(opts.offset) || 0, 0)
  const includeExample = Boolean(opts.include_example)
  const since = sinceDays(days)

  const counts = (await pg.raw(COUNT_SQL, [since, includeExample])).rows[0] || { open: 0, recovered: 0, all: 0 }
  const anonCounts = (await pg.raw(ANON_COUNT_SQL, [since])).rows[0] || {}
  const anonymous = {
    shown: Number(anonCounts.shown || 0),
    went_to_checkout: Number(anonCounts.went_to_checkout || 0),
    duplicates: Number(anonCounts.duplicates || 0),
    with_items: Number(anonCounts.with_items || 0),
  }
  const result_counts = { open: Number(counts.open), recovered: Number(counts.recovered), all: Number(counts.all), anonymous: anonymous.shown }
  if (filter === "anonymous") {
    const { rows: arows } = await pg.raw(ANON_LIST_SQL, [since, limit, offset])
    const aids = arows.map((r: any) => r.id)
    const aItems: Record<string, AbandonedItem[]> = {}
    if (aids.length) {
      for (const it of (await pg.raw(ITEMS_SQL, [aids])).rows) {
        (aItems[it.cart_id] ||= []).push({ title: it.title, variant: it.variant, quantity: Number(it.quantity), total: money(it.total) })
      }
    }
    return {
      filter, days, include_example: includeExample,
      counts: result_counts, anonymous,
      carts: arows.map((r: any) => mapAnon(r, aItems[r.id] || [])),
    }
  }
  const { rows } = await pg.raw(LIST_SQL, [since, includeExample, filter, filter, filter, limit, offset])
  const ids = rows.map((r: any) => r.id)
  const itemsBy: Record<string, AbandonedItem[]> = {}
  const remBy: Record<string, AbandonedReminder[]> = {}
  if (ids.length) {
    const items = (await pg.raw(ITEMS_SQL, [ids])).rows
    for (const it of items) {
      (itemsBy[it.cart_id] ||= []).push({
        title: it.title, variant: it.variant, quantity: Number(it.quantity), total: money(it.total),
      })
    }
    const rems = (await pg.raw(REMINDERS_SQL, [ids])).rows
    for (const s of rems) {
      (remBy[s.ref_id] ||= []).push({
        template: s.template, flow: s.flow, status: s.status, reason: s.reason,
        sent_at: s.sent_at ? new Date(s.sent_at).toISOString() : null,
        created_at: new Date(s.created_at).toISOString(),
        step: s.step ?? (String(s.template).match(/abandoned_checkout_(\d+)/) ? Number(RegExp.$1) : null),
      })
    }
  }
  return {
    filter, days, include_example: includeExample,
    counts: result_counts, anonymous,
    carts: rows.map((r: any) => mapRow(r, itemsBy[r.id] || [], remBy[r.id] || [])),
  }
}

export async function getAbandonedCart(pg: any, id: string) {
  if (!id) return null
  const { rows: one } = await pg.raw(
    `
    with base as (
      select c.id, c.created_at, c.updated_at, c.email, c.currency_code,
        c.shipping_address_id is not null as checkout,
        nullif(trim(both ' ' from concat_ws(' ', sa.first_name, sa.last_name)), '') as address_name,
        nullif(trim(both ' ' from concat_ws(' ', cu.first_name, cu.last_name)), '') as customer_name,
        (select coalesce(sum(li.unit_price * li.quantity), 0) from cart_line_item li
          where li.cart_id = c.id and li.deleted_at is null) as item_total
      from cart c
      left join cart_address sa on sa.id = c.shipping_address_id
      left join customer cu on cu.id = c.customer_id
      where c.id = ? and c.deleted_at is null
    )
    select b.*, coalesce(b.address_name, b.customer_name, '') as name,
      o.id as order_id, coalesce(o.metadata->>'order_number', '#' || o.display_id::text) as order_number, o.created_at as order_at,
      (o.id is not null) as recovered
    from base b
    left join lateral (
      select o.* from "order" o
      where lower(o.email) = lower(b.email) and o.created_at >= b.created_at and o.deleted_at is null
      order by o.created_at asc limit 1
    ) o on true
    `,
    [id],
  )
  if (!one[0]) return null
  const items = (await pg.raw(ITEMS_SQL, [[id]])).rows.map((it: any) => ({
    title: it.title, variant: it.variant, quantity: Number(it.quantity), total: money(it.total),
  }))
  const reminders = (await pg.raw(REMINDERS_SQL, [[id]])).rows.map((s: any) => ({
    template: s.template, flow: s.flow, status: s.status, reason: s.reason,
    sent_at: s.sent_at ? new Date(s.sent_at).toISOString() : null,
    created_at: new Date(s.created_at).toISOString(),
    step: s.step ?? (String(s.template).match(/abandoned_checkout_(\d+)/) ? Number(RegExp.$1) : null),
  }))
  return mapRow(one[0], items, reminders)
}
