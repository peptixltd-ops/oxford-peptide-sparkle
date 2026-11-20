import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

/**
 * Guest checkouts create a customer with no name, so the admin Orders list
 * falls back to showing the email. After an order is placed, fill any EMPTY
 * customer first/last name from the order's shipping (else billing) address.
 * Existing names are never overwritten.
 */
export async function fillCustomerNameFromOrder(container: any, orderId: string): Promise<boolean> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "order",
    fields: ["id", "customer_id", "shipping_address.first_name", "shipping_address.last_name", "billing_address.first_name", "billing_address.last_name"],
    filters: { id: orderId },
  })
  const o: any = data[0]
  if (!o?.customer_id) return false
  const pick = (k: "first_name" | "last_name") => String(o.shipping_address?.[k] || "").trim() || String(o.billing_address?.[k] || "").trim() || undefined
  const svc = container.resolve(Modules.CUSTOMER)
  const c: any = await svc.retrieveCustomer(o.customer_id, { select: ["id", "first_name", "last_name"] })
  const patch: Record<string, string> = {}
  if (!String(c.first_name || "").trim() && pick("first_name")) patch.first_name = pick("first_name") as string
  if (!String(c.last_name || "").trim() && pick("last_name")) patch.last_name = pick("last_name") as string
  if (!Object.keys(patch).length) return false
  await svc.updateCustomers(c.id, patch)
  return true
}
