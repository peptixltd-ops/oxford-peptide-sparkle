import { loadEnv, defineConfig } from "@medusajs/framework/utils"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

const redisUrl = process.env.REDIS_URL

// Admin sidebar: custom routes are appended below "Price Lists". Move "Dashboard"
// right under Search (above Orders) with CSS injected into the admin's index.html.
const SIDEBAR_CSS = `
nav .flex.flex-col.gap-y-1:has(a[href$="/dashboard"]) > :first-child{order:-3}
nav .flex.flex-col.gap-y-1 > div:has(a[href$="/dashboard"]){order:-2}
nav .flex.flex-col.gap-y-1 > div:has(a[href$="/abandoned-carts"]){order:-1}`

module.exports = defineConfig({
  admin: {
    vite: (config: any) => {
      config.plugins = [
        ...(config.plugins || []),
        { name: "orp-sidebar-order", transformIndexHtml: () => [{ tag: "style", children: SIDEBAR_CSS, injectTo: "head" }] },
      ]
      return config
    },
  },
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    redisUrl,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    },
  },
  modules: [
    {
      resolve: "@medusajs/medusa/cache-redis",
      options: { redisUrl },
    },
    {
      resolve: "@medusajs/medusa/event-bus-redis",
      options: { redisUrl },
    },
    {
      resolve: "@medusajs/medusa/workflow-engine-redis",
      options: { redis: { redisUrl } },
    },
    {
      resolve: "@medusajs/medusa/locking",
      options: {
        providers: [
          {
            resolve: "@medusajs/medusa/locking-redis",
            id: "locking-redis",
            is_default: true,
            options: { redisUrl },
          },
        ],
      },
    },
    {
      resolve: "@medusajs/medusa/payment",
      options: {
        providers: [
          {
            resolve: "./src/modules/sandbox-payment",
            id: "sandbox",
            options: { mode: "sandbox" },
          },
          {
            // NiftiPay card / Apple Pay / Google Pay. Env only; staging refuses live mode.
            resolve: "./src/modules/niftipay-payment",
            id: "niftipay",
            options: {
              apiKey: process.env.NIFTIPAY_API_KEY,
              integrationId: process.env.NIFTIPAY_INTEGRATION_ID,
              webhookSecret: process.env.NIFTIPAY_WEBHOOK_SECRET,
              baseUrl: process.env.NIFTIPAY_BASE_URL,
              mode: process.env.NIFTIPAY_MODE || "sandbox",
            },
          },
          {
            // Card checkout (Square, embedded card box on /checkout/card). Env only.
            // Live mode requires ALLOW_LIVE_PAYMENTS=true, same as the others.
            resolve: "./src/modules/square-card-payment",
            id: "squarecard",
            options: {
              secret: process.env.AE_PAY_SECRET,
              paySite: process.env.AE_PAY_SITE,
              storefrontUrl: process.env.STOREFRONT_URL,
              mode: process.env.AE_PAY_MODE || "sandbox",
            },
          },
          {
            // Wallid Pay by Bank (official Payment Gateway API). Env only.
            // Live mode requires ALLOW_LIVE_PAYMENTS=true, same as NiftiPay.
            resolve: "./src/modules/wallid-payment",
            id: "wallid",
            options: {
              keyId: process.env.WALLID_KEY_ID,
              keySecret: process.env.WALLID_KEY_SECRET,
              webhookSecret: process.env.WALLID_WEBHOOK_SECRET,
              apiBaseUrl: process.env.WALLID_API_BASE_URL,
              storefrontUrl: process.env.STOREFRONT_URL,
              mode: process.env.WALLID_MODE || "sandbox",
            },
          },
        ],
      },
    },
    {
      resolve: "@medusajs/medusa/fulfillment",
      options: {
        providers: [
          { resolve: "@medusajs/medusa/fulfillment-manual", id: "manual" },
          { resolve: "./src/modules/orp-fulfillment", id: "orp" },
        ],
      },
    },
    {
      resolve: "@medusajs/medusa/notification",
      options: {
        providers: [
          // Pluggable: Resend when RESEND_API_KEY is set, otherwise the local file
          // outbox (nothing leaves the machine). Sender: info@oxfordresearchpeptides.com.
          process.env.RESEND_API_KEY
            ? {
                resolve: "./src/modules/resend-notification",
                id: "resend",
                options: {
                  channels: ["email"],
                  apiKey: process.env.RESEND_API_KEY,
                  from: `${process.env.EMAIL_FROM_NAME || "Oxford Research Peptides"} <${process.env.EMAIL_FROM || "info@oxfordresearchpeptides.com"}>`,
                  replyTo: process.env.SUPPORT_EMAIL || "info@oxfordresearchpeptides.com",
                  allowedRecipients: process.env.EMAIL_ALLOWED_RECIPIENTS,
                },
              }
            : {
                resolve: "./src/modules/test-notification",
                id: "local",
                options: {
                  channels: ["email"],
                  outboxPath: process.env.EMAIL_OUTBOX,
                },
              },
        ],
      },
    },
    { resolve: "./src/modules/coa" },
    { resolve: "./src/modules/newsletter" },
    { resolve: "./src/modules/email-flows" },
    { resolve: "./src/modules/mintsoft" },
    { resolve: "./src/modules/analytics" },
  ],
})
