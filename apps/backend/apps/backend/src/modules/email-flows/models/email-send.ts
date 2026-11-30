import { model } from "@medusajs/framework/utils"

/** One row per (flow step, recipient, source record). The unique key is the
 * double-send guard: a send is claimed by inserting the row before delivery. */
const EmailSend = model.define("email_send", {
  id: model.id({ prefix: "esend" }).primaryKey(),
  key: model.text().unique(),
  flow: model.text().index(),
  template: model.text(),
  email: model.text().index(),
  ref_id: model.text().nullable(),
  status: model.enum(["pending", "sent", "skipped", "failed"]).default("pending"),
  reason: model.text().nullable(),
  sent_at: model.dateTime().nullable(),
  metadata: model.json().nullable(),
})

export default EmailSend
