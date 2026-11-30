import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { backfillImported } from "../lib/order-number"

export default async function orpOrderNumber({ container }: { container: MedusaContainer }) {
  const n = await backfillImported(container)
  container.resolve(ContainerRegistrationKeys.LOGGER).info(`[orp-order-number] table ready, ${n} imported #PP numbers registered`)
}
