import { model } from "@medusajs/framework/utils"

const ReferralAccount = model.define("referral_account", {
  id: model.id().primaryKey(),
  email: model.text().unique(),
  email_key: model.text().index(),
  customer_id: model.text().nullable(),
  code: model.text().unique(),
  phone: model.text().nullable(),
  redemptions: model.hasMany(() => ReferralRedemption, { mappedBy: "account" }),
})

const ReferralRedemption = model.define("referral_redemption", {
  id: model.id().primaryKey(),
  friend_email: model.text().index(),
  friend_email_key: model.text().index(),
  friend_phone: model.text().nullable(),
  friend_code: model.text().unique(),
  friend_code_expires_at: model.dateTime(),
  friend_promo_id: model.text().nullable(),
  status: model.enum(["pending", "qualified", "rejected", "rewarded", "void", "capped"]).default("pending"),
  order_id: model.text().nullable(),
  ordered_at: model.dateTime().nullable(),
  reward_due_at: model.dateTime().nullable(),
  reward_code: model.text().nullable(),
  reward_expires_at: model.dateTime().nullable(),
  reward_promo_id: model.text().nullable(),
  reward_issued_at: model.dateTime().nullable(),
  rejection_reason: model.text().nullable(),
  shipping_postcode: model.text().nullable(),
  shipping_fingerprint: model.text().nullable(),
  account: model.belongsTo(() => ReferralAccount, { mappedBy: "redemptions" }),
})

export { ReferralAccount, ReferralRedemption }
