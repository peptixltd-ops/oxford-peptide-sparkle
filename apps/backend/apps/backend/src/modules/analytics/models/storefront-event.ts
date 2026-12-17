import { model } from "@medusajs/framework/utils"

const StorefrontEvent = model.define("storefront_event", {
  id: model.id().primaryKey(),
  event_type: model.text(),
  visitor_id: model.text(),
  session_id: model.text(),
  path: model.text().nullable(),
  referrer: model.text().nullable(),
  utm_source: model.text().nullable(),
  utm_medium: model.text().nullable(),
  utm_campaign: model.text().nullable(),
  product_id: model.text().nullable(),
  variant_id: model.text().nullable(),
  quantity: model.number().nullable(),
  value_gbp: model.float().nullable(),
})

export default StorefrontEvent
