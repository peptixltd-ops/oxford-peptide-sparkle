import test from "node:test"
import assert from "node:assert/strict"
import {
  CREDIT_MIN_SPEND,
  FRIEND_EXPIRY_DAYS,
  REFERRAL_AMOUNT,
  REFERRAL_MIN_SPEND,
  REWARD_EXPIRY_DAYS,
  WELCOME_AMOUNT,
  REFERRAL_MONTHLY_CAP,
  addressFingerprint,
  blocksNewCustomer,
  creditAmount,
  creditDenial,
  creditExpiryDays,
  creditMinSpend,
  emailKey,
  existingWelcomeCode,
  goodsSubtotal,
  hasPriorOrder,
  isCreditCode,
  isPaidOrder,
  londonMonthKey,
  mintCreditCode,
  mintReferralCode,
  monthlyRewardsUsed,
  normalizePhone,
  phonesMatch,
  planNewsletter,
  planPostPurchaseReferral,
  planReward,
  referralEmailKey,
  referralShareText,
  referralSmsKey,
  selfReferral,
  shouldMintWelcome,
  spendAllowsCredit,
} from "./credit-codes"

const now = new Date("2026-12-17T12:00:00Z")

test("credit and referral codes use the public prefixes", () => {
  const credit = mintCreditCode(() => Uint8Array.from([0, 1, 2, 3, 4, 5, 6, 7]))
  const referral = mintReferralCode(() => Uint8Array.from([0, 1, 2, 3, 4, 5]))
  assert.equal(isCreditCode(credit), true)
  assert.equal(isCreditCode(referral), false)
  assert.match(referral, /^ORPR-/)
  assert.equal(isCreditCode("OXFORDWELCOME10"), false)
  assert.equal(isCreditCode("paybybank5"), false)
})

test("email keys collapse plus aliases and phone numbers normalise", () => {
  assert.equal(emailKey("  Ada+lab@Example.com "), "ada@example.com")
  assert.equal(emailKey("ada@example.com"), emailKey("ada+shop@example.com"))
  assert.equal(normalizePhone("07123 456789"), "+447123456789")
  assert.equal(normalizePhone("+44 (0) 7123 456789"), "+447123456789")
  assert.equal(phonesMatch("07123456789", "+447123456789"), true)
  assert.equal(phonesMatch("07123456789", "07111000000"), false)
  assert.equal(normalizePhone(""), null)
})

test("address fingerprints need both line and postcode", () => {
  assert.equal(addressFingerprint("131a Movers Lane", "ig11 7uq"), addressFingerprint("131A, Movers Lane", "IG11 7UQ"))
  assert.equal(addressFingerprint("131a Movers Lane", ""), null)
  assert.equal(addressFingerprint("10 High Street", "IG11 7UQ") === addressFingerprint("131a Movers Lane", "IG11 7UQ"), false)
})

test("self-referral matches email, phone, or the same delivery address", () => {
  assert.equal(selfReferral({ referrerEmail: "ada@example.com", friendEmail: "ada+1@example.com" }), "email")
  assert.equal(selfReferral({
    referrerEmail: "ada@example.com",
    friendEmail: "bea@example.com",
    referrerPhones: ["07123456789"],
    friendPhones: ["+447123456789"],
  }), "phone")
  assert.equal(selfReferral({
    referrerEmail: "ada@example.com",
    friendEmail: "bea@example.com",
    referrerAddresses: [{ line1: "1 Lab Road", postcode: "OX1 1AA" }],
    friendAddress: { line1: "1 Lab Road", postcode: "OX11AA" },
  }), "address")
  assert.equal(selfReferral({
    referrerEmail: "ada@example.com",
    friendEmail: "bea@example.com",
    referrerAddresses: [{ line1: "1 Lab Road", postcode: "OX1 1AA" }],
    friendAddress: { line1: "9 Other Street", postcode: "OX1 1AA" },
  }), null)
})

test("welcome codes are minted once, and checkout never mints one", () => {
  assert.equal(shouldMintWelcome(null, "popup"), true)
  assert.equal(shouldMintWelcome(null, "checkout"), false)
  assert.equal(shouldMintWelcome({ code: "OXFORDWELCOME10" }, "footer"), false)
  assert.equal(shouldMintWelcome({ code: "", welcome_code: null }, "popup"), true)
  assert.equal(shouldMintWelcome({ welcome_code: "OXF5-AAAAAAAA" }, "popup"), false)
  assert.equal(existingWelcomeCode({ code: "OXFORDWELCOME10" }), "OXFORDWELCOME10")
  const smsWithoutPhone = planNewsletter({ existing: null, source: "popup", smsConsent: true, phone: null })
  assert.equal(smsWithoutPhone.smsConsent, true)
  assert.equal(smsWithoutPhone.mint, true)
  const optedOut = planNewsletter({ existing: null, source: "popup", smsConsent: false, phone: null })
  assert.equal(optedOut.smsConsent, false)
  assert.equal(optedOut.mint, true)
  const checkout = planNewsletter({ existing: { code: "" }, source: "checkout", smsConsent: false, phone: "+447123456789" })
  assert.equal(checkout.mint, false)
  assert.equal(checkout.sendWelcome, false)
  const again = planNewsletter({ existing: { welcome_code: "OXF5-AAAAAAAA" }, source: "footer", smsConsent: false, phone: null })
  assert.equal(again.mint, false)
})

test("£5 credits require £30 of goods and the right customer", () => {
  assert.equal(spendAllowsCredit(29.99), false)
  assert.equal(spendAllowsCredit(CREDIT_MIN_SPEND), true)
  assert.equal(goodsSubtotal({ itemSubtotal: "", items: [{ unit_price: 20, quantity: 2 }] }), 40)
  assert.equal(goodsSubtotal({ itemSubtotal: 0, items: [{ unit_price: 20, quantity: 2 }] }), 40)
  const base = {
    kind: "welcome" as const,
    expiresAt: "2027-01-16T00:00:00Z",
    now,
    itemSubtotal: 40,
    boundEmail: "ada@example.com",
    cartEmail: "ada+lab@example.com",
    requireEmail: true,
    priorOrder: false,
    selfReferralHit: false,
  }
  assert.equal(creditDenial(base), null)
  assert.equal(creditDenial({ ...base, itemSubtotal: 29 }), "This code needs an order of £30 or more before delivery.")
  assert.equal(creditDenial({ ...base, expiresAt: "2026-12-01T00:00:00Z" }), "This code has expired.")
  assert.equal(creditDenial({ ...base, cartEmail: "bea@example.com" }), "This code can only be used with the email it was issued to.")
  assert.equal(creditDenial({ ...base, priorOrder: true }), "This code is for a first order only.")
  assert.equal(creditDenial({ ...base, kind: "friend", itemSubtotal: 80, priorOrder: true }), "This referral code is for new customers only.")
  assert.equal(creditDenial({ ...base, kind: "friend", itemSubtotal: 40 }), "This code needs an order of £50 or more before delivery.")
  assert.equal(creditDenial({ ...base, kind: "friend", itemSubtotal: 80, selfReferralHit: true }), "This referral code can't be used with these details.")
  assert.equal(creditDenial({ ...base, kind: "reward", itemSubtotal: 80, priorOrder: true }), null)
  assert.equal(creditDenial({ ...base, kind: "reward", itemSubtotal: 49, priorOrder: true }), "This code needs an order of £50 or more before delivery.")
  assert.equal(creditDenial({ ...base, cartEmail: null, requireEmail: false }), null)
  assert.equal(creditDenial({ ...base, cartEmail: null, requireEmail: true }), "This code can only be used with the email it was issued to.")
})

test("a prior paid or refunded order blocks a new-customer code, a cancellation does not", () => {
  assert.equal(blocksNewCustomer({ status: "canceled", payment_status: "captured" }), false)
  assert.equal(blocksNewCustomer({ payment_status: "refunded" }), true)
  assert.equal(blocksNewCustomer({ payment_status: "captured" }), true)
  assert.equal(isPaidOrder({ payment_status: "captured", refunded: true }), false)
  assert.equal(hasPriorOrder([{ id: "current", payment_status: "captured" }, { id: "old", status: "canceled", payment_status: "captured" }], "current"), false)
  assert.equal(hasPriorOrder([{ id: "old", payment_status: "partially_refunded" }], "current"), true)
})

test("referral rewards wait 14 days, stop on cancel or refund, and cap at 10 a calendar month", () => {
  const orderedAt = new Date("2026-12-01T00:00:00Z")
  assert.equal(planReward({ now: new Date("2026-12-10T00:00:00Z"), orderedAt, canceled: false, refunded: false, rewardsThisMonth: 0 }), "wait")
  assert.equal(planReward({
    now: new Date("2026-12-15T00:00:00Z"),
    orderedAt,
    canceled: false,
    refunded: false,
    rewardsThisMonth: 0,
  }), "issue")
  assert.equal(planReward({
    now: new Date("2026-12-15T00:00:00Z"),
    orderedAt,
    canceled: true,
    refunded: false,
    rewardsThisMonth: 0,
  }), "void")
  assert.equal(planReward({
    now: new Date("2026-12-15T00:00:00Z"),
    orderedAt,
    canceled: false,
    refunded: true,
    rewardsThisMonth: 0,
  }), "void")
  assert.equal(planReward({
    now: new Date("2026-12-15T00:00:00Z"),
    orderedAt,
    canceled: false,
    refunded: false,
    rewardsThisMonth: REFERRAL_MONTHLY_CAP,
  }), "capped")
  assert.equal(planReward({
    now: new Date("2026-12-15T00:00:00Z"),
    orderedAt,
    canceled: false,
    refunded: false,
    rewardsThisMonth: 3,
    alreadyIssued: true,
  }), "wait")
  assert.equal(londonMonthKey(new Date("2026-12-31T23:30:00Z")), "2026-12")
  assert.equal(monthlyRewardsUsed(["2026-12-01T00:00:00Z", "2026-11-30T00:00:00Z", null], now), 1)
})

test("referral rewards are £10 at £50, while the newsletter credit stays £5 at £30", () => {
  assert.equal(creditAmount("welcome"), WELCOME_AMOUNT)
  assert.equal(creditAmount("friend"), REFERRAL_AMOUNT)
  assert.equal(creditAmount("reward"), REFERRAL_AMOUNT)
  assert.equal(creditMinSpend("welcome"), CREDIT_MIN_SPEND)
  assert.equal(creditMinSpend("friend"), REFERRAL_MIN_SPEND)
  assert.equal(creditMinSpend("reward"), REFERRAL_MIN_SPEND)
  assert.equal(creditExpiryDays("friend"), FRIEND_EXPIRY_DAYS)
  assert.equal(creditExpiryDays("reward"), REWARD_EXPIRY_DAYS)
  assert.equal(spendAllowsCredit(49.99, REFERRAL_MIN_SPEND), false)
  assert.equal(spendAllowsCredit(50, REFERRAL_MIN_SPEND), true)
  const text = referralShareText("https://oxfordresearchpeptides.com/refer?ref=ORPR-ABC123")
  assert.equal(text.includes("£10"), true)
  assert.equal(text.includes("£50"), true)
  assert.equal(text.includes("—"), false)
  assert.equal(/syndicate/i.test(text), false)
})

test("post-purchase referral email and SMS send once and follow consent", () => {
  const ready = {
    email: "ada@example.com",
    phone: "+447123456789",
    emailConsent: true,
    suppressed: false,
    smsConsent: true,
    alreadyEmailed: false,
    alreadyTexted: false,
    birdConfigured: true,
  }
  assert.deepEqual(planPostPurchaseReferral(ready), { email: "send", sms: "send" })
  assert.equal(planPostPurchaseReferral({ ...ready, alreadyEmailed: true, alreadyTexted: true }).email, "skip_duplicate")
  assert.equal(planPostPurchaseReferral({ ...ready, alreadyEmailed: true, alreadyTexted: true }).sms, "skip_duplicate")
  assert.equal(planPostPurchaseReferral({ ...ready, emailConsent: false }).email, "skip_consent")
  assert.equal(planPostPurchaseReferral({ ...ready, suppressed: true }).email, "skip_suppressed")
  assert.equal(planPostPurchaseReferral({ ...ready, smsConsent: false }).sms, "skip_consent")
  assert.equal(planPostPurchaseReferral({ ...ready, phone: null }).sms, "skip_no_phone")
  assert.equal(planPostPurchaseReferral({ ...ready, birdConfigured: false }).sms, "skip_not_configured")
  assert.equal(planPostPurchaseReferral({ ...ready, alreadyTexted: true, birdConfigured: false }).sms, "skip_duplicate")
  assert.equal(referralEmailKey("order_1"), "referral.invite:order_1")
  assert.equal(referralSmsKey("order_1"), "referral.sms:order_1")
  assert.notEqual(referralEmailKey("order_1"), referralEmailKey("order_2"))
})
