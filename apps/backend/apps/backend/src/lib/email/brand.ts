/**
 * Single source of brand facts for every email.
 * Footer address: 131a Movers Lane (matches the live site footer, /terms and /contact,
 * and packages/config/brand.mjs). The Bethell Avenue address in some Shopify
 * Email footers is not used.
 */
export const EMAIL_BRAND = {
  name: "Oxford Research Peptides",
  legalName: "Oxford Research Syndicate Ltd",
  companyNumber: "17207898",
  fromEmail: process.env.EMAIL_FROM || "info@oxfordresearchpeptides.com",
  fromName: process.env.EMAIL_FROM_NAME || "Oxford Research Peptides",
  supportEmail: process.env.SUPPORT_EMAIL || "info@oxfordresearchpeptides.com",
  staffEmail: process.env.STAFF_ORDER_EMAIL || "info@oxfordresearchpeptides.com",
  signOff: "Sullivan",
  signOffRole: "Founder, Oxford Research Peptides",
  address: "131a Movers Lane, Barking, Essex, IG11 7UQ, United Kingdom",
  colors: {
    page: "#f6f4f0",
    navy: "#13214c",
    ink: "#101d2e",
    gold: "#c68a3a",
    cream: "#faf8f4",
    rule: "#efe8db",
    muted: "#6b6b6b",
  },
}

export const storefrontUrl = () => (process.env.STOREFRONT_URL || "https://oxfordresearchpeptides.com").replace(/\/$/, "")
export const backendPublicUrl = () =>
  (process.env.BACKEND_PUBLIC_URL || process.env.MEDUSA_BACKEND_URL || "https://api.oxfordresearchpeptides.com").replace(/\/$/, "")
export const assetBase = () => (process.env.EMAIL_ASSET_BASE || `${storefrontUrl()}/brand`).replace(/\/$/, "")
