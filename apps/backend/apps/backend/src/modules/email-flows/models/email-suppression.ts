import { model } from "@medusajs/framework/utils"

/** Marketing opt-outs (unsubscribe link, one-click List-Unsubscribe, bounces/complaints). */
const EmailSuppression = model.define("email_suppression", {
  id: model.id({ prefix: "esup" }).primaryKey(),
  email: model.text().unique(),
  reason: model.text().default("unsubscribe"),
  source: model.text().nullable(),
})

export default EmailSuppression
