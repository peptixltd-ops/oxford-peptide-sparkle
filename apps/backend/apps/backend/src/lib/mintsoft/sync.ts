import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import {
  createOrderFulfillmentWorkflow,
  createOrderShipmentWorkflow,
  updateInventoryLevelsWorkflow,
} from "@medusajs/medusa/core-flows"
import { MINTSOFT_MODULE } from "../../modules/mintsoft"
import type MintsoftModuleService from "../../modules/mintsoft/service"
import type { MintsoftOrderInput } from "../../modules/mintsoft/client"

/**
 * Everything the integration remembers lives in order.metadata, so no migrations are needed:
 *   mintsoft_order_id       Mintsoft's numeric order id
 *   mintsoft_order_number   OrderNumber we sent (prefix + display_id)
 *   mintsoft_status         sent | error | despatched | cancelled
 *   mintsoft_error          last error message (when status = error)
 *   mintsoft_sent_at / mintsoft_despatched_at / mintsoft_tracking_number / mintsoft_tracking_url
 */
export type MintsoftMeta = {
  mintsoft_order_id?: number
  mintsoft_order_number?: string
  mintsoft_status?: "sent" | "error" | "despatched" | "cancelled"
  mintsoft_error?: string | null
  mintsoft_sent_at?: string
  mintsoft_despatched_at?: string
  mintsoft_tracking_number?: string
  mintsoft_tracking_url?: string
}

const ORDER_FIELDS = [
  "id",
  "display_id",
  "status",
  "email",
  "currency_code",
  "created_at",
  "metadata",
  "total",
  "tax_total",
  "discount_total",
  "shipping_subtotal",
  "shipping_tax_total",
  "items.id",
  "items.title",
  "items.variant_sku",
  "items.variant_title",
  "items.quantity",
  "items.unit_price",
  "items.requires_shipping",
  "items.variant.sku",
  "items.detail.fulfilled_quantity",
  "items.detail.shipped_quantity",
  "shipping_address.*",
  "shipping_methods.name",
  "shipping_methods.shipping_option_id",
  "payment_collections.status",
  "fulfillments.id",
  "fulfillments.shipped_at",
  "fulfillments.canceled_at",
  "fulfillments.items.line_item_id",
  "fulfillments.items.quantity",
]

// ------------------------------------------------------------------ helpers

/** Medusa returns BigNumber objects for money/quantities; normalise to plain numbers */
export const toNum = (v: any): number => {
  if (v === null || v === undefined) return 0
  if (typeof v === "number") return v
  if (typeof v === "string") return Number(v)
  if (typeof v === "object") {
    if ("numeric" in v) return Number((v as any).numeric)
    if ("value" in v) return Number((v as any).value)
    if (typeof v.valueOf === "function") return Number(v.valueOf())
  }
  return Number(v)
}
const round2 = (n: number) => Math.round(n * 100) / 100

const deps = (container: MedusaContainer) => ({
  query: container.resolve(ContainerRegistrationKeys.QUERY),
  logger: container.resolve(ContainerRegistrationKeys.LOGGER),
  orderModule: container.resolve(Modules.ORDER),
  mintsoft: container.resolve<MintsoftModuleService>(MINTSOFT_MODULE),
})

export async function getOrder(container: MedusaContainer, orderId: string): Promise<any | undefined> {
  const { query } = deps(container)
  const { data } = await query.graph({ entity: "order", fields: ORDER_FIELDS, filters: { id: orderId } })
  return data[0]
}

/**
 * Merge keys into order.metadata atomically in the database, so we never overwrite keys that
 * other code (order numbers, email flows) writes at the same moment.
 */
export async function setMeta(container: MedusaContainer, order: { id: string; metadata?: any }, patch: Record<string, any>) {
  const pg: any = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  await pg.raw(
    `update "order" set metadata = coalesce(metadata, '{}'::jsonb) || ?::jsonb, updated_at = now() where id = ?`,
    [JSON.stringify(patch), order.id]
  )
  order.metadata = { ...(order.metadata ?? {}), ...patch }
}

/** The number customers and staff see (#PP482913 → "PP482913"), falling back to prefix + display_id */
export function customerOrderNumber(order: any, prefix: string) {
  const n = String(order?.metadata?.order_number ?? "").replace(/^#/, "").trim()
  return n || `${prefix}${order.display_id}`
}

/** Tracking link for the shipping email when Mintsoft doesn't supply one */
export function royalMailTrackingUrl(number: string) {
  return `https://www.royalmail.com/track-your-item#/tracking-results/${encodeURIComponent(number)}`
}

export function fallbackTrackingUrl(number: string, courier?: string) {
  if (/dpd/i.test(courier ?? "")) return `https://t.17track.net/en#nums=${encodeURIComponent(number)}`
  return "" // empty → the store's email uses its Royal Mail tracking link
}

/** Remaining (not yet fulfilled) quantity per shippable line item */
function remainingItems(order: any) {
  return (order.items ?? [])
    .filter((i: any) => i.requires_shipping !== false)
    .map((i: any) => ({
      id: i.id as string,
      sku: (i.variant_sku || i.variant?.sku || "") as string,
      title: i.title as string,
      unit_price: toNum(i.unit_price),
      quantity: toNum(i.quantity) - toNum(i.detail?.fulfilled_quantity),
    }))
    .filter((i: any) => i.quantity > 0)
}

function paymentOk(order: any, sendOn: string) {
  if (sendOn === "placed") return true
  const statuses: string[] = (order.payment_collections ?? []).map((p: any) => p.status)
  if (sendOn === "authorized") {
    return statuses.some((s) => ["authorized", "partially_captured", "completed"].includes(s))
  }
  return statuses.some((s) => s === "completed")
}

// ------------------------------------------------------- order → Mintsoft

/**
 * UK Highlands, islands & offshore postcodes (the usual DPD "two day" areas).
 * Entries are an area ("HS") or an area with a district range ("PA20-49"). Override with
 * MINTSOFT_REMOTE_POSTCODES if your 3PL uses a different list.
 */
export const DEFAULT_REMOTE_POSTCODES = [
  "AB30-38", "AB41-56", "FK17-21", "G83", "HS", "IV", "KA27-28", "KW", "PA20-49", "PA60-78",
  "PH4-26", "PH30-44", "PH49-50", "ZE", "TR21-25", "PO30-41", "IM", "GY", "JE", "BT",
]

/**
 * Find the Mintsoft courier for a shipping method name. Tries an exact match, then
 * case-insensitive, then "method name starts with key" – so a key of "UK Express" also
 * matches "UK Express - Default Shipping Profile". Longest key wins.
 */
export function lookupCourier(map: Record<string, string>, methodName?: string): string | undefined {
  if (!methodName) return undefined
  const name = methodName.trim()
  if (map[name]) return map[name]
  const lower = name.toLowerCase()
  const keys = Object.keys(map).sort((a, b) => b.length - a.length)
  const exact = keys.find((k) => k.trim().toLowerCase() === lower)
  if (exact) return map[exact]
  const prefix = keys.find((k) => lower.startsWith(k.trim().toLowerCase()))
  return prefix ? map[prefix] : undefined
}

export function isRemotePostcode(postcode: string | undefined, list: string[] = DEFAULT_REMOTE_POSTCODES) {
  const outward = String(postcode ?? "").toUpperCase().replace(/\s+/g, " ").trim().split(" ")[0]
  const m = outward.match(/^([A-Z]{1,2})(\d{1,2})/)
  if (!m) return false
  const [, area, districtStr] = m
  const district = Number(districtStr)
  return list.some((entry) => {
    const e = entry.trim().toUpperCase().match(/^([A-Z]{1,2})(?:(\d{1,2})(?:-(\d{1,2}))?)?$/)
    if (!e || e[1] !== area) return false
    if (e[2] === undefined) return true
    const lo = Number(e[2])
    const hi = e[3] !== undefined ? Number(e[3]) : lo
    return district >= lo && district <= hi
  })
}

export function buildMintsoftOrder(order: any, svc: MintsoftModuleService): MintsoftOrderInput {
  const cfg = svc.config
  const a = order.shipping_address ?? {}
  const items = remainingItems(order)

  const missing = items.filter((i: any) => !i.sku)
  if (missing.length) {
    throw new Error(`Items without a SKU can't be sent to Mintsoft: ${missing.map((i: any) => i.title).join(", ")}`)
  }
  if (!a.address_1 || !a.postal_code || !a.country_code) {
    throw new Error("Order has an incomplete shipping address")
  }

  // ALWAYS Royal Mail Tracked 24 for UK addresses, whatever shipping option the customer picked.
  // (Changed 5 Dec 2026: "UK Express" used to map to DPD and Highlands/NI postcodes to DPD Two Day.)
  // Royal Mail has no Tracked 24 abroad, so non-UK orders use the Royal Mail international service.
  const isUK = String(a.country_code).toUpperCase() === "GB"
  const methodName: string | undefined = order.shipping_methods?.[0]?.name
  const courier: string | undefined = isUK
    ? cfg.defaultCourierService
    : cfg.internationalCourierService || lookupCourier(cfg.courierMap, methodName) || undefined
  const courierId: number | undefined = isUK ? cfg.defaultCourierServiceId : undefined
  // Safety net: never send an order with a non-Royal-Mail courier (or none, which lets Mintsoft pick one).
  if (!courier || !/^(Royal Mail|RM |International Tracked)/i.test(courier)) {
    throw new Error(
      `Refusing to send ${customerOrderNumber(order, cfg.orderPrefix)} to Mintsoft: courier service "${courier ?? "(none)"}" is not Royal Mail. Check MINTSOFT_DEFAULT_COURIER_SERVICE.`
    )
  }

  return {
    ...(cfg.clientId ? { ClientId: cfg.clientId } : {}),
    OrderNumber: customerOrderNumber(order, cfg.orderPrefix),
    ExternalOrderReference: order.id,
    WarehouseId: cfg.warehouseId,
    CourierService: courier,
    ...(courierId ? { CourierServiceId: courierId } : {}),
    FirstName: a.first_name ?? "",
    LastName: a.last_name ?? "",
    CompanyName: a.company || undefined,
    Address1: a.address_1,
    Address2: a.address_2 || undefined,
    Town: a.city ?? "",
    County: a.province || undefined,
    PostCode: a.postal_code,
    Country: String(a.country_code).toUpperCase(),
    Email: order.email ?? undefined,
    Phone: a.phone || undefined,
    Currency: String(order.currency_code ?? "gbp").toUpperCase(),
    OrderValue: round2(toNum(order.total)),
    TotalVat: round2(toNum(order.tax_total)),
    ShippingTotalExVat: round2(toNum(order.shipping_subtotal)),
    ShippingTotalVat: round2(toNum(order.shipping_tax_total)),
    ...(cfg.channel ? { Channel: cfg.channel } : {}),
    OrderItems: items.map((i: any) => ({
      SKU: i.sku,
      Quantity: i.quantity,
      UnitPrice: round2(i.unit_price),
    })),
  }
}

const inFlight = new Set<string>()

export type PushResult =
  | { ok: true; mintsoftOrderId: number; skipped?: false }
  | { ok: false; skipped: true; reason: string }
  | { ok: false; skipped?: false; error: string }

/**
 * Send one Medusa order to Mintsoft. Safe to call repeatedly: an order that already has a
 * Mintsoft id is skipped, and Mintsoft itself rejects a duplicate OrderNumber per client.
 */
export async function pushOrderToMintsoft(
  container: MedusaContainer,
  orderId: string,
  opts: { force?: boolean } = {}
): Promise<PushResult> {
  const { logger, mintsoft } = deps(container)
  if (!mintsoft.isConfigured) return { ok: false, skipped: true, reason: "Mintsoft not configured" }
  if (inFlight.has(orderId)) return { ok: false, skipped: true, reason: "already in progress" }
  inFlight.add(orderId)

  try {
    const order = await getOrder(container, orderId)
    if (!order) return { ok: false, skipped: true, reason: "order not found" }
    const meta: MintsoftMeta = order.metadata ?? {}

    if (meta.mintsoft_order_id) return { ok: false, skipped: true, reason: `already sent (#${meta.mintsoft_order_id})` }
    if (["canceled", "draft", "archived"].includes(order.status))
      return { ok: false, skipped: true, reason: `order is ${order.status}` }
    // Never auto-send orders created before the go-live cut-off (same rule as the catch-up job).
    // The manual "Send to Mintsoft now" button (force) is allowed to send older orders.
    if (!opts.force) {
      const start = mintsoft.config.startDate ? new Date(mintsoft.config.startDate) : undefined
      if (!start || Number.isNaN(start.getTime()))
        return { ok: false, skipped: true, reason: "MINTSOFT_START_DATE not set" }
      if (new Date(order.created_at) < start)
        return { ok: false, skipped: true, reason: "order created before Mintsoft go-live" }
    }
    if (!opts.force && !paymentOk(order, mintsoft.config.sendOn))
      return { ok: false, skipped: true, reason: `payment not yet ${mintsoft.config.sendOn}` }
    if (remainingItems(order).length === 0)
      return { ok: false, skipped: true, reason: "nothing left to fulfil" }

    let payload: MintsoftOrderInput
    try {
      payload = buildMintsoftOrder(order, mintsoft)
    } catch (e: any) {
      await setMeta(container, order, { mintsoft_status: "error", mintsoft_error: e.message })
      logger.warn(`[mintsoft] order ${order.display_id} not sent: ${e.message}`)
      return { ok: false, error: e.message }
    }

    try {
      const { orderId: msId } = await mintsoft.client.createOrder(payload)
      await setMeta(container, order, {
        mintsoft_order_id: msId,
        mintsoft_order_number: payload.OrderNumber,
        mintsoft_status: "sent",
        mintsoft_error: null,
        mintsoft_sent_at: new Date().toISOString(),
      })
      logger.info(`[mintsoft] order ${order.display_id} → Mintsoft #${msId}`)

      if (mintsoft.config.useWebhooks) {
        await registerWebhooks(container, msId, payload.OrderNumber).catch((e) =>
          logger.warn(`[mintsoft] webhook registration failed for #${msId} (polling will still pick it up): ${e.message}`)
        )
      }
      return { ok: true, mintsoftOrderId: msId }
    } catch (e: any) {
      await setMeta(container, order, { mintsoft_status: "error", mintsoft_error: e.message })
      logger.error(`[mintsoft] order ${order.display_id} failed: ${e.message}`)
      return { ok: false, error: e.message }
    }
  } finally {
    inFlight.delete(orderId)
  }
}

async function registerWebhooks(container: MedusaContainer, msOrderId: number, orderNumber: string) {
  const { mintsoft } = deps(container)
  const { backendUrl, webhookSecret } = mintsoft.config
  if (!backendUrl || !webhookSecret) throw new Error("MINTSOFT_BACKEND_URL and MINTSOFT_WEBHOOK_SECRET are required")
  const base = backendUrl.replace(/\/+$/, "")
  const token = encodeURIComponent(webhookSecret)
  await mintsoft.client.addConnectAction(msOrderId, {
    Type: "API",
    SourceOrderId: orderNumber,
    Complete: false,
    ExtraCode1: `${base}/hooks/mintsoft/despatch?token=${token}`,
    ExtraCode2: `${base}/hooks/mintsoft/cancel?token=${token}`,
  })
}

// ------------------------------------------------------- Mintsoft → Medusa

/** Pull tracking info out of a Mintsoft order payload (field names vary by courier/setup) */
export function extractTracking(ms: any): { number: string; url: string } {
  const pick = (...vals: any[]) => vals.find((v) => typeof v === "string" && v.trim())?.trim() ?? ""
  const parcels: any[] = ms?.Parcels ?? ms?.OrderParcels ?? ms?.Packages ?? []
  const number = pick(
    ms?.TrackingNumber,
    ms?.TrackingNumbers,
    ms?.CourierTrackingNumber,
    ms?.TrackingCode,
    ...parcels.map((p) => p?.TrackingNumber)
  )
  const url = pick(ms?.TrackingURL, ms?.TrackingUrl, ms?.TrackingLink, ...parcels.map((p) => p?.TrackingURL ?? p?.TrackingUrl))
  return { number, url }
}

export async function mintsoftState(container: MedusaContainer, ms: any): Promise<"despatched" | "cancelled" | "open"> {
  const { mintsoft } = deps(container)
  let name = String(ms?.OrderStatus ?? ms?.Status ?? "").toUpperCase()
  const id = Number(ms?.OrderStatusId ?? ms?.OrderStatusID)
  if (!Number.isNaN(id)) {
    const names = await mintsoft.statusNames().catch(() => new Map<number, string>())
    name = names.get(id) ?? name
  }
  if (name.includes("CANCEL")) return "cancelled"
  if (name.includes("DESPATCH") || name.includes("DISPATCH") || name.includes("DELIVERED") || name.includes("INVOICE")) return "despatched"
  // Mintsoft moves despatched orders to INVOICED / INVOICEFAILED within seconds; a despatch date is the surest sign
  if (ms?.DespatchDate && !Number.isNaN(Date.parse(ms.DespatchDate))) return "despatched"
  return "open"
}

/**
 * Mark a Medusa order as shipped using a Mintsoft order payload: creates a fulfilment for
 * whatever is still unfulfilled, ships it with the tracking number, and also ships any
 * fulfilments someone created by hand that were never marked shipped.
 */
export async function applyDespatch(container: MedusaContainer, orderId: string, ms: any) {
  const { logger, mintsoft } = deps(container)
  const order = await getOrder(container, orderId)
  if (!order) throw new Error(`Medusa order ${orderId} not found`)
  if ((order.metadata as MintsoftMeta)?.mintsoft_status === "despatched") return { already: true }

  const tracking = extractTracking(ms)
  const carrier: string = String(ms?.CourierServiceName ?? ms?.CourierService ?? "").trim()

  // Don't ship (or email the customer) until Mintsoft has given us a tracking number. Mintsoft can mark an
  // order despatched a moment before the label/tracking is attached – the next poll (every 2 min) picks it up.
  if (!tracking.number) {
    await setMeta(container, order, {
      mintsoft_error: "Despatched in Mintsoft but no tracking number yet – will update automatically",
      mintsoft_tracking_pending_since:
        (order.metadata as MintsoftMeta & Record<string, any>)?.mintsoft_tracking_pending_since ?? new Date().toISOString(),
    })
    logger.warn(`[mintsoft] order ${order.display_id} despatched in Mintsoft but has no tracking number yet – waiting`)
    return { already: false, pending: true, tracking }
  }

  const isRoyalMailNumber = /^[A-Z]{2}\d{9}GB$/i.test(tracking.number)
  const labels = [
    {
      tracking_number: tracking.number,
      tracking_url:
        isRoyalMailNumber || /royal ?mail|^RM /i.test(carrier)
          ? royalMailTrackingUrl(tracking.number)
          : tracking.url || fallbackTrackingUrl(tracking.number, carrier),
      label_url: "",
    },
  ]
  const no_notification = !mintsoft.config.notifyCustomer
  const location_id = mintsoft.config.stockLocationId || undefined

  // 1. ship any existing, unshipped fulfilments
  for (const f of order.fulfillments ?? []) {
    if (f.shipped_at || f.canceled_at) continue
    const items = (f.items ?? [])
      .filter((i: any) => i.line_item_id)
      .map((i: any) => ({ id: i.line_item_id, quantity: toNum(i.quantity) }))
    if (!items.length) continue
    await createOrderShipmentWorkflow(container).run({
      input: { order_id: order.id, fulfillment_id: f.id, items, labels, no_notification },
    })
  }

  // 2. fulfil + ship whatever is left
  const remaining = remainingItems(order).map((i: any) => ({ id: i.id, quantity: i.quantity }))
  if (remaining.length) {
    const { result: fulfillment } = await createOrderFulfillmentWorkflow(container).run({
      input: {
        order_id: order.id,
        items: remaining,
        location_id, // labels are attached by the shipment step, so they aren't duplicated
        no_notification: true, // customer is notified by the shipment step below
        metadata: { source: "mintsoft", mintsoft_order_id: ms?.ID ?? ms?.OrderId ?? null, carrier: carrier || null, courier_service_id: ms?.CourierServiceId ?? null },
      },
    })
    await createOrderShipmentWorkflow(container).run({
      input: { order_id: order.id, fulfillment_id: fulfillment.id, items: remaining, labels, no_notification },
    })
  }

  await setMeta(container, order, {
    mintsoft_status: "despatched",
    mintsoft_error: null,
    mintsoft_despatched_at: new Date().toISOString(),
    mintsoft_tracking_pending_since: null,
    ...(carrier ? { mintsoft_carrier: carrier } : {}),
    ...(tracking.number ? { mintsoft_tracking_number: tracking.number } : {}),
    ...(tracking.url ? { mintsoft_tracking_url: tracking.url } : {}),
  })
  logger.info(`[mintsoft] order ${order.display_id} marked shipped${tracking.number ? ` (${tracking.number})` : ""}`)
  return { already: false, tracking }
}

export async function markCancelledInMintsoft(container: MedusaContainer, orderId: string) {
  const { logger } = deps(container)
  const order = await getOrder(container, orderId)
  if (!order) return
  await setMeta(container, order, { mintsoft_status: "cancelled" })
  // Deliberately NOT cancelling the Medusa order – that involves refunds, so leave it to a human.
  logger.warn(`[mintsoft] order ${order.display_id} was cancelled in Mintsoft – review it in Medusa`)
}

/** Check one order against Mintsoft and apply any despatch/cancel. */
export async function syncOrderStatus(container: MedusaContainer, orderId: string) {
  const { mintsoft } = deps(container)
  const order = await getOrder(container, orderId)
  const msId = (order?.metadata as MintsoftMeta)?.mintsoft_order_id
  if (!order || !msId) return { state: "not-sent" as const }
  const ms = await mintsoft.client.getOrder(msId)
  const state = await mintsoftState(container, ms)
  if (state === "despatched") await applyDespatch(container, orderId, ms)
  if (state === "cancelled" && order.metadata?.mintsoft_status !== "cancelled") await markCancelledInMintsoft(container, orderId)
  return { state, mintsoft: ms }
}

/** Orders in the look-back window, newest first */
export async function recentOrders(container: MedusaContainer, days: number) {
  const { query } = deps(container)
  const since = new Date(Date.now() - days * 86400_000)
  const out: any[] = []
  const take = 200
  for (let skip = 0; ; skip += take) {
    const { data } = await query.graph({
      entity: "order",
      fields: ["id", "display_id", "status", "created_at", "metadata"],
      filters: { created_at: { $gte: since } },
      pagination: { skip, take, order: { created_at: "DESC" } },
    })
    out.push(...data)
    if (data.length < take) break
  }
  return out
}

// ------------------------------------------------------------ stock sync

export async function syncStockFromMintsoft(container: MedusaContainer) {
  const { query, logger, mintsoft } = deps(container)
  const { warehouseId, stockLocationId } = mintsoft.config
  if (!warehouseId || !stockLocationId) {
    throw new Error("MINTSOFT_WAREHOUSE_ID and MINTSOFT_STOCK_LOCATION_ID are required for stock sync")
  }

  const levels = await mintsoft.client.getStockLevels(warehouseId)
  const bySku = new Map<string, number>()
  for (const l of levels ?? []) {
    if (!l?.SKU || l.Bundle) continue
    const sku = String(l.SKU).trim().toUpperCase()
    bySku.set(sku, (bySku.get(sku) ?? 0) + Math.max(0, toNum(l.Level)))
  }

  const updates: { inventory_item_id: string; location_id: string; stocked_quantity: number }[] = []
  const notInMintsoft: string[] = []
  const noLevel: string[] = []
  const take = 500
  for (let skip = 0; ; skip += take) {
    const { data } = await query.graph({
      entity: "inventory_item",
      fields: ["id", "sku", "location_levels.location_id", "location_levels.stocked_quantity"],
      pagination: { skip, take },
    })
    for (const item of data as any[]) {
      if (!item.sku) continue
      const qty = bySku.get(String(item.sku).trim().toUpperCase())
      if (qty === undefined) {
        notInMintsoft.push(item.sku)
        continue
      }
      const level = (item.location_levels ?? []).find((l: any) => l.location_id === stockLocationId)
      if (!level) {
        noLevel.push(item.sku)
        continue
      }
      if (toNum(level.stocked_quantity) !== qty) {
        updates.push({ inventory_item_id: item.id, location_id: stockLocationId, stocked_quantity: qty })
      }
    }
    if (data.length < take) break
  }

  for (let i = 0; i < updates.length; i += 100) {
    await updateInventoryLevelsWorkflow(container).run({ input: { updates: updates.slice(i, i + 100) } })
  }

  logger.info(
    `[mintsoft] stock sync: ${updates.length} level(s) updated` +
      (notInMintsoft.length ? `; ${notInMintsoft.length} SKU(s) not in Mintsoft` : "") +
      (noLevel.length ? `; ${noLevel.length} SKU(s) not stocked at the 3PL location in Medusa` : "")
  )
  return { updated: updates.length, notInMintsoft, noLevel }
}
