import { model } from "@medusajs/framework/utils"

const Subscriber = model.define("subscriber", {
  id: model.id().primaryKey(),
  email: model.text().unique(),
  source: model.text().default("footer"),
  code: model.text().default(""),
  phone: model.text().nullable(),
  email_consent: model.boolean().default(false),
  sms_consent: model.boolean().default(false),
  consent_updated_at: model.dateTime().nullable(),
  welcome_code: model.text().nullable(),
  welcome_code_expires_at: model.dateTime().nullable(),
})

export default Subscriber
