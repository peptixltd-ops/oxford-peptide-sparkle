import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { storefrontUrl } from "./brand"
import { emailThumbnailUrl } from "./email-images"
import type { EmailItem } from "./layout"

export const ITEM_FIELDS = [
  "items.id", "items.title", "items.product_title", "items.product_subtitle", "items.variant_title",
  "items.quantity", "items.unit_price", "items.total", "items.thumbnail", "items.variant_id", "items.product_handle",
  "items.product.handle", "items.product.thumbnail", "items.variant.thumbnail",
]

export const mapItems = (items: any[] = []): EmailItem[] =>
  items.map((i) => {
    const handle = i.product_handle || i.product?.handle || null
    const thumb = i.thumbnail || i.variant?.thumbnail || i.product?.thumbnail || null
    return {
      title: i.product_title || i.title,
      subtitle: i.product_subtitle || undefined,
      variant: i.variant_title || undefined,
      quantity: Number(i.quantity || 1),
      unit_price: Number(i.unit_price || 0),
      total: i.total != null ? Number(i.total) : Number(i.unit_price || 0) * Number(i.quantity || 1),
      thumbnail: emailThumbnailUrl(thumb, handle),
    }
  })

export const firstName = (...cands: Array<string | null | undefined>) => cands.find((c) => c && String(c).trim()) || undefined

export const cartRestoreUrl = (cartId: string) => `${storefrontUrl()}/cart/restore/${encodeURIComponent(cartId)}`

/** Everything the order confirmation, staff and shipping templates need. */
export async function orderEmailData(container: MedusaContainer, orderId: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "order",
    fields: [
      "id", "email", "display_id", "currency_code", "created_at", "metadata", "customer_id",
      "total", "subtotal", "item_subtotal", "item_total", "shipping_total", "discount_total", "tax_total",
      ...ITEM_FIELDS,
      "shipping_address.*", "billing_address.phone", "customer.first_name", "customer.last_name", "customer.phone",
      "payment_collections.payment_sessions.provider_id", "payment_collections.payments.provider_id",
      "promotions.code",
      "items.adjustments.code", "items.adjustments.amount", "items.adjustments.description",
    ],
    filters: { id: orderId },
  })
  const o: any = data[0]
  if (!o) return null
  const sa = o.shipping_address || {}
  const provider = o.payment_collections?.[0]?.payments?.[0]?.provider_id || o.payment_collections?.[0]?.payment_sessions?.[0]?.provider_id
  return {
    order: o,
    data: {
      order_id: o.id,
      order_number: o.metadata?.order_number || `#${o.display_id}`,
      display_id: o.display_id,
      email: o.email,
      first_name: firstName(sa.first_name, o.customer?.first_name),
      customer_name: [sa.first_name || o.customer?.first_name, sa.last_name || o.customer?.last_name].filter(Boolean).join(" "),
      phone: sa.phone || o.billing_address?.phone || o.customer?.phone || undefined,
      currency: o.currency_code,
      items: mapItems(o.items),
      subtotal: Number(o.item_subtotal ?? o.subtotal ?? 0),
      shipping_total: Number(o.shipping_total ?? 0),
      discount_total: Number(o.discount_total ?? 0),
      discount_codes: [
        ...(o.promotions || []).map((p: any) => p.code),
        ...(o.items || []).flatMap((i: any) => (i.adjustments || []).map((a: any) => a.code)),
      ].filter((c: string) => c && String(c).toUpperCase() !== "PAYBYBANK5").filter((c: string, i: number, arr: string[]) => arr.indexOf(c) === i).join(", ") || undefined,
      pay_by_bank: (o.promotions || []).some((p: any) => String(p.code || "").toUpperCase() === "PAYBYBANK5")
        || (o.items || []).some((i: any) => (i.adjustments || []).some((a: any) => String(a.code || "").toUpperCase() === "PAYBYBANK5")),
      pay_by_bank_amount: (o.items || []).reduce((s: number, i: any) => s + (i.adjustments || []).reduce((t: number, a: any) => t + (String(a.code || "").toUpperCase() === "PAYBYBANK5" ? Number(a.amount || 0) : 0), 0), 0),
      total: Number(o.total ?? 0),
      shipping_address: o.shipping_address || null,
      payment_provider: provider,
      placed_at: new Date(o.created_at).toLocaleString("en-GB", { timeZone: "Europe/London" }),
      order_url: `${storefrontUrl()}/account`,
      admin_url: process.env.MEDUSA_ADMIN_URL ? `${process.env.MEDUSA_ADMIN_URL.replace(/\/$/, "")}/orders/${o.id}` : undefined,
    },
  }
}
