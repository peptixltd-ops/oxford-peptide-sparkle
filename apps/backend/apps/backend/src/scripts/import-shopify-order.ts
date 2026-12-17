/**
 * Import ONE Shopify order (ORP vendor items only) into Medusa, in the same
 * format as import-shopify-orp.ts (module services only: no order.placed event,
 * so no customer email; payment captured on the system provider; fulfilment
 * with tracking labels mirrored).
 *   ORP_ORDER_FILE=/tmp/order.json [DRY_RUN=1] medusa exec ./src/scripts/import-shopify-order.ts
 * The JSON is the Shopify Admin GraphQL `order` node (same fields as the bulk export).
 * Idempotent: refuses if an order with the same metadata.shopify_id exists.
 */
import { readFileSync } from "node:fs"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

const ORP = "Oxford Research Peptides"
const money = (x: any) => Number(x?.shopMoney?.amount ?? 0)
const r2 = (n: number) => Math.round(n * 100) / 100
const addr = (a: any, fallbackPhone?: string) => a && ({
  first_name: a.firstName ?? null, last_name: a.lastName ?? null, company: a.company ?? null,
  address_1: a.address1 ?? null, address_2: a.address2 ?? null, city: a.city ?? null,
  province: a.province ?? null, postal_code: a.zip ?? null,
  country_code: (a.countryCodeV2 || "gb").toLowerCase(), phone: a.phone ?? fallbackPhone ?? null,
})

export default async function importOne({ container }: any) {
  const o = JSON.parse(readFileSync(process.env.ORP_ORDER_FILE as string, "utf8"))
  const DRY = process.env.DRY_RUN === "1"
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const pg = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  const orderSvc = container.resolve(Modules.ORDER)
  const paymentSvc = container.resolve(Modules.PAYMENT)
  const fulfilSvc = container.resolve(Modules.FULFILLMENT)
  const customerSvc = container.resolve(Modules.CUSTOMER)
  const link = container.resolve(ContainerRegistrationKeys.LINK)

  const vendors = new Set<string>(o.lineItems.nodes.map((l: any) => l.vendor))
  if (vendors.size !== 1 || !vendors.has(ORP)) throw new Error(`Not an ORP-only order: ${[...vendors].join(", ")}`)
  const dup = await pg.raw(`select id from "order" where metadata->>'shopify_id' = ? and deleted_at is null`, [o.id])
  if (dup.rows[0]) throw new Error(`Already imported as ${dup.rows[0].id}`)

  const { data: regions } = await query.graph({ entity: "region", fields: ["id", "currency_code"] })
  const region = regions.find((r: any) => r.currency_code === "gbp")
  const { data: channels } = await query.graph({ entity: "sales_channel", fields: ["id", "name"] })
  const channel = channels.find((c: any) => c.name === ORP) || channels[0]
  const { data: variants } = await query.graph({ entity: "product_variant", fields: ["id", "sku", "product.id", "product.title", "product.handle"] })
  const bySku = new Map(variants.map((v: any) => [String(v.sku).toUpperCase(), v]))
  const { data: locs } = await query.graph({ entity: "stock_location", fields: ["id"] })

  // ---- customer (find by shopify id / email, else create like the bulk import) ----
  const c = o.customer
  const email = String(o.email || c?.defaultEmailAddress?.emailAddress || "").toLowerCase() || null
  let customerId: string | undefined
  if (c) {
    const all = await customerSvc.listCustomers({}, { take: 100000 })
    const found: any = all.find((x: any) => [x.metadata?.shopify_id, ...(x.metadata?.shopify_ids || [])].includes(c.id)) || all.find((x: any) => email && String(x.email).toLowerCase() === email)
    if (found) customerId = found.id
    else if (!DRY) {
      const consent = c.defaultEmailAddress
      const [made] = await customerSvc.createCustomers([{
        email, first_name: c.firstName ?? null, last_name: c.lastName ?? null, phone: c.defaultPhoneNumber?.phoneNumber ?? null, has_account: false,
        metadata: { shopify_id: c.id, shopify_ids: [c.id], shopify_created_at: c.createdAt, shopify_tags: c.tags, shopify_state: c.state,
          email_marketing_state: consent?.marketingState ?? null, email_marketing_opt_in_level: consent?.marketingOptInLevel ?? null,
          email_marketing_updated_at: consent?.marketingUpdatedAt ?? null, imported_from: "shopify", notifications_disabled: true },
      }])
      customerId = made.id
    }
  }

  const lines = o.lineItems.nodes
  const shipLines = o.shippingLines.nodes
  const shipDisc = r2(shipLines.reduce((a: number, s: any) => a + money(s.originalPriceSet) - money(s.discountedPriceSet), 0))
  const itemDisc = r2(money(o.totalDiscountsSet) - shipDisc)
  if (itemDisc !== 0 || shipDisc !== 0) throw new Error("Discounted order: use the bulk importer logic (not needed for this order)")
  const items = lines.map((l: any) => {
    const v: any = bySku.get(String(l.sku || "").toUpperCase())
    if (!v) throw new Error(`Unmapped SKU ${l.sku}`)
    return {
      title: v.product?.title || l.title, subtitle: l.variantTitle, product_title: l.title, variant_title: l.variantTitle,
      variant_id: v.id, product_id: v.product?.id, product_handle: v.product?.handle, variant_sku: l.sku,
      quantity: l.quantity, unit_price: money(l.originalUnitPriceSet), requires_shipping: true, is_tax_inclusive: true, adjustments: [],
      metadata: { shopify_title: l.title, shopify_variant_title: l.variantTitle, shopify_vendor: l.vendor, shopify_handle: l.product?.handle ?? null, mapped: true },
    }
  })
  const shipping_methods = shipLines.map((s: any) => ({ name: s.title, amount: money(s.originalPriceSet), is_tax_inclusive: true, data: { shopify_code: s.code }, adjustments: [] }))
  const fulfillments = o.fulfillments.map((f: any) => ({ status: f.status, created_at: f.createdAt, tracking: f.trackingInfo }))
  const metadata = {
    shopify_id: o.id, shopify_order_name: o.name, order_number: o.name, shopify_order_number: o.name.replace(/^#/, ""),
    shopify_created_at: o.createdAt, shopify_processed_at: o.processedAt, shopify_cancelled_at: o.cancelledAt,
    shopify_cancel_reason: o.cancelReason, shopify_closed_at: o.closedAt,
    shopify_financial_status: o.displayFinancialStatus, shopify_fulfillment_status: o.displayFulfillmentStatus,
    shopify_source: o.app?.name ?? o.sourceName, shopify_tags: o.tags, shopify_discount_codes: o.discountCodes,
    shopify_subtotal: money(o.subtotalPriceSet), shopify_total_discounts: money(o.totalDiscountsSet),
    shopify_total_shipping: money(o.totalShippingPriceSet), shopify_total_tax: money(o.totalTaxSet),
    shopify_total: money(o.totalPriceSet), shopify_current_total: money(o.currentTotalPriceSet),
    shopify_total_refunded: money(o.totalRefundedSet), shopify_fulfillments: fulfillments,
    tracking_numbers: fulfillments.flatMap((f: any) => f.tracking.map((t: any) => `${t.company || ""} ${t.number}`.trim())),
    note: o.note || null, imported_from: "shopify", notifications_disabled: true,
  }
  logger.info(`[orp-import-one] ${o.name} items=${items.length} total=${money(o.totalPriceSet)} customer=${customerId || "none"} dry=${DRY}`)
  if (DRY) return

  const [made] = await orderSvc.createOrders([{
    region_id: region?.id, sales_channel_id: channel?.id, currency_code: "gbp",
    email, customer_id: customerId,
    status: o.cancelledAt ? "canceled" : o.displayFulfillmentStatus === "FULFILLED" ? "completed" : "pending",
    shipping_address: addr(o.shippingAddress, o.phone), billing_address: addr(o.billingAddress, o.phone),
    items, shipping_methods, metadata, no_notification: true,
  } as any])
  await pg.raw(`update "order" set created_at = ?, canceled_at = ? where id = ?`, [o.processedAt || o.createdAt, o.cancelledAt, made.id])
  await pg.raw(`create table if not exists orp_order_number (number bigint primary key, order_id text not null unique, created_at timestamptz not null default now())`)
  await pg.raw(`insert into orp_order_number(number, order_id) values (?, ?) on conflict (number) do update set order_id = excluded.order_id`, [Number(o.name.replace(/\D/g, "")), made.id])

  // ---- payment (captured, system provider) ----
  const total = money(o.totalPriceSet), refunded = money(o.totalRefundedSet)
  if (total > 0 && /PAID|PARTIALLY_REFUNDED|REFUNDED/.test(o.displayFinancialStatus)) {
    const [pc] = await paymentSvc.createPaymentCollections([{ currency_code: "gbp", amount: total, metadata: { shopify_id: o.id, imported_from: "shopify" } }])
    await link.create({ [Modules.ORDER]: { order_id: made.id }, [Modules.PAYMENT]: { payment_collection_id: pc.id } })
    const session = await paymentSvc.createPaymentSession(pc.id, { provider_id: "pp_system_default", amount: total, currency_code: "gbp", data: {} })
    const payment = await paymentSvc.authorizePaymentSession(session.id, {})
    await paymentSvc.capturePayment({ payment_id: payment.id, amount: total, captured_by: "shopify-import" } as any)
    await orderSvc.addOrderTransactions([{ order_id: made.id, amount: total, currency_code: "gbp", reference: "capture", reference_id: payment.id } as any])
    if (refunded > 0) {
      await paymentSvc.refundPayment({ payment_id: payment.id, amount: refunded, created_by: "shopify-import", note: "Shopify refund" } as any)
      await orderSvc.addOrderTransactions([{ order_id: made.id, amount: -refunded, currency_code: "gbp", reference: "refund", reference_id: payment.id } as any])
    }
  }

  // ---- fulfilment(s) with tracking ----
  const ok = o.fulfillments.filter((f: any) => f.status === "SUCCESS")
  if (ok.length && !o.cancelledAt) {
    const { data: [ord] } = await query.graph({ entity: "order", fields: ["id", "items.id", "items.title", "items.variant_sku", "items.quantity", "shipping_address.*"], filters: { id: made.id } })
    for (const [i, f] of ok.entries()) {
      const fitems = i === 0 ? ord.items.map((it: any) => ({ title: it.title, sku: it.variant_sku || "", quantity: it.quantity, barcode: "", line_item_id: it.id })) : []
      const a = ord.shipping_address || {}
      const ful = await fulfilSvc.createFulfillment({
        location_id: locs[0].id, provider_id: "manual_manual", shipped_at: f.createdAt, created_at: f.createdAt,
        delivery_address: { first_name: a.first_name, last_name: a.last_name, address_1: a.address_1, address_2: a.address_2, city: a.city, postal_code: a.postal_code, country_code: a.country_code, province: a.province, phone: a.phone, company: a.company },
        items: fitems, labels: f.trackingInfo.map((t: any) => ({ tracking_number: t.number, tracking_url: t.url || "", label_url: "" })),
        metadata: { shopify_order: o.name, carriers: f.trackingInfo.map((t: any) => t.company), imported_from: "shopify" },
      } as any)
      await link.create({ [Modules.ORDER]: { order_id: made.id }, [Modules.FULFILLMENT]: { fulfillment_id: ful.id } })
    }
    await pg.raw(`update order_item set fulfilled_quantity = quantity, shipped_quantity = quantity, raw_fulfilled_quantity = raw_quantity, raw_shipped_quantity = raw_quantity where order_id = ?`, [made.id])
  }
  logger.info(`[orp-import-one] created ${made.id} display_id=${made.display_id} number=${o.name}`)
}
