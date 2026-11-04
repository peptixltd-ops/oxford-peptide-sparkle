import { loadEnv, defineConfig } from "@medusajs/framework/utils"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

const redisUrl = process.env.REDIS_URL

module.exports = defineConfig({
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
            // Wallid Pay by Bank. Env only; staging refuses live mode.
            resolve: "./src/modules/wallid-payment",
            id: "wallid",
            options: {
              terminalId: process.env.WALLID_TERMINAL_ID,
              terminalSecret: process.env.WALLID_TERMINAL_SECRET,
              apiBaseUrl: process.env.WALLID_API_BASE_URL,
              payBaseUrl: process.env.WALLID_PAY_BASE_URL,
              paymentType: process.env.WALLID_PAYMENT_TYPE,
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
          {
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
  ],
})
