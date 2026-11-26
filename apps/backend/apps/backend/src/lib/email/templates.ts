import { EMAIL_BRAND as B, storefrontUrl } from "./brand"
import { bfcmLockup, button, buttonLeft, codeBox, esc, eyebrow, founderSignOff, h1, h1xl, layout, money, offerBox, p, pLead, productList, signOff, toText, type EmailItem } from "./layout"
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
const PROMISE = "Janoshik-tested purity, tracked Royal Mail dispatch (order before 2pm for same-day dispatch) and free UK delivery over £12."
const RUO = p("All products are for laboratory research use only. Not for human consumption.", "font-size:12px")

const BFCM_ENDS = "Ends Monday 30 November 2026 at 23:59 UK time. Your code works only on your order. One use. It cannot be combined with other discount codes."
const bfcmHi = (d: D) => pLead(d.first_name ? `Hi ${esc(d.first_name)},` : "Hi there,")
const bfcmThanks = (d: D, prior: string, list: string) => pLead(d.has_prior_order ? prior : list)
const bfcmSubject = (d: D, withName: string, withoutName: string) =>
  d.first_name ? withName.replace("{n}", String(d.first_name)) : withoutName
const bfcmCode = (d: D) => String(d.code || "").toUpperCase()
const bfcmShip = pLead("UK delivery is £3.99, or free from £12. Express is £5.99, or free from £20. Order before 2pm UK time for same-day Royal Mail dispatch.", "font-size:13px;color:#6b6b6b")
const bfcmRuo = pLead("All products are for laboratory research use only. Not for human consumption.", "font-size:12px;color:#6b6b6b")
const BFCM_REASON = "You are receiving this because you subscribed to Oxford Research Peptides emails."


type Def = { marketing: boolean; /** Abandoned-checkout reminders: send without newsletter consent (still honour unsubscribes). */ checkoutReminder?: boolean; render: (d: D) => { subject: string; body: string; preheader?: string; banner?: string; reason?: string } }

export const TEMPLATES: Record<string, Def> = {
  // ── Marketing ───────────────────────────────────────────────────────────
  "marketing.welcome": {
    marketing: true,
    render: (d) => ({
      subject: "Welcome to Oxford Research Peptides – your 10% off inside",
      preheader: "Thanks for joining our list. Here's 10% off your first order.",
      reason: "You are receiving this because you subscribed to Oxford Research Peptides emails.",
      body: `<div style="text-align:center">${h1("Welcome to Oxford Research Peptides")}
${p("Thanks for joining our list. You'll be first to hear about new compounds, restocks and research updates. As promised, here's 10% off your first order:")}
<p style="margin:6px 0 10px;font-family:Georgia,serif;font-size:22px;color:${B.colors.ink}">10% off entire order</p>
${p("Click the button below to automatically apply your 10% off to your first order.")}
${button("Apply 10% off", applyUrl(d.code || "OXFORDWELCOME10"), "gold")}
${p(`Or enter code <strong>${esc(d.code || "OXFORDWELCOME10")}</strong> at checkout.`, "font-size:12px;color:#6b6b6b")}
${p(`${esc(B.signOff)}<br><span style="color:#6b6b6b">Founder</span>`)}
${p("Sold strictly for laboratory research use only. Not for human consumption.", "font-size:12px")}</div>`,
    }),
  },

  "marketing.abandoned_checkout_1": {
    marketing: true,
    checkoutReminder: true,
    render: (d) => ({
      subject: "You left something in your basket",
      preheader: "We've saved your basket exactly as you left it.",
      reason: "You are receiving this because you started a checkout at Oxford Research Peptides.",
      body: `${eyebrow("Research use only · UK manufactured")}${h1("Still thinking it over?")}
${p(hi(d))}
${p("You left a few things in your basket, and we've saved them exactly as you left them. Pick up where you stopped in one tap.")}
${p(`Prefer to pay by card, Apple Pay or Google Pay? <a href="${esc(cartUrl(d))}" style="color:${B.colors.navy}">Use this link instead.</a>`)}
${productList(items(d), d.currency)}
${button("Return to my basket", cartUrl(d))}
${p("Free UK delivery from £12 · Secure checkout · UK-based", "font-size:12px;color:#6b6b6b;text-align:center")}
${p(`${esc(B.signOff)}<br><span style="color:#6b6b6b">Founder</span>`)}
${p("Your basket is saved, but stock isn't held until you check out.", "font-size:12px")}`,
    }),
  },

  "marketing.abandoned_checkout_2": {
    marketing: true,
    checkoutReminder: true,
    render: (d) => ({
      subject: "Delivery's on us from £12",
      banner: "Free UK delivery from £12",
      preheader: "UK orders of £12 or more ship free.",
      reason: "You are receiving this because you started a checkout at Oxford Research Peptides.",
      body: `${h1("Delivery’s on us from £12")}
${p(`${hiInline(d)}, your basket is saved. UK orders of £12 or more ship free.`)}
${productList(items(d), d.currency)}
${button("Complete your order", cartUrl(d))}
${p("<strong>P.S.</strong> Paying takes a few taps: Pay by Bank, Apple Pay, Google Pay or card.", "font-size:12px")}`,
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
${p("<strong>P.S.</strong> Card declined? Pay by Bank doesn't use your card at all. Still stuck? Just reply.", "font-size:12px")}`,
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
${p("<strong>P.S.</strong> UK orders of £12 or more ship free.", "font-size:12px")}`,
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
${p("Enter COMEBACK20 at checkout. One use per customer. Free UK delivery applies to orders of £12 or more.", "font-size:12px;color:#6b6b6b")}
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
${p(`Thanks for choosing Oxford Research Peptides. Ready for your next order? Here's 10% off. ${PROMISE}`)}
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
${p(`It's been a couple of months since your last order, so here's 15% off to welcome you back. Same ${PROMISE.replace("Janoshik", "Janoshik")}`)}
${offerBox({ headline: "15% off entire order", code: "OXFORD15", applyUrl: applyUrl("OXFORD15"), validFrom: d.valid_from })}
${button("Shop again", shopUrl(), "gold")}
${p(`Questions? Just reply.<br><br>${esc(B.signOff)}<br>${esc(B.signOffRole)}`)}${RUO}</div>`,
    }),
  },


  "marketing.bfcm_teaser": {
    marketing: true,
    render: (d) => ({
      subject: bfcmSubject(d, "{n}, your 30% code is not on the site. It opens at midnight.", "Your 30% code is not on the site. It opens at midnight."),
      preheader: "Exclusive to you. Live from 00:00 Friday 27 November. Ends 23:59 Monday 30 November — a hard stop.",
      banner: "Exclusive  ·  Opens midnight Friday  ·  Ends Monday 23:59",
      reason: BFCM_REASON,
      body: `${h1xl("Your 30% off is not on the site.")}${bfcmHi(d)}
${bfcmThanks(d, "You've ordered from us before. This is my thank you.", "Thank you for being on our list. This is my thank you.")}
${pLead("This is not a public sale. You will not find this code on the shop for anyone else. It opens at 00:00 UK time on Friday 27 November, and it is finished at 23:59 UK time on Monday 30 November. Miss that window, and the code is gone.")}
${bfcmLockup(bfcmCode(d), "Your exclusive offer", "Live from 00:00 Friday 27 November. " + BFCM_ENDS)}
${buttonLeft("Browse the shop", shopUrl(), "navy")}
${bfcmShip}${founderSignOff()}${bfcmRuo}`,
    }),
  },

  "marketing.bfcm_launch": {
    marketing: true,
    render: (d) => ({
      subject: bfcmSubject(d, "{n}, your 30% code is live. After Monday 23:59, it's gone.", "Your 30% code is live. After Monday 23:59, it's gone."),
      preheader: "One use. Yours only. Ends 23:59 UK time, Monday 30 November.",
      banner: "Live now  ·  Yours only  ·  Ends Monday 23:59",
      reason: BFCM_REASON,
      body: `${h1xl("It's live. After Monday 23:59, it's gone.")}${bfcmHi(d)}
${bfcmThanks(d, "Thank you for ordering with us. Your 30% off is live right now.", "Thank you for being on our list. Your 30% off is live right now.")}
${pLead("Nobody else can use this code. One use. It ends at 23:59 UK time on Monday 30 November — a hard stop, not a fake countdown. When that time hits, the code will not work.")}
${bfcmLockup(bfcmCode(d), "Your exclusive offer", BFCM_ENDS)}
${buttonLeft("Use my 30% off", applyUrl(bfcmCode(d)), "gold")}
${bfcmShip}${founderSignOff()}${bfcmRuo}`,
    }),
  },

  "marketing.bfcm_reminder": {
    marketing: true,
    render: (d) => ({
      subject: bfcmSubject(d, "{n}, Monday 23:59 is the cut-off. Your 30% code still works.", "Monday 23:59 is the cut-off. Your 30% code still works."),
      preheader: "It does not end this weekend. It ends 23:59 UK time, Monday 30 November.",
      banner: "Still live  ·  Cut-off: Monday 30 November, 23:59",
      reason: BFCM_REASON,
      body: `${h1xl("Monday 23:59 is the cut-off.")}${bfcmHi(d)}
${bfcmThanks(d, "Your 30% off still works. Thank you again for being a customer.", "Your 30% off still works. Thank you for being on our list.")}
${pLead("It does not end today. It does not end tomorrow. It ends at 23:59 UK time on Monday 30 November. After that, your code will not work. There is no extension.")}
${bfcmLockup(bfcmCode(d), "Your exclusive offer", BFCM_ENDS)}
${buttonLeft("Use my 30% off", applyUrl(bfcmCode(d)), "gold")}
${bfcmShip}${founderSignOff()}${bfcmRuo}`,
    }),
  },

  "marketing.bfcm_final": {
    marketing: true,
    render: (d) => ({
      subject: bfcmSubject(d, "{n}, your 30% code expires at 23:59 tonight. That's the end.", "Your 30% code expires at 23:59 tonight. That's the end."),
      preheader: "Last day. After 23:59 UK time tonight, Monday 30 November, the code will not work.",
      banner: "Last day  ·  Ends tonight at 23:59 UK time",
      reason: BFCM_REASON,
      body: `${h1xl("Last day. The code dies at 23:59.")}${bfcmHi(d)}
${pLead("This is the last day. Your 30% off ends tonight at 23:59 UK time, Monday 30 November. There is no extension. After that, the code is finished.")}
${bfcmThanks(d, "Thank you for being a customer. If you were going to use it, it's today.", "Thank you for being on our list. If you were going to use it, it's today.")}
${bfcmLockup(bfcmCode(d), "Your exclusive offer", BFCM_ENDS)}
${buttonLeft("Use my 30% off today", applyUrl(bfcmCode(d)), "gold")}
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
  })
  return { subject: r.subject, html, text: toText(html), marketing: def.marketing }
}

export const isMarketingTemplate = (t: string) => Boolean(TEMPLATES[t]?.marketing)
export const isCheckoutReminderTemplate = (t: string) => Boolean(TEMPLATES[t]?.checkoutReminder)
