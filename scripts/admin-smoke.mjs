// Headless smoke test of the Medusa admin over the public staging URL.
// Reads credentials from a file outside the repo (never logged). Usage:
//   NODE_PATH=/workspace/orp/infra/node_modules node scripts/admin-smoke.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT || "/workspace/orp/infra/node_modules/playwright");

const cfg = Object.fromEntries(readFileSync(process.env.ADMIN_SECRET || "/workspace/orp/secrets/medusa_admin.txt", "utf8").trim().split("\n").map((l) => l.split(/=(.*)/s).slice(0, 2)));
const BASE = (process.env.ADMIN_BASE || cfg.url.replace(/\/app$/, ""));
const OUT = process.env.OUT || "/workspace/orp/medusa_parity/admin";
const report = {};

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, extraHTTPHeaders: { "ngrok-skip-browser-warning": "1" } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await page.goto(`${BASE}/app/login`, { waitUntil: "networkidle", timeout: 120000 });
await page.fill('input[name="email"]', cfg.email);
await page.fill('input[name="password"]', cfg.password);
await page.click('button[type="submit"]');
await page.waitForURL((u) => !u.pathname.includes("/login"), { timeout: 60000 });

// API checks via the logged-in session (same endpoints the dashboard uses).
const api = async (p) => page.evaluate(async (u) => { const r = await fetch(u, { credentials: "include" }); return { status: r.status, body: r.ok ? await r.json() : null }; }, `${BASE}${p}`);
const o = await api("/admin/orders?limit=500&fields=display_id,status,payment_status,fulfillment_status,total,metadata");
const orders = o.body?.orders || [];
const pp = orders.filter((x) => x.metadata?.shopify_order_name);
const tally = {};
for (const x of pp) { const k = `${x.payment_status}/${x.fulfillment_status}/${x.status}`; tally[k] = (tally[k] || 0) + 1; }
report.orders = { http: o.status, count: o.body?.count, imported: pp.length, imported_total: Math.round(pp.reduce((a, x) => a + Number(x.total), 0) * 100) / 100, tally };
for (const [k, p] of Object.entries({ customers: "/admin/customers?limit=1", products: "/admin/products?limit=1", promotions: "/admin/promotions?limit=1", regions: "/admin/regions?fields=name,currency_code,countries.iso_2", shipping_options: "/admin/shipping-options?fields=name,amount", payment_providers: "/admin/payments/payment-providers", sales_channels: "/admin/sales-channels", stock_locations: "/admin/stock-locations", users: "/admin/users?fields=email", stores: "/admin/stores", tax_regions: "/admin/tax-regions", notifications: "/admin/notifications?limit=1" })) {
  const r = await api(p);
  const b = r.body || {};
  const list = Object.values(b).find(Array.isArray) || [];
  report[k] = { http: r.status, count: b.count ?? list.length, names: list.slice(0, 8).map((x) => x.name || x.email || x.id || x.code) };
}

const shot = async (path, file) => { await page.goto(`${BASE}${path}`, { waitUntil: "networkidle", timeout: 120000 }); await page.waitForTimeout(2500); await page.screenshot({ path: `${OUT}/${file}`, fullPage: false }); };
await shot("/app/orders", "orders-list.png");
const sample = pp.find((x) => x.metadata.shopify_order_name === "#PP312296") || pp[0];
await shot(`/app/orders/${sample.id}`, "order-detail.png");
report.order_detail = { shopify: sample.metadata.shopify_order_name, text_has_paid: /paid|captured/i.test(await page.innerText("body")), text_has_shipped: /shipped|fulfilled/i.test(await page.innerText("body")) };
await shot("/app/products", "products-list.png");
await shot("/app/customers", "customers-list.png");
await shot("/app/promotions", "promotions-list.png");
report.page_errors = errors;
writeFileSync(`${OUT}/admin-smoke.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
