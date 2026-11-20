import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { ensureRandomDisplayId } from "../lib/order-number"

/** One-off, idempotent: new orders get a random 6-digit display_id (see lib/order-number.ts). */
export default async function enableRandomOrderNumbers({ container }: any) {
  const pg = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  await ensureRandomDisplayId(pg)
  const s = await pg.raw(`select orp_random_display_id() a, orp_random_display_id() b, orp_random_display_id() c`)
  console.log("sample random display ids:", JSON.stringify(s.rows[0]))
}
