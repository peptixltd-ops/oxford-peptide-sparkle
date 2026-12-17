import { EMAIL_BRAND as B, storefrontUrl } from "./brand"
import { bfcmCodePlain, bfcmLockup, button, buttonLeft, codeBox, esc, eyebrow, founderSignOff, h1, h1xl, layout, money, offerBox, p, pLead, productList, signOff, toText, type EmailItem } from "./layout"
import { unsubscribeUrl } from "./unsubscribe"

export type Rendered = { subject: string; html: string; text: string; marketing: boolean }
type D = Record<string, any>

const hi = (d: D) => (d.first_name ? `Hi ${esc(d.first_name)},` : "Hi there,")
const hiInline = (d: D) => (d.first_name ? `Hi ${esc(d.first_name)}` : "Hi")
const nameSuffix = (d: D, sep = ", ") => (d.first_name ? `${sep}${d.first_name}` : "")
const applyUrl = (code: string) => `${storefrontUrl()}/discount/${encodeURIComponent(code)}`
const shopUrl = () => `${storefrontUrl()}/shop`
const items = (d: D): EmailItem[] => d.items || []
const cartUrl = (d: D, code?: string) => {
  const base = d.cart_url || `${storefrontUrl()}/cart`
  return code ? `${base}${base.includes("?") ? "&" : "?"}discount=${encodeURIComponent(code)}` : base
}
const FREE_UK_FROM = 15
const freeUkFrom = () => FREE_UK_FROM
const freeUkFooter = () => `Free UK delivery from £${freeUkFrom()}`
const ukOrdersShipFree = () => `UK orders of £${freeUkFrom()} or more ship free.`
const PROMISE = () =>
  `Janoshik-tested purity, tracked Royal Mail dispatch (order before 2pm for same-day dispatch) and free UK delivery over £${freeUkFrom()}.`
const RUO = p("All products are for laboratory research use only. Not for human consumption.", "font-size:12px")

const BFCM_ENDS = "Ends Monday 30 November 2026 at 23:59 UK time. Your code works only on your order. One use. It cannot be combined with other discount codes."
const bfcmHi = (d: D) => pLead(d.first_name ? `Hi ${esc(d.first_name)},` : "Hi,")
const bfcmThanks = (d: D, prior: string, list: string) => pLead(d.has_prior_order ? prior : list)
const bfcmSubject = (d: D, withName: string, withoutName: string) =>
  d.first_name ? withName.replace("{n}", String(d.first_name)) : withoutName
const bfcmCode = (d: D) => String(d.code || "").toUpperCase()
const bfcmShip = pLead("UK Standard and Express delivery are free on orders of £15 or more. Under £15, Standard is £4.99 until 1 December 2026 00:01 UK time (then £3.99) and Express is £5.99. Order before 2pm UK time for same-day Royal Mail dispatch.", "font-size:13px;color:#6b6b6b")
const bfcmRuo = pLead("All products are for laboratory research use only. Not for human consumption.", "font-size:12px;color:#6b6b6b")
const BFCM_REASON = "You are receiving this because you subscribed to Oxford Research Peptides emails."


type Def = { marketing: boolean; /** Abandoned-checkout reminders: send without newsletter consent (still honour unsubscribes). */ checkoutReminder?: boolean; /** Footer names Oxford Research Peptides only. */ brandOnly?: boolean; render: (d: D) => { subject: string; body: string; preheader?: string; banner?: string; reason?: string } }

export const TEMPLATES: Record<string, Def> = {
  // ── Marketing ───────────────────────────────────────────────────────────
  "marketing.welcome": {
    marketing: false,
    render: (d) => ({
      subject: "Your £5 credit from Oxford Research Peptides",
      preheader: "£5 off your first order of £30 or more. Single use. Valid for 30 days.",
      reason: "You are receiving this because you asked Oxford Research Peptides for a £5 code.",
      body: `<div style="text-align:center">${h1("Your £5 code is ready")}
${p("Thanks for joining the Oxford Research Peptides list. Here is £5 off your first order.")}
${codeBox("Your code", d.code || "")}
${p(esc(d.terms || "£5 off your first order of £30 or more, before delivery. Single use. Valid for 30 days. It cannot be combined with another discount code."))}
${d.expires_at ? p(`Valid until ${esc(d.expires_at)}.`, "font-size:12px;color:#6b6b6b") : ""}
${button("Use your £5 code", applyUrl(d.code || ""), "gold")}
${p("For laboratory research use only. Not for human consumption.", "font-size:12px")}</div>`,
    }),
  },

  "referral.friend": {
    marketing: false,
    brandOnly: true,
    render: (d) => ({
      subject: "Your £10 referral credit from Oxford Research Peptides",
      preheader: "£10 off your first order of £50 or more. New customers only.",
      reason: "You are receiving this because you asked Oxford Research Peptides for a referral code.",
      body: `<div style="text-align:center">${h1("£10 off your first order")}
${p("Someone shared Oxford Research Peptides with you. Here is £10 off your first order.")}
${codeBox("Your code", d.code || "")}
${p(esc(d.terms || "£10 off your first order of £50 or more, before delivery. For new customers only. Single use. Valid for 30 days. It cannot be combined with another discount code."))}
${d.expires_at ? p(`Valid until ${esc(d.expires_at)}.`, "font-size:12px;color:#6b6b6b") : ""}
${button("Use your £10 code", applyUrl(d.code || ""), "gold")}
${p("For laboratory research use only. Not for human consumption.", "font-size:12px")}</div>`,
    }),
  },

  "referral.reward": {
    marketing: true,
    brandOnly: true,
    render: (d) => ({
      subject: "Your £10 referral reward from Oxford Research Peptides",
      preheader: "Your £10 code is ready. Single use. Valid for 90 days.",
      reason: "You are receiving this because a referral order qualified for a reward at Oxford Research Peptides.",
      body: `<div style="text-align:center">${h1("Your £10 reward is ready")}
${p("The order you referred has stayed paid for 14 days. Here is your £10 code.")}
${codeBox("Your code", d.code || "")}
${p(esc(d.terms || "£10 off an order of £50 or more, before delivery. Single use. Valid for 90 days. It cannot be combined with another discount code."))}
${d.expires_at ? p(`Valid until ${esc(d.expires_at)}.`, "font-size:12px;color:#6b6b6b") : ""}
${button("Use your £10 code", applyUrl(d.code || ""), "gold")}
${p("For laboratory research use only. Not for human consumption.", "font-size:12px")}</div>`,
    }),
  },

  "referral.invite": {
    marketing: true,
    brandOnly: true,
    render: (d) => {
      const link = String(d.link || shopUrl())
      const step = (n: string, title: string, body: string) =>
        `<td width="33%" valign="top" style="padding:8px"><div style="background:#13214c;color:#ffffff;border-radius:12px;padding:14px 12px;font-family:Helvetica,Arial,sans-serif"><div style="font-size:12px;letter-spacing:1px;color:#c68a3a;font-weight:bold">${n}</div><div style="font-size:15px;font-weight:bold;margin:6px 0">${title}</div><div style="font-size:12px;line-height:1.45;color:#d7deef">${body}</div></div></td>`
      return {
        subject: "Give £10, get £10 at Oxford Research Peptides",
        preheader: "Share your link. Your friend gets £10 off, then you get £10 off.",
        reason: "You are receiving this because you ordered from Oxford Research Peptides and agreed to receive marketing emails.",
        body: `<div style="text-align:center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px"><tr><td style="background:#13214c;border-radius:16px;padding:28px 18px;color:#ffffff;font-family:Georgia,serif">
<p style="margin:0 0 8px;font-family:Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:2px;color:#c68a3a">OXFORD RESEARCH PEPTIDES</p>
<p style="margin:0;font-size:32px;line-height:1.15">Give £10, Get £10</p>
<p style="margin:10px 0 0;font-family:Helvetica,Arial,sans-serif;font-size:14px;line-height:1.5;color:#d7deef">Share your personal link. A new customer gets £10 off a first order of £50 or more. You get £10 off 14 days after their paid order.</p>
</td></tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 8px"><tr>
${step("1", "Share your link", "Send it by message, text, or email.")}
${step("2", "They get £10 off", "On a first order of £50 or more.")}
${step("3", "You get £10 off", "14 days after their paid order.")}
</tr></table>
${button("Share my link", link, "gold")}
${p(`Your link:<br><a href="${esc(link)}" style="color:${B.colors.navy}">${esc(link)}</a>`, "font-size:12px")}
${p("Single use codes. Your friend's code lasts 30 days. Your reward lasts 90 days. Neither code can be combined with another discount code. Up to 10 rewards each calendar month.", "font-size:12px;color:#6b6b6b")}
${p("For laboratory research use only. Not for human consumption.", "font-size:12px")}</div>`,
      }
    },
  },

  "marketing.abandoned_checkout_1": {
    marketing: true,
    checkoutReminder: true,
    render: (d) => ({
      subject: "You left something in your basket",
      preheader: "We've saved your basket exactly as you left it.",
      reason: "You are receiving this because you started a checkout at Oxford Research Peptides.",
      body: `${h1("Still thinking it over?")}
${p(hi(d))}
${p("You left a few things in your basket, and we've saved them exactly as you left them. Pick up where you stopped in one tap.")}
${p(`Prefer to pay by card, Apple Pay or Google Pay? <a href="${esc(cartUrl(d))}" style="color:${B.colors.navy}">Use this link instead.</a>`)}
${productList(items(d), d.currency)}
${button("Return to my basket", cartUrl(d))}
${p(`${freeUkFooter()} · Secure checkout · UK-based`, "font-size:12px;color:#6b6b6b;text-align:center")}
${p(`${esc(B.signOff)}<br><span style="color:#6b6b6b">Founder</span>`)}
${p("Your basket is saved, but stock isn't held until you check out.", "font-size:12px")}`,
    }),
  },

  "marketing.abandoned_checkout_2": {
    marketing: true,
    checkoutReminder: true,
    render: (d) => ({
      subject: `Delivery's on us from £${freeUkFrom()}`,
      banner: freeUkFooter(),
      preheader: ukOrdersShipFree(),
      reason: "You are receiving this because you started a checkout at Oxford Research Peptides.",
      body: `${h1(`Delivery’s on us from £${freeUkFrom()}`)}
${p(`${hiInline(d)}, your basket is saved. ${ukOrdersShipFree()}`)}
${productList(items(d), d.currency)}
${button("Complete your order", cartUrl(d))}
${p("<strong>P.S.</strong> Paying takes a few taps with Pay by Bank.", "font-size:12px")}`,
    }),
  },

  "marketing.abandoned_checkout_3": {
    marketing: true,
    checkoutReminder: true,
    render: (d) => {
      const row = (t: string, s: string) =>
        `<tr><td style="padding:8px 12px;background:${B.colors.cream};border-left:3px solid ${B.colors.gold};font-family:Helvetica,Arial,sans-serif;font-size:12px;color:${B.colors.ink}"><span style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:${B.colors.gold};font-weight:bold">${t}</span><br>${s}</td></tr><tr><td height="6"></td></tr>`
      return {
        subject: "Checkout in a few taps",
        preheader: "Pay whichever way suits you.",
        reason: "You are receiving this because you started a checkout at Oxford Research Peptides.",
        body: `${h1("Finish your order in a few taps")}
${p(`${hiInline(d)}, your basket is saved. Pay whichever way suits you:`)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 14px">
${row("Apple Pay / Google Pay", "Card already saved on your phone")}
${row("Pay by bank", "Approve in your banking app")}
${row("Debit or credit card", "Through our secure, encrypted checkout")}</table>
${productList(items(d), d.currency)}
${button("Complete your order", cartUrl(d))}
${p("<strong>P.S.</strong> Trouble paying? Pay by Bank is approved in your banking app. Still stuck? Just reply.", "font-size:12px")}`,
      }
    },
  },

  "marketing.abandoned_checkout_4": {
    marketing: true,
    checkoutReminder: true,
    render: (d) => ({
      subject: `Still want these${nameSuffix(d)}? Have 10% off!`,
      preheader: "10% off your saved basket with code Saved10.",
      reason: "You are receiving this because you started a checkout at Oxford Research Peptides.",
      body: `${offerBox({ headline: "10% off entire order", code: "Saved10", applyUrl: cartUrl(d, "SAVED10"), validFrom: d.valid_from })}
${productList(items(d), d.currency)}
${button("Complete your order", cartUrl(d, "SAVED10"))}
${p("If something got in the way, just reply. We'll sort it personally.")}
${p(`${esc(B.signOff)}<br><span style="color:#6b6b6b">${esc(B.signOffRole)}</span>`)}
${p(`<strong>P.S.</strong> ${ukOrdersShipFree()}`, "font-size:12px")}`,
    }),
  },

  "marketing.abandoned_checkout_5": {
    marketing: true,
    checkoutReminder: true,
    render: (d) => ({
      subject: "Last email: 20% off your basket",
      preheader: "Here's 20% off to complete your saved basket.",
      reason: "You are receiving this because you started a checkout at Oxford Research Peptides.",
      body: `${eyebrow("Final email · 20% off")}${h1("Your basket, now 20% off")}
${p(`${hiInline(d)}, this is our last email about your saved basket. Here's <strong>20% off</strong> to complete it:`)}
${codeBox("Your code · 20% off", "COMEBACK20")}
${productList(items(d), d.currency)}
${button("Complete my order with 20% off", cartUrl(d, "COMEBACK20"))}
${p(`Enter COMEBACK20 at checkout. One use per customer. Free UK delivery applies to orders of £${freeUkFrom()} or more.`, "font-size:12px;color:#6b6b6b")}
${p("<strong>P.S.</strong> You won't hear from us about this basket again. COMEBACK20 is ready when you are.", "font-size:12px")}`,
    }),
  },

  "marketing.abandoned_cart": {
    marketing: true,
    render: (d) => ({
      subject: "We've saved your cart for you",
      preheader: "Your cart is waiting.",
      reason: "You are receiving this because you added items to your cart at Oxford Research Peptides.",
      body: `<div style="text-align:center">${eyebrow("Oxford Research Peptides")}${h1("You left items in your cart")}${p("Your cart is waiting")}</div>
${productList(items(d), d.currency)}
${button("View cart", cartUrl(d))}`,
    }),
  },

  "marketing.post_purchase_d25": {
    marketing: true,
    render: (d) => ({
      subject: `Your next order: 10% off${nameSuffix(d)}`,
      preheader: "Your comeback code is ready.",
      reason: "You are receiving this because you ordered from Oxford Research Peptides and agreed to receive marketing emails.",
      body: `<div style="text-align:center">${p(hi(d))}
${p(`Thanks for choosing Oxford Research Peptides. Ready for your next order? Here's 10% off. ${PROMISE()}`)}
${offerBox({ headline: "10% off entire order", code: "WELCOMEBACK10", applyUrl: applyUrl("WELCOMEBACK10"), validFrom: d.valid_from })}
${button("Shop again", shopUrl(), "gold")}
${p(`Questions? Just reply.<br><br>${esc(B.signOff)}<br>${esc(B.signOffRole)}`)}${RUO}</div>`,
    }),
  },

  "marketing.winback_d60": {
    marketing: true,
    render: (d) => ({
      subject: `We've missed you${nameSuffix(d)}: 15% off inside`,
      preheader: "Here's 15% off to welcome you back.",
      reason: "You are receiving this because you ordered from Oxford Research Peptides and agreed to receive marketing emails.",
      body: `<div style="text-align:center">${p(hi(d))}
${p(`It's been a couple of months since your last order, so here's 15% off to welcome you back. Same ${PROMISE()}`)}
${offerBox({ headline: "15% off entire order", code: "OXFORD15", applyUrl: applyUrl("OXFORD15"), validFrom: d.valid_from })}
${button("Shop again", shopUrl(), "gold")}
${p(`Questions? Just reply.<br><br>${esc(B.signOff)}<br>${esc(B.signOffRole)}`)}${RUO}</div>`,
    }),
  },


  "marketing.bfcm_teaser": {
    marketing: true,
    render: (d) => ({
      subject: bfcmSubject(d, "{n}, a 30% code I wanted you to have", "A 30% code I wanted you to have"),
      preheader: "You won't find it on the shop. It ends Monday 23:59.",
      reason: BFCM_REASON,
      body: `${bfcmHi(d)}
${pLead("I wanted to write to you myself this week.")}
${pLead("We've set 30% off for the people we're writing to. You won't find the code on the shop, and we haven't put it in any ads.")}
${bfcmThanks(d, "Thank you for the orders you've placed with us.", "Thank you for being on our list.")}
${bfcmCodePlain(bfcmCode(d), "Your code is ready now. It ends Monday 30 November at 23:59. One use. It cannot be combined with other discount codes.")}
${buttonLeft("Use my 30% off", shopUrl(), "navy")}
${bfcmShip}${founderSignOff()}${bfcmRuo}`,
    }),
  },

  "marketing.bfcm_launch": {
    marketing: true,
    render: (d) => ({
      subject: bfcmSubject(d, "{n}, your 30% off is ready", "Your 30% off is ready"),
      preheader: "We haven't listed it on the shop. It ends Monday 23:59.",
      reason: BFCM_REASON,
      body: `${bfcmHi(d)}
${pLead("Your 30% off is ready to use.")}
${pLead("We haven't listed this on the shop, and you won't see it in our ads. It's just for the people we're writing to.")}
${bfcmThanks(d, "Thank you for the orders you've placed with us.", "Thank you for being on our list.")}
${bfcmCodePlain(bfcmCode(d), "One use. It ends Monday 30 November at 23:59. It cannot be combined with other discount codes.")}
${buttonLeft("Use my 30% off", shopUrl(), "navy")}
${bfcmShip}${founderSignOff()}${bfcmRuo}`,
    }),
  },

  "marketing.bfcm_reminder": {
    marketing: true,
    render: (d) => ({
      subject: bfcmSubject(d, "{n}, your 30% off still works until Monday 23:59", "Your 30% off still works until Monday 23:59"),
      preheader: "You still won't find this one on the shop.",
      reason: BFCM_REASON,
      body: `${bfcmHi(d)}
${pLead("Just a short note. Your 30% off still works.")}
${pLead("You still won't find it on the shop — we sent it to you directly.")}
${bfcmThanks(d, "Thank you again for ordering with us.", "Thank you again for being on our list.")}
${bfcmCodePlain(bfcmCode(d), "It ends Monday 30 November at 23:59. After that, the code will not work. One use. It cannot be combined with other discount codes.")}
${buttonLeft("Use my 30% off", shopUrl(), "navy")}
${bfcmShip}${founderSignOff()}${bfcmRuo}`,
    }),
  },

  "marketing.bfcm_final": {
    marketing: true,
    render: (d) => ({
      subject: bfcmSubject(d, "{n}, your 30% off ends at 23:59 tonight", "Your 30% off ends at 23:59 tonight"),
      preheader: "Last day. After 23:59, the code will not work.",
      reason: BFCM_REASON,
      body: `${bfcmHi(d)}
${pLead("This is the last day. Your 30% off ends tonight at 23:59, Monday 30 November.")}
${pLead("We kept this off the shop and out of our ads. It was just for the people we wrote to.")}
${bfcmThanks(d, "Thank you for the orders you've placed with us.", "Thank you for being on our list.")}
${pLead("If you were going to use it, it's today.")}
${bfcmCodePlain(bfcmCode(d), "After 23:59 tonight, the code will not work. One use. It cannot be combined with other discount codes.")}
${buttonLeft("Use my 30% off", shopUrl(), "navy")}
${bfcmShip}${founderSignOff("If you have any questions before 23:59, just reply to this email.")}${bfcmRuo}`,
    }),
  },

  // ── Transactional ───────────────────────────────────────────────────────
  "order.placed": {
    marketing: false,
    render: (d) => ({
      subject: `Order ${d.order_number || `#${d.display_id}`} confirmed`,
      preheader: "Thank you for your order. We'll email you when it ships.",
      body: `${eyebrow(`Order ${esc(d.order_number || `#${d.display_id}`)}`)}${h1("Thank you for your order")}
${p(`${hi(d)} we've received your order and are getting it ready. Orders placed before 2pm (UK time) on a working day are dispatched the same day by tracked Royal Mail. We'll email you the tracking number as soon as it ships.`)}
${productList(items(d), d.currency, { showQty: true })}
${totals(d)}
${addressBlock("Shipping address", d.shipping_address)}
${d.order_url ? button("View your order", d.order_url) : ""}
${p("Questions about your order? Just reply to this email.")}
${p("All products are supplied for laboratory research use only. Not for human consumption.", "font-size:12px")}`,
    }),
  },

  "order.placed.staff": {
    marketing: false,
    render: (d) => ({
      subject: `[Staff] New order ${d.order_number || `#${d.display_id}`} – ${money(d.total, d.currency)}`,
      body: `${h1(`New order ${d.order_number || `#${d.display_id}`}`)}
${p(`<strong>Customer:</strong> ${esc(d.customer_name || "")} &lt;${esc(d.email)}&gt;${d.phone ? `<br><strong>Phone:</strong> ${esc(d.phone)}` : ""}<br><strong>Payment:</strong> ${esc(d.payment_provider || "n/a")}<br><strong>Placed:</strong> ${esc(d.placed_at || "")}`)}
${productList(items(d), d.currency, { showQty: true })}
${totals(d)}
${addressBlock("Ship to", d.shipping_address)}
${d.admin_url ? button("Open in admin", d.admin_url) : ""}`,
    }),
  },

  "order.shipment_created": {
    marketing: false,
    render: (d) => {
      const tracking = (d.tracking || []) as Array<{ number: string; url?: string }>
      const num = esc(d.order_number || `#${d.display_id}`)
      return {
        subject: `Your order ${d.order_number || `#${d.display_id}`} is on the way`,
        preheader: "Your order has been dispatched by tracked Royal Mail.",
        body: `${eyebrow(`Order ${num}`)}${h1("Your order is on the way")}
${p(`${hi(d)} good news: your order has been dispatched${tracking.length ? " and is on its way to you" : ""}. ${tracking.length ? "You can follow it with the tracking details below." : "We'll send your tracking number as soon as we have it."}`)}
${tracking.length ? p(`<strong>Tracking:</strong><br>${tracking.map((t) => (t.url ? `<a href="${esc(t.url)}" style="color:${B.colors.navy}">${esc(t.number)}</a>` : esc(t.number))).join("<br>")}`) : ""}
${tracking[0]?.url ? button("Track your parcel", tracking[0].url) : ""}
${productList(items(d), d.currency, { showQty: true })}
${addressBlock("Shipping to", d.shipping_address)}
${p("Questions? Just reply to this email.")}
${p("All products are supplied for laboratory research use only. Not for human consumption.", "font-size:12px")}`,
      }
    },
  },

  // Sent only when the first shipped email went out before a tracking number
  // existed and tracking is added afterwards.
  "order.shipment_tracking": {
    marketing: false,
    render: (d) => {
      const tracking = (d.tracking || []) as Array<{ number: string; url?: string }>
      const num = esc(d.order_number || `#${d.display_id}`)
      return {
        subject: `Tracking for your order ${d.order_number || `#${d.display_id}`}`,
        preheader: "Your tracking number is ready.",
        body: `${eyebrow(`Order ${num}`)}${h1("Your tracking number")}
${p(`${hi(d)} your tracking details are now available.`)}
${p(`<strong>Tracking:</strong><br>${tracking.map((t) => (t.url ? `<a href="${esc(t.url)}" style="color:${B.colors.navy}">${esc(t.number)}</a>` : esc(t.number))).join("<br>")}`)}
${tracking[0]?.url ? button("Track your parcel", tracking[0].url) : ""}
${addressBlock("Shipping to", d.shipping_address)}
${p("Questions? Just reply to this email.")}
${p("All products are supplied for laboratory research use only. Not for human consumption.", "font-size:12px")}`,
      }
    },
  },

  "payment.refunded": {
    marketing: false,
    render: (d) => ({
      subject: `Refund for order ${d.order_number || `#${d.display_id}`}`,
      preheader: `We've refunded ${money(d.amount, d.currency)}.`,
      body: `${eyebrow(`Order ${esc(d.order_number || `#${d.display_id}`)}`)}${h1("Your refund has been processed")}
${p(`${hi(d)} we've issued a refund of <strong>${money(d.amount, d.currency)}</strong> to your original payment method.`)}
${p("Depending on your bank, it can take 5–10 working days to appear on your statement.")}
${p("Questions? Just reply to this email.")}`,
    }),
  },

  "auth.password_reset": {
    marketing: false,
    render: (d) => ({
      subject: "Reset your Oxford Research Peptides password",
      preheader: "Use the link below to choose a new password.",
      body: `${h1("Reset your password")}
${p("We received a request to reset the password for your account. Use the button below to choose a new one. The link expires in 15 minutes.")}
${button("Reset password", d.reset_url)}
${p("If you didn't request this, you can ignore this email; your password won't change.", "font-size:12px;color:#6b6b6b")}`,
    }),
  },

  "customer.account_invite": {
    marketing: false,
    render: (d) => ({
      subject: "Activate your Oxford Research Peptides account",
      preheader: "Set a password to view your orders and check out faster.",
      body: `${h1("Activate your account")}
${p(`${hi(d)} we've moved our shop to a new platform. Your order history has come with you; just set a password to activate your account.`)}
${button("Activate account", d.activate_url)}
${p("The link expires after a short time. If it has expired, use “Forgot password” on the sign-in page.", "font-size:12px;color:#6b6b6b")}`,
    }),
  },

  "user.invite": {
    marketing: false,
    render: (d) => ({
      subject: "You've been invited to the Oxford Research Peptides admin",
      body: `${h1("You've been invited")}
${p("You've been invited to join the Oxford Research Peptides store admin.")}
${button("Accept invite", d.invite_url)}`,
    }),
  },
}

// Shared by totals() and discountRows(). It used to live inside totals(), so any
// order with a discount (incl. every Pay-by-bank order) threw "row is not
// defined" and its confirmation email was never sent.
const row = (l: string, v: string, bold = false) =>
  `<tr><td style="padding:3px 0;font-family:Helvetica,Arial,sans-serif;font-size:13px;color:${B.colors.ink}${bold ? ";font-weight:bold" : ""}">${l}</td><td align="right" style="padding:3px 0;font-family:Helvetica,Arial,sans-serif;font-size:13px;color:${B.colors.ink}${bold ? ";font-weight:bold" : ""}">${v}</td></tr>`

function discountRows(d: D) {
  const total = Number(d.discount_total) || 0
  if (!(total > 0) && !d.pay_by_bank) return ""
  if (!d.pay_by_bank) {
    return row(`Discount${d.discount_codes ? ` (${esc(d.discount_codes)})` : ""}`, `−${money(total, d.currency)}`)
  }
  let bank = Number.isFinite(Number(d.pay_by_bank_amount)) ? Math.round(Number(d.pay_by_bank_amount) * 100) : -1
  let other = bank >= 0 ? Math.max(0, Math.round(total * 100) - bank) : -1
  if (bank < 0) {
    const subPence = Math.round(Number(d.subtotal || 0) * 100)
    const discPence = Math.round(total * 100)
    other = discPence
    bank = 0
    for (let o = 0; o <= Math.max(0, discPence); o++) {
      const rem = Math.max(0, subPence - o)
      const b = rem <= 0 ? 0 : Math.round(rem * 0.05)
      if (o + b === discPence) { other = o; bank = b; break }
    }
  }
  const lines: string[] = []
  if (other > 0) lines.push(row(`Discount${d.discount_codes ? ` (${esc(d.discount_codes)})` : ""}`, `−${money(other / 100, d.currency)}`))
  lines.push(row("Pay by bank discount", `−${money(Math.max(0, bank) / 100, d.currency)}`))
  return lines.join("")
}

function totals(d: D) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 16px;border-top:1px solid ${B.colors.rule};padding-top:8px">
${row("Subtotal", money(d.subtotal, d.currency))}
${discountRows(d)}
${row("Shipping", Number(d.shipping_total) ? money(d.shipping_total, d.currency) : "Free")}
${row("Total", money(d.total, d.currency), true)}</table>`
}

function addressBlock(label: string, a?: D | null) {
  if (!a) return ""
  const lines = [[a.first_name, a.last_name].filter(Boolean).join(" "), a.address_1, a.address_2, a.city, a.province, a.postal_code, (a.country_code || "").toUpperCase()].filter(Boolean)
  return p(`<strong>${esc(label)}</strong><br>${lines.map(esc).join("<br>")}`, "font-size:13px")
}

export function renderEmail(template: string, data: D, to: string): Rendered {
  const def = TEMPLATES[template]
  if (!def) throw new Error(`Unknown email template: ${template}`)
  const r = def.render(data || {})
  const html = layout({
    preheader: r.preheader,
    bannerText: r.banner,
    body: r.body,
    reason: r.reason,
    unsubscribeUrl: def.marketing ? unsubscribeUrl(to) : undefined,
    brandOnly: def.brandOnly,
  })
  return { subject: r.subject, html, text: toText(html), marketing: def.marketing }
}

export const isMarketingTemplate = (t: string) => Boolean(TEMPLATES[t]?.marketing)
export const isCheckoutReminderTemplate = (t: string) => Boolean(TEMPLATES[t]?.checkoutReminder)
