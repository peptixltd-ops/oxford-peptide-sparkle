import { randomInt } from "node:crypto"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

/**
 * Shopify-style ORP order numbers: "#PP" + digits ending in 6 (Shopify used
 * PP + n*10 + 6, last imported #PP312976). New numbers continue above the
 * highest one in random steps of 10–300 so they can't be guessed by counting.
 * Uniqueness is enforced by the orp_order_number primary key (retry on clash).
 * Medusa's internal display_id is left untouched.
 */
export const PP_FLOOR = 312976
export const formatPP = (n: number) => `#PP${n}`

export async function ensureOrderNumberTable(pg: any) {
  await pg.raw(`create table if not exists orp_order_number (
    number bigint primary key, order_id text not null unique, created_at timestamptz not null default now())`)
}

export async function assignOrderNumber(container: any, orderId: string): Promise<string> {
  const pg = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  const orderSvc = container.resolve(Modules.ORDER)
  await ensureOrderNumberTable(pg)
  const order = await orderSvc.retrieveOrder(orderId, { select: ["id", "metadata"] })
  if (order.metadata?.order_number) return order.metadata.order_number as string
  const existing = await pg.raw(`select number from orp_order_number where order_id = ?`, [orderId])
  let num: number | undefined = existing.rows[0] ? Number(existing.rows[0].number) : undefined
  for (let i = 0; !num && i < 20; i++) {
    const max = await pg.raw(`select coalesce(max(number), ?) m from orp_order_number`, [PP_FLOOR])
    const candidate = Math.max(Number(max.rows[0].m), PP_FLOOR) + 10 * randomInt(1, 31)
    const ins = await pg.raw(`insert into orp_order_number(number, order_id) values (?, ?) on conflict do nothing returning number`, [candidate, orderId])
    if (ins.rows.length) num = candidate
    else { const again = await pg.raw(`select number from orp_order_number where order_id = ?`, [orderId]); if (again.rows[0]) num = Number(again.rows[0].number) }
  }
  if (!num) throw new Error(`could not allocate order number for ${orderId}`)
  const order_number = formatPP(num)
  await orderSvc.updateOrders(orderId, { metadata: { ...(order.metadata || {}), order_number } })
  return order_number
}

/** Register imported Shopify numbers so they are reserved and shown. */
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
