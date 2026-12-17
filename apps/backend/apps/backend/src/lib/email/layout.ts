import { EMAIL_BRAND as B, assetBase, storefrontUrl } from "./brand"
import { EMAIL_IMG_HEIGHT, EMAIL_IMG_WIDTH, emailImgSrc } from "./email-images"

export const esc = (s: unknown) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

export const money = (amount: unknown, currency = "gbp") => {
  const n = Number(amount ?? 0)
  try {
    return new Intl.NumberFormat("en-GB", { style: "currency", currency: currency.toUpperCase() }).format(n)
  } catch {
    return `£${n.toFixed(2)}`
  }
}

const FONT = "Helvetica, Arial, sans-serif"
const SERIF = "Georgia, 'Times New Roman', serif"

export const p = (html: string, style = "") =>
  `<p style="margin:0 0 14px;font-family:${FONT};font-size:14px;line-height:1.6;color:${B.colors.ink};${style}">${html}</p>`

export const h1 = (text: string) =>
  `<h1 style="margin:0 0 14px;font-family:${SERIF};font-weight:400;font-size:24px;line-height:1.25;color:${B.colors.ink}">${esc(text)}</h1>`

export const eyebrow = (text: string) =>
  `<p style="margin:0 0 8px;font-family:${FONT};font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${B.colors.muted}">${esc(text)}</p>`

export const button = (label: string, href: string, kind: "navy" | "gold" = "navy") => {
  const bg = kind === "gold" ? B.colors.gold : B.colors.navy
  return `<table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:18px auto"><tr><td style="border-radius:8px;background:${bg}">
<a href="${esc(href)}" style="display:inline-block;padding:12px 22px;font-family:${FONT};font-size:14px;color:#ffffff;text-decoration:none;border-radius:8px">${esc(label)}</a></td></tr></table>`
}

export const banner = (text: string) =>
  `<tr><td style="background:${B.colors.ink};padding:8px 28px;font-family:${FONT};font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#ffffff;font-weight:bold">${esc(text)}</td></tr>`

export const offerBox = (o: { headline: string; code?: string; note?: string; applyUrl?: string; validFrom?: string }) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 16px"><tr><td align="center" style="padding:6px 0">
<p style="margin:0 0 6px;font-family:${FONT};font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;color:${B.colors.ink}">Special offer</p>
<p style="margin:0 0 10px;font-family:${SERIF};font-size:22px;color:${B.colors.ink}">${esc(o.headline)}</p>
${o.code ? `<p style="margin:0 0 6px;font-family:${FONT};font-size:13px;color:${B.colors.ink}">Use code: <strong>${esc(o.code)}</strong> at checkout${o.applyUrl ? ", or click the link below to automatically apply the discount to your order." : "."}</p>` : ""}
${o.note ? `<p style="margin:0 0 6px;font-family:${FONT};font-size:13px;color:${B.colors.ink}">${o.note}</p>` : ""}
${o.applyUrl ? button("Apply discount", o.applyUrl, "gold") : ""}
${o.validFrom ? `<p style="margin:0;font-family:${FONT};font-size:11px;color:${B.colors.muted}">Offer valid from ${esc(o.validFrom)}</p>` : ""}
</td></tr></table>`

export const codeBox = (label: string, code: string) => `
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 16px"><tr><td style="border:1px dashed ${B.colors.gold};background:${B.colors.cream};padding:10px 18px">
<p style="margin:0 0 4px;font-family:${FONT};font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${B.colors.muted}">${esc(label)}</p>
<p style="margin:0;font-family:'Courier New',monospace;font-size:20px;letter-spacing:3px;font-weight:bold;color:${B.colors.ink}">${esc(code)}</p></td></tr></table>`

export type EmailItem = { title: string; subtitle?: string; variant?: string; quantity?: number; unit_price?: number; total?: number; thumbnail?: string | null }

export const productList = (items: EmailItem[], currency = "gbp", opts: { showQty?: boolean } = {}) => {
  if (!items.length) return ""
  const rows = items.map((i) => {
    const src = emailImgSrc(i.thumbnail)
    const img = src
      ? `<img src="${esc(src)}" width="${EMAIL_IMG_WIDTH}" height="${EMAIL_IMG_HEIGHT}" alt="${esc(i.title)}" border="0" style="display:block;width:${EMAIL_IMG_WIDTH}px;height:auto;border:0;border-radius:2px;background:${B.colors.cream}">`
      : ""
    return `<tr>
<td width="140" style="padding:10px 14px 10px 40px" valign="top">${img}</td>
<td valign="top" style="padding:10px 28px 10px 4px;font-family:${FONT};font-size:12px;line-height:1.55;color:${B.colors.ink}">
${esc(i.title)}${i.subtitle ? ` — ${esc(i.subtitle)}` : ""}<br>${i.variant ? `${esc(i.variant)}<br>` : ""}${opts.showQty && i.quantity ? `Qty ${i.quantity}<br>` : ""}${money(i.total ?? i.unit_price, currency)}</td></tr>`
  }).join("")
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0">${rows}</table>`
}

export const signOff = (lead = "Questions? Just reply.") =>
  p(`${lead}<br><br>${esc(B.signOff)}<br><span style="color:${B.colors.muted}">${esc(B.signOffRole)}</span>`)


export const h1xl = (text: string) =>
  `<h1 style="margin:0 0 18px;font-family:${SERIF};font-weight:400;font-size:32px;line-height:1.15;color:${B.colors.ink}">${esc(text)}</h1>`

export const pLead = (html: string, style = "") =>
  `<p style="margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:1.55;color:${B.colors.ink};${style}">${html}</p>`

export const buttonLeft = (label: string, href: string, kind: "navy" | "gold" = "navy") => {
  const bg = kind === "gold" ? B.colors.gold : B.colors.navy
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 22px"><tr><td style="border-radius:8px;background:${bg}">
<a href="${esc(href)}" style="display:inline-block;padding:14px 24px;font-family:${FONT};font-size:15px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:8px">${esc(label)}</a></td></tr></table>`
}

export const bfcmLockup = (code: string, caption: string, ends: string) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 22px">
<tr><td style="background:${B.colors.ink};padding:22px 24px;text-align:left">
<p style="margin:0 0 4px;font-family:${FONT};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#ffffff">${esc(caption)}</p>
<p style="margin:0 0 4px;font-family:${SERIF};font-size:48px;line-height:1;color:#ffffff">30%</p>
<p style="margin:0 0 16px;font-family:${FONT};font-size:16px;color:#ffffff">off your order</p>
<p style="margin:0 0 4px;font-family:${FONT};font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${B.colors.gold}">Your code</p>
<p style="margin:0 0 12px;font-family:'Courier New',monospace;font-size:22px;letter-spacing:0;font-weight:bold;color:#ffffff">${esc(code)}</p>
<p style="margin:0;font-family:${FONT};font-size:12px;line-height:1.5;color:#ffffff">${esc(ends)}</p>
</td></tr></table>`

export const bfcmCodePlain = (code: string, note: string) =>
  `<p style="margin:0 0 4px;font-family:${FONT};font-size:14px;line-height:1.55;color:${B.colors.ink}">Your code</p>
<p style="margin:0 0 10px;font-family:${FONT};font-size:20px;letter-spacing:0;font-weight:bold;color:${B.colors.ink}">${esc(code)}</p>
<p style="margin:0 0 18px;font-family:${FONT};font-size:14px;line-height:1.55;color:${B.colors.muted}">${esc(note)}</p>`

export const founderSignOff = (lead = "If you have any questions, just reply to this email.") =>
  pLead(`${lead}<br><br>${esc(B.signOff)}<br><span style="color:${B.colors.muted}">Founder</span>`)

type LayoutOpts = {
  preheader?: string
  bannerText?: string
  body: string
  /** Marketing emails must pass the unsubscribe URL. */
  unsubscribeUrl?: string
  reason?: string
  showHeaderTagline?: boolean
  /** Referral emails use the Oxford Research Peptides name only. */
  brandOnly?: boolean
}

export function layout(o: LayoutOpts) {
  const year = new Date().getFullYear()
  const site = storefrontUrl()
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(B.name)}</title></head>
<body style="margin:0;padding:0;background:${B.colors.page}">
${o.preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(o.preheader)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${B.colors.page}"><tr><td align="center" style="padding:14px 8px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid ${B.colors.rule}">
<tr><td style="padding:24px 28px 14px"><a href="${site}"><img src="${assetBase()}/oxford-logo-email.png" width="132" alt="Oxford Research Peptides" style="display:block;width:132px;border:0"></a></td></tr>
${o.showHeaderTagline === false ? "" : `<tr><td style="padding:0 28px 14px;font-family:${FONT};font-size:9px;letter-spacing:2px;color:${B.colors.muted}">RESEARCH USE ONLY &nbsp;·&nbsp; UK MANUFACTURED</td></tr>`}
${o.bannerText ? banner(o.bannerText) : ""}
<tr><td style="padding:24px 28px 8px">${o.body}</td></tr>
<tr><td style="background:${B.colors.cream};border-top:1px solid ${B.colors.rule};padding:20px 28px;font-family:${FONT};font-size:10px;line-height:1.6;color:${B.colors.muted}">
<p style="margin:0 0 8px;font-family:${SERIF};font-size:12px;color:${B.colors.ink}">${esc(B.name)}</p>
<p style="margin:0 0 8px">All products are supplied strictly for laboratory research use only. Not for human or veterinary use, and not for use as a medicine, food, cosmetic or supplement.</p>
<p style="margin:0 0 8px">${o.brandOnly ? `${esc(B.name)} · United Kingdom` : `${esc(B.legalName)} (Company No. ${esc(B.companyNumber)}) · Trading as ${esc(B.name)} · United Kingdom`}<br><a href="mailto:${B.supportEmail}" style="color:${B.colors.muted}">${B.supportEmail}</a></p>
${o.reason ? `<p style="margin:0 0 8px">${esc(o.reason)}</p>` : ""}
<p style="margin:0"><a href="${site}/privacy-policy" style="color:${B.colors.ink}">Privacy Policy</a> · <a href="${site}/terms" style="color:${B.colors.ink}">Terms</a></p></td></tr>
<tr><td style="background:#000000;padding:20px 28px;font-family:${FONT};font-size:10px;line-height:1.7;color:#ffffff">
${esc(B.name)} · ${esc(B.address)}<br>
${o.unsubscribeUrl ? `No longer want to receive these emails? <a href="${esc(o.unsubscribeUrl)}" style="color:#ffffff">Unsubscribe</a><br>` : ""}
© ${year} ${esc(B.name)}</td></tr>
</table></td></tr></table></body></html>`
}

/** Plain-text alternative: strip tags, keep links. */
export function toText(html: string) {
  return html
    .replace(/<div style="display:none[^>]*>.*?<\/div>/s, "")
    .replace(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gs, "$2 ($1)")
    .replace(/<br\s*\/?>/g, "\n")
    .replace(/<\/(p|tr|h1|table)>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/[ \t]+/g, " ").replace(/\n\s*\n\s*\n+/g, "\n\n").trim()
}
