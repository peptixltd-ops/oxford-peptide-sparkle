/**
 * Idempotent import of Oxford Research Peptides (ORP) admin data from Shopify
 * raw exports into Medusa. Run with:
 *   ORP_IMPORT_DIR=/workspace/orp/import npx medusa exec ./src/scripts/import-shopify-orp.ts
 * DRY_RUN=1 prints the plan without writing.
 *
 * Raw exports (orders.json, customers.json, customer-metafields.json,
 * discounts.json, welcome-codes.json) live OUTSIDE the repo because they hold
 * customer PII. They are read-only snapshots of Shopify Admin GraphQL.
 *
 * Selection rule (shared store: ORP, Pondok Peptides, UKPeptideLabs, BuyRetaUK):
 *  - Order is ORP iff every line item has vendor "Oxford Research Peptides".
 *    Orders with any ORP line plus another vendor are reported, not imported.
 *    (sourceName/app/tags are shared by all vendors so they cannot identify ORP.)
 *  - Customer is ORP iff linked to an imported ORP order, or tagged
 *    "newsletter" (tag written only by the ORP site's newsletter sync, which
 *    also sets custom.welcome_code).
 *
 * Writes go through module services, not cart/order workflows, so no
 * order.placed event fires and no notification is sent. Records are keyed by
 * metadata.shopify_id; re-runs update instead of duplicating.
 *
 * This script must not delete or overwrite preview catalogue additions
 * or locked prices in data/preview-catalogue-locks.json (GLOW and manual
 * size/price changes). Locked prices are re-applied at the end of a run.
 */
import { readFileSync } from "node:fs"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { applyPreviewCatalogueLocks } from "./preview-catalogue-locks"

const ORP = "Oxford Research Peptides"
const DIR = process.env.ORP_IMPORT_DIR || "/workspace/orp/import"
const DRY = process.env.DRY_RUN === "1"
const raw = (f: string) => JSON.parse(readFileSync(`${DIR}/raw/${f}`, "utf8"))
const money = (x: any) => Number(x?.shopMoney?.amount ?? 0)
const r2 = (n: number) => Math.round(n * 100) / 100

export function classify(order: any) {
  const vendors = new Set<string>(order.lineItems.nodes.map((l: any) => l.vendor))
  if (!vendors.has(ORP)) return "other"
  return vendors.size === 1 ? "orp" : "mixed"
}

function addr(a: any, fallbackPhone?: string) {
  if (!a) return undefined
  return {
    first_name: a.firstName ?? null, last_name: a.lastName ?? null, company: a.company ?? null,
    address_1: a.address1 ?? null, address_2: a.address2 ?? null, city: a.city ?? null,
    province: a.province ?? null, postal_code: a.zip ?? null,
    country_code: (a.countryCodeV2 || "gb").toLowerCase(), phone: a.phone ?? fallbackPhone ?? null,
  }
}

/** Spread an order-level discount across lines by value; remainder to the largest line. */
function allocate(total: number, weights: number[]) {
  const sum = weights.reduce((a, b) => a + b, 0)
  if (!sum || !total) return weights.map(() => 0)
  const out = weights.map((w) => Math.floor((total * w) / sum * 100) / 100)
  const rest = r2(total - out.reduce((a, b) => a + b, 0))
  const big = weights.indexOf(Math.max(...weights))
  out[big] = r2(out[big] + rest)
  return out
}

export default async function importShopifyOrp({ container }: any) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const pg = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  const customerSvc = container.resolve(Modules.CUSTOMER)
  const orderSvc = container.resolve(Modules.ORDER)
  const promoSvc = container.resolve(Modules.PROMOTION)
  const newsletter = container.resolve("newsletter")

  const orders: any[] = raw("orders.json")
  const customers: any[] = raw("customers.json")
  const welcome = new Map<string, string>(
    raw("customer-metafields.json").map((c: any) => [c.id, c.metafields.nodes.find((m: any) => m.key === "welcome_code")?.value]),
  )

  const groups = { orp: [] as any[], mixed: [] as any[], other: [] as any[] }
  for (const o of orders) groups[classify(o)].push(o)
  const orpCustomerIds = new Set(groups.orp.map((o) => o.customer?.id).filter(Boolean))
  const selCustomers = customers.filter((c) => orpCustomerIds.has(c.id) || c.tags.includes("newsletter"))
  logger.info(`[orp-import] shopify orders=${orders.length} orp=${groups.orp.length} mixed=${groups.mixed.length} other=${groups.other.length}; customers=${customers.length} selected=${selCustomers.length}`)
  for (const o of groups.mixed) logger.warn(`[orp-import] mixed-vendor order skipped ${o.name}`)
  if (DRY) return

  // ---------- context ----------
  const { data: regions } = await query.graph({ entity: "region", fields: ["id", "currency_code"] })
  const region = regions.find((r: any) => r.currency_code === "gbp")
  const { data: channels } = await query.graph({ entity: "sales_channel", fields: ["id", "name"] })
  const channel = channels.find((c: any) => c.name === ORP) || channels[0]
  const { data: variants } = await query.graph({ entity: "product_variant", fields: ["id", "sku", "title", "product.id", "product.title", "product.handle"] })
  const bySku = new Map(variants.map((v: any) => [String(v.sku).toUpperCase(), v]))

  // ---------- customers ----------
  const existing = await customerSvc.listCustomers({}, { take: 100000, relations: ["addresses"] })
  const byShopifyId = new Map<string, any>()
  for (const c of existing as any[]) for (const sid of [c.metadata?.shopify_id, ...(c.metadata?.shopify_ids || [])].filter(Boolean)) byShopifyId.set(sid, c)
  const byEmail = new Map(existing.map((c: any) => [String(c.email).toLowerCase(), c]))
  const customerMap = new Map<string, string>()
  const orderEmail = new Map<string, string>(groups.orp.filter((o) => o.customer && o.email).map((o) => [o.customer.id, o.email]))
  let cCreated = 0, cUpdated = 0, cSkipped = 0
  for (const c of selCustomers) {
    // Phone-only Shopify customers: fall back to the email on their ORP order, else keep email null.
    const email: string | null = (c.defaultEmailAddress?.emailAddress || orderEmail.get(c.id) || "").toLowerCase() || null
    const consent = c.defaultEmailAddress
    const metadata = {
      shopify_id: c.id, shopify_created_at: c.createdAt, shopify_tags: c.tags, shopify_note: c.note || null,
      shopify_state: c.state, email_marketing_state: consent?.marketingState ?? null,
      email_marketing_opt_in_level: consent?.marketingOptInLevel ?? null,
      email_marketing_updated_at: consent?.marketingUpdatedAt ?? null,
      welcome_code: welcome.get(c.id) ?? null, imported_from: "shopify", notifications_disabled: true,
    }
    const base = { email, first_name: c.firstName ?? null, last_name: c.lastName ?? null, phone: c.defaultPhoneNumber?.phoneNumber ?? null }
    const found: any = byShopifyId.get(c.id) || (email ? byEmail.get(email) : undefined)
    let id: string
    if (found) {
      const ids = [...new Set([...(found.metadata?.shopify_ids || [found.metadata?.shopify_id]), c.id].filter(Boolean))]
      // Two Shopify customers sharing an email merge into one Medusa customer; keep the first as shopify_id, all in shopify_ids.
      const merged = { ...(found.metadata || {}), ...metadata, shopify_id: found.metadata?.shopify_id || c.id, shopify_ids: ids }
      await customerSvc.updateCustomers(found.id, { ...base, metadata: merged })
      found.metadata = merged; byShopifyId.set(c.id, found)
      id = found.id; cUpdated++
    } else {
      const [made] = await customerSvc.createCustomers([{ ...base, has_account: false, metadata: { ...metadata, shopify_ids: [c.id] } }])
      id = made.id; cCreated++
      byShopifyId.set(c.id, made); if (email) byEmail.set(email, made)
    }
    customerMap.set(c.id, id)
    // addresses: replace imported ones (keyed by shopify address id) for idempotency
    const cur = await customerSvc.listCustomerAddresses({ customer_id: id })
    const old = cur.filter((a: any) => a.metadata?.shopify_address_id)
    if (old.length) await customerSvc.deleteCustomerAddresses(old.map((a: any) => a.id))
    const addrs = c.addressesV2.nodes.map((a: any) => ({
      ...addr(a), customer_id: id, is_default_shipping: a.id === c.defaultAddress?.id, is_default_billing: a.id === c.defaultAddress?.id,
      metadata: { shopify_address_id: a.id },
    }))
    if (addrs.length) await customerSvc.createCustomerAddresses(addrs)
    await pg.raw(`update customer set created_at = ? where id = ?`, [c.createdAt, id])
    if (email && c.tags.includes("newsletter") && consent?.marketingState === "SUBSCRIBED" && process.env.ORP_IMPORT_SUPPRESS_EMAIL !== "1") {
      const [sub] = await newsletter.listSubscribers({ email })
      const src = c.tags.includes("popup") ? "popup" : c.tags.includes("footer") ? "footer" : "shopify-import"
      if (!sub) await newsletter.createSubscribers({ email, source: src, code: welcome.get(c.id) || "OXFORDWELCOME10", email_consent: true, consent_updated_at: new Date() })
    }
  }
  logger.info(`[orp-import] customers created=${cCreated} updated=${cUpdated} skipped=${cSkipped}`)
  for (const o of groups.orp) {
    const sid = o.customer?.id
    if (sid && !customerMap.has(sid) && byShopifyId.get(sid)) customerMap.set(sid, byShopifyId.get(sid).id)
  }


  // ---------- orders ----------
  const paymentSvc = container.resolve(Modules.PAYMENT)
  const fulfilSvc = container.resolve(Modules.FULFILLMENT)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const { data: locs } = await query.graph({ entity: "stock_location", fields: ["id"] })
  const { data: existingOrders } = await query.graph({ entity: "order", fields: ["id", "metadata", "payment_collections.id", "fulfillments.id"] })
  const extras = new Map(existingOrders.map((o: any) => [o.id, o]))
  const orderByShopify = new Map(existingOrders.filter((o: any) => o.metadata?.shopify_id).map((o: any) => [o.metadata.shopify_id, o.id]))
  let oCreated = 0, oReplaced = 0
  const stats = { captured: 0, refunded: 0, zeroTotal: 0, fulfilments: 0, labels: 0 }
  /**
   * Mirror Shopify payment/refund/fulfilment state with module services only
   * (system payment provider, manual fulfilment provider): no provider charge,
   * no workflow events, no inventory movement, no notifications.
   */
  async function syncPaymentsAndFulfilments(o: any, orderId: string) {
    const total = money(o.totalPriceSet), refunded = money(o.totalRefundedSet)
    if (total > 0) {
      const [pc] = await paymentSvc.createPaymentCollections([{ currency_code: "gbp", amount: total, metadata: { shopify_id: o.id, imported_from: "shopify" } }])
      await link.create({ [Modules.ORDER]: { order_id: orderId }, [Modules.PAYMENT]: { payment_collection_id: pc.id } })
      const session = await paymentSvc.createPaymentSession(pc.id, { provider_id: "pp_system_default", amount: total, currency_code: "gbp", data: {} })
      const payment = await paymentSvc.authorizePaymentSession(session.id, {})
      await paymentSvc.capturePayment({ payment_id: payment.id, amount: total, captured_by: "shopify-import" } as any)
      await orderSvc.addOrderTransactions([{ order_id: orderId, amount: total, currency_code: "gbp", reference: "capture", reference_id: payment.id } as any])
      stats.captured++
      if (refunded > 0) {
        await paymentSvc.refundPayment({ payment_id: payment.id, amount: refunded, created_by: "shopify-import", note: "Shopify refund" } as any)
        await orderSvc.addOrderTransactions([{ order_id: orderId, amount: -refunded, currency_code: "gbp", reference: "refund", reference_id: payment.id } as any])
        stats.refunded++
      }
    } else stats.zeroTotal++
    const ok = o.fulfillments.filter((f: any) => f.status === "SUCCESS")
    if (!ok.length || o.cancelledAt) return
    const { data: [ord] } = await query.graph({ entity: "order", fields: ["id", "items.id", "items.title", "items.variant_sku", "items.quantity", "shipping_address.*"], filters: { id: orderId } })
    for (const [i, f] of ok.entries()) {
      // Shopify fulfilment line split isn't exported; the whole order goes on the first fulfilment, extras carry tracking only.
      const items = i === 0 ? ord.items.map((it: any) => ({ title: it.title, sku: it.variant_sku || "", quantity: it.quantity, barcode: "", line_item_id: it.id })) : []
      const a = ord.shipping_address || {}
      const ful = await fulfilSvc.createFulfillment({
        location_id: locs[0].id, provider_id: "manual_manual", shipped_at: f.createdAt, created_at: f.createdAt,
        delivery_address: { first_name: a.first_name, last_name: a.last_name, address_1: a.address_1, address_2: a.address_2, city: a.city, postal_code: a.postal_code, country_code: a.country_code, province: a.province, phone: a.phone, company: a.company },
        items, labels: f.trackingInfo.map((t: any) => ({ tracking_number: t.number, tracking_url: t.url || "", label_url: "" })),
        metadata: { shopify_order: o.name, carriers: f.trackingInfo.map((t: any) => t.company), imported_from: "shopify" },
      } as any)
      await link.create({ [Modules.ORDER]: { order_id: orderId }, [Modules.FULFILLMENT]: { fulfillment_id: ful.id } })
      stats.fulfilments++; stats.labels += f.trackingInfo.length
    }
    await pg.raw(`update order_item set fulfilled_quantity = quantity, shipped_quantity = quantity, raw_fulfilled_quantity = raw_quantity, raw_shipped_quantity = raw_quantity where order_id = ?`, [orderId])
  }
  const unmapped = new Map<string, number>()
  for (const o of groups.orp) {
    const lines = o.lineItems.nodes
    const shipLines = o.shippingLines.nodes
    const shipDisc = r2(shipLines.reduce((a: number, s: any) => a + money(s.originalPriceSet) - money(s.discountedPriceSet), 0))
    const itemDisc = r2(money(o.totalDiscountsSet) - shipDisc)
    const alloc = allocate(itemDisc, lines.map((l: any) => money(l.originalUnitPriceSet) * l.quantity))
    const code = o.discountCodes.join(",") || "SHOPIFY_DISCOUNT"
    const items = lines.map((l: any, i: number) => {
      const v: any = bySku.get(String(l.sku || "").toUpperCase())
      if (!v) unmapped.set(`${l.sku} ${l.title}`, (unmapped.get(`${l.sku} ${l.title}`) || 0) + 1)
      return {
        title: v?.product?.title || l.title, subtitle: l.variantTitle, product_title: l.title, variant_title: l.variantTitle,
        variant_id: v?.id, product_id: v?.product?.id, product_handle: v?.product?.handle, variant_sku: l.sku,
        quantity: l.quantity, unit_price: money(l.originalUnitPriceSet), requires_shipping: true, is_tax_inclusive: true,
        adjustments: alloc[i] ? [{ code, amount: alloc[i], description: "Shopify discount (allocated)" }] : [],
        metadata: { shopify_title: l.title, shopify_variant_title: l.variantTitle, shopify_vendor: l.vendor, shopify_handle: l.product?.handle ?? null, mapped: !!v },
      }
    })
    const shipping_methods = shipLines.map((s: any) => {
      const d = r2(money(s.originalPriceSet) - money(s.discountedPriceSet))
      return { name: s.title, amount: money(s.originalPriceSet), is_tax_inclusive: true, data: { shopify_code: s.code },
        adjustments: d ? [{ code, amount: d, description: "Shopify shipping discount" }] : [] }
    })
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
    const prev = orderByShopify.get(o.id)
    if (prev) {
      const e: any = extras.get(prev)
      const pcs = (e?.payment_collections || []).filter(Boolean).map((x: any) => x.id)
      const fls = (e?.fulfillments || []).filter(Boolean).map((x: any) => x.id)
      for (const id of pcs) await link.dismiss({ [Modules.ORDER]: { order_id: prev }, [Modules.PAYMENT]: { payment_collection_id: id } })
      for (const id of fls) await link.dismiss({ [Modules.ORDER]: { order_id: prev }, [Modules.FULFILLMENT]: { fulfillment_id: id } })
      if (pcs.length) await paymentSvc.deletePaymentCollections(pcs)
      if (fls.length) await pg.raw(`update fulfillment set deleted_at = now() where id = any(?)`, [fls])
      await orderSvc.deleteOrders([prev]); oReplaced++
    }
    const [made] = await orderSvc.createOrders([{
      region_id: region?.id, sales_channel_id: channel?.id, currency_code: "gbp",
      email: o.email || null, customer_id: o.customer ? customerMap.get(o.customer.id) : undefined,
      status: o.cancelledAt ? "canceled" : o.displayFulfillmentStatus === "FULFILLED" ? "completed" : "pending",
      shipping_address: addr(o.shippingAddress, o.phone), billing_address: addr(o.billingAddress, o.phone),
      items, shipping_methods, metadata, no_notification: true,
    } as any])
    await pg.raw(`update "order" set created_at = ?, canceled_at = ? where id = ?`, [o.processedAt || o.createdAt, o.cancelledAt, made.id])
    // Keep the #PP number reserved and pointing at the (re)created order.
    await pg.raw(`create table if not exists orp_order_number (number bigint primary key, order_id text not null unique, created_at timestamptz not null default now())`)
    await pg.raw(`delete from orp_order_number where order_id = ?`, [prev || ""])
    await pg.raw(`insert into orp_order_number(number, order_id) values (?, ?) on conflict (number) do update set order_id = excluded.order_id`, [Number(o.name.replace(/\D/g, "")), made.id])
    if (!prev) oCreated++
    await syncPaymentsAndFulfilments(o, made.id)
  }
  logger.info(`[orp-import] orders created=${oCreated} replaced=${oReplaced} payments=${JSON.stringify(stats)}`)
  for (const [k, n] of unmapped) logger.warn(`[orp-import] line not mapped to a Medusa variant (kept as custom line): ${k} x${n}`)

  // ---------- promotions (ORP codes only) ----------
  const disc = raw("discounts.json").discountNodes.nodes
  const welcomeCodes: Record<string, number> = raw("welcome-codes.json")
  const ORP_TITLES = /^(OXFORD|WELCOMEBACK10|COMEBACK20|WELCOME10|Bac Water|Welcome 10%|Abandoned Checkout|HALLOWEEN|SAVED10|Saved10)/
  const { data: bacProducts } = await query.graph({ entity: "product", fields: ["id", "handle"], filters: { handle: "bacteriostatic-water" } })
  let pUp = 0, pNew = 0
  const upsert = async (codeStr: string, d: any, shopifyId: string, usage: number | null) => {
    const g = d.customerGets?.value
    const isPct = g?.__typename === "DiscountPercentage"
    const productScoped = d.customerGets?.items?.__typename === "DiscountProducts"
    const expired = d.status !== "ACTIVE"
    const application_method: any = isPct
      ? { type: "percentage", value: r2(g.percentage * 100), target_type: productScoped ? "items" : "order", allocation: "across" }
      : { type: "fixed", value: Number(g.amount.amount), currency_code: "gbp", target_type: productScoped ? "items" : "order", allocation: g.appliesOnEachItem ? "each" : "across", ...(g.appliesOnEachItem ? { max_quantity: 1 } : {}) }
    if (productScoped && bacProducts[0]) application_method.target_rules = [{ attribute: "items.product.id", operator: "in", values: [bacProducts[0].id] }]
    const metadata = { shopify_id: shopifyId, shopify_title: d.title, shopify_status: d.status, shopify_usage_count: usage,
      shopify_starts_at: d.startsAt, shopify_ends_at: d.endsAt, once_per_customer: !!d.appliesOncePerCustomer, confirmed: true, source: "shopify-import" }
    const [cur] = await promoSvc.listPromotions({ code: codeStr })
    if (cur) {
      await promoSvc.updatePromotions([{ id: cur.id, status: expired ? "inactive" : cur.status, metadata: { ...(cur.metadata || {}), ...metadata } } as any]); pUp++
    } else {
      await promoSvc.createPromotions([{ code: codeStr, type: "standard", status: expired ? "inactive" : "active", is_automatic: false, application_method, metadata } as any]); pNew++
    }
  }
  for (const n of disc) {
    const d = n.discount
    if (d.__typename !== "DiscountCodeBasic" || !ORP_TITLES.test(d.title || "")) continue
    if ((d.codesCount?.count || 0) > 1) { for (const [c, u] of Object.entries(welcomeCodes)) await upsert(c, d, n.id, u) }
    else for (const c of d.codes.nodes) await upsert(c.code, d, n.id, d.asyncUsageCount ?? null)
  }
  for (const n of disc) {
    const d = n.discount
    if (d.__typename !== "DiscountAutomaticBasic" || !ORP_TITLES.test(d.title || "")) continue
    const codeStr = String(d.title || "").replace(/\s+/g, "").toUpperCase()
    if (!codeStr) continue
    await upsert(codeStr, d, n.id, d.asyncUsageCount ?? null)
  }
  logger.info(`[orp-import] promotions created=${pNew} updated=${pUp}`)

  // Re-apply manual preview prices so a Shopify re-import cannot overwrite them,
  // and so locked SKUs (GLOW and new sizes) are never left at a catalogue price.
  await applyPreviewCatalogueLocks(container)
}

