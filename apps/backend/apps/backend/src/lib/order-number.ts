import { randomInt } from "node:crypto"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

/**
 * ORP order numbers are "#PP" + 6 random digits (e.g. #PP482913), never
 * sequential. The number is picked by the database when the order row is
 * created (orp_random_display_id(), the default of "order".display_id), so the
 * admin, API, emails and storefront all show the same digits: admin "#482913",
 * customer "#PP482913". It is unique across orders and the reserved
 * orp_order_number table (which also holds the imported Shopify #PP3xxxxx
 * numbers). Existing orders are not renumbered.
 */
export const PP_FLOOR = 312976
export const formatPP = (n: number) => `#PP${n}`

export async function ensureOrderNumberTable(pg: any) {
  await pg.raw(`create table if not exists orp_order_number (
    number bigint primary key, order_id text not null unique, created_at timestamptz not null default now())`)
}

/** Idempotent: installs the random display_id generator + column default. */
export async function ensureRandomDisplayId(pg: any) {
  await ensureOrderNumberTable(pg)
  await pg.raw(`create or replace function orp_random_display_id() returns integer language plpgsql as $f$
    declare n integer; tries integer := 0;
    begin
      loop
        n := 100000 + floor(random() * 900000)::integer;
        exit when not exists (select 1 from "order" where display_id = n)
              and not exists (select 1 from orp_order_number where number = n);
        tries := tries + 1;
        if tries > 200 then raise exception 'no free order number'; end if;
      end loop;
      return n;
    end $f$`)
  await pg.raw(`alter table "order" alter column display_id set default orp_random_display_id()`)
}

export async function assignOrderNumber(container: any, orderId: string): Promise<string> {
  const pg = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  const orderSvc = container.resolve(Modules.ORDER)
  await ensureOrderNumberTable(pg)
  const order = await orderSvc.retrieveOrder(orderId, { select: ["id", "display_id", "metadata"] })
  if (order.metadata?.order_number) return order.metadata.order_number as string
  const existing = await pg.raw(`select number from orp_order_number where order_id = ?`, [orderId])
  let num: number | undefined = existing.rows[0] ? Number(existing.rows[0].number) : undefined
  // New orders already carry a random 6-digit display_id: reuse it so admin and customer match.
  if (!num && Number(order.display_id) >= 100000) {
    const ins = await pg.raw(`insert into orp_order_number(number, order_id) values (?, ?) on conflict do nothing returning number`, [order.display_id, orderId])
    if (ins.rows.length) num = Number(order.display_id)
  }
  // Fallback (old-style row or clash): random 6 digits, unique via the primary key.
  for (let i = 0; !num && i < 50; i++) {
    const candidate = randomInt(100000, 1000000)
    const taken = await pg.raw(`select 1 from "order" where display_id = ? and id <> ?`, [candidate, orderId])
    if (taken.rows.length) continue
    const ins = await pg.raw(`insert into orp_order_number(number, order_id) values (?, ?) on conflict do nothing returning number`, [candidate, orderId])
    if (ins.rows.length) num = candidate
    else { const again = await pg.raw(`select number from orp_order_number where order_id = ?`, [orderId]); if (again.rows[0]) num = Number(again.rows[0].number) }
  }
  if (!num) throw new Error(`could not allocate order number for ${orderId}`)
  const order_number = formatPP(num)
  await orderSvc.updateOrders(orderId, { metadata: { ...(order.metadata || {}), order_number } })
  return order_number
}

export async function backfillImported(container: any) {
  const pg = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  await ensureOrderNumberTable(pg)
  const rows = (await pg.raw(`select id, metadata from "order" where deleted_at is null and metadata->>'shopify_order_name' like '#PP%'`)).rows
  for (const r of rows) {
    const name = r.metadata.shopify_order_name as string
    await pg.raw(`insert into orp_order_number(number, order_id) values (?, ?) on conflict do nothing`, [Number(name.slice(3)), r.id])
    if (r.metadata.order_number !== name) await pg.raw(`update "order" set metadata = metadata || jsonb_build_object('order_number', ?::text) where id = ?`, [name, r.id])
  }
  return rows.length
}
