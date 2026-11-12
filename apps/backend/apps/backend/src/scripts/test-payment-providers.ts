import { createHmac } from "crypto"
import Nifti from "../modules/niftipay-payment/service"
import Wallid from "../modules/wallid-payment/service"

export default async function () {
  const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) process.exitCode = 1 }
  const calls: any[] = []
  ;(globalThis as any).fetch = async (url: string, init: any) => {
    calls.push({ url, init })
    const body = /payment-api\.wallid|payment-gw/.test(url)
      ? JSON.stringify({ api_payment_id: "pay_123", order_id: "payses_2", status: "NEW", payment_link: "https://pay.wallid.io/?data=abc", amount: 2000, currency: "GBP" })
      : JSON.stringify({ id: "np_1", payUrl: "https://np.test/pay/np_1" })
    return new Response(body, { status: 200 })
  }
  const n = new Nifti({} as any, { apiKey: "k", integrationId: "i", webhookSecret: "whs", mode: "sandbox" })
  const r = await n.initiatePayment({ amount: 12.5, currency_code: "gbp", data: { session_id: "payses_1", return_url: "https://x/r" } } as any)
  ok((r.data as any).redirect_url === "https://np.test/pay/np_1" && JSON.parse(calls[0].init.body).reference === "ORP-STG-payses_1", "niftipay initiate")
  const live = new Nifti({} as any, { apiKey: "k", integrationId: "i", mode: "live" })
  ok(await live.initiatePayment({ amount: 1, currency_code: "gbp", data: {} } as any).then(() => false, () => true), "niftipay refuses live mode")
  ok(await new Nifti({} as any, {}).initiatePayment({ amount: 1, currency_code: "gbp", data: {} } as any).then(() => false, () => true), "niftipay refuses when unconfigured")
  const raw = JSON.stringify({ event: "order.paid", order: { merchantReference: "ORP-STG-payses_1", amount: 12.5, status: "paid" } })
  const ts = String(Math.floor(Date.now() / 1000))
  const sig = "v1=" + createHmac("sha256", "whs").update(`${ts}.${raw}`).digest("hex")
  const w = await n.getWebhookActionAndData({ data: JSON.parse(raw), rawData: raw, headers: { "x-timestamp": ts, "x-signature": sig } } as any)
  ok(w.action === "captured" && (w.data as any).session_id === "payses_1", "niftipay webhook paid -> captured")
  const bad = await n.getWebhookActionAndData({ data: JSON.parse(raw), rawData: raw, headers: { "x-timestamp": ts, "x-signature": "v1=00" } } as any)
  ok(bad.action === "not_supported", "niftipay rejects bad signature")
  const old = String(Number(ts) - 600); const oldSig = "v1=" + createHmac("sha256", "whs").update(`${old}.${raw}`).digest("hex")
  ok((await n.getWebhookActionAndData({ data: JSON.parse(raw), rawData: raw, headers: { "x-timestamp": old, "x-signature": oldSig } } as any)).action === "not_supported", "niftipay rejects stale timestamp")

  const wl = new Wallid({} as any, { keyId: "K1", keySecret: "S1", webhookSecret: "WHS", apiBaseUrl: "https://payment-api.wallid.test/api/payment-gw/v1", mode: "sandbox" })
  const wr = await wl.initiatePayment({ amount: 20, currency_code: "gbp", data: { session_id: "payses_2", return_url: "https://x/r", email: "a@b.c" } } as any)
  ok((wr.data as any).redirect_url === "https://pay.wallid.io/?data=abc" && (wr.data as any).payment_id === "pay_123", "wallid initiate + redirect")
  const created = JSON.parse(calls[1].init.body)
  ok(created.order_id === "payses_2" && created.amount === 2000 && created.items.length >= 1, "wallid create body uses official API (minor units)")
  ok(String(calls[1].init.headers.Authorization || "").startsWith("Basic "), "wallid uses HTTP Basic Auth")
  const wraw = JSON.stringify({ events: [{ event_id: "evt_1", api_payment_id: "pay_123", order_id: "payses_2", status: "SUCCESS", amount: 2000, currency: "GBP" }] })
  const wts = String(Math.floor(Date.now() / 1000))
  const wsig = "sha256=" + createHmac("sha256", "WHS").update(`${wts}.${wraw}`).digest("hex")
  ok((await wl.getWebhookActionAndData({ data: JSON.parse(wraw), rawData: wraw, headers: { "x-webhook-timestamp": wts, "x-webhook-signature": wsig } } as any)).action === "captured", "wallid webhook SUCCESS -> captured")
  ok((await wl.getWebhookActionAndData({ data: JSON.parse(wraw), rawData: wraw, headers: { "x-webhook-timestamp": wts, "x-webhook-signature": "sha256=00" } } as any)).action === "not_supported", "wallid rejects bad signature")
  const staleTs = String(Number(wts) - 600); const staleSig = "sha256=" + createHmac("sha256", "WHS").update(`${staleTs}.${wraw}`).digest("hex")
  ok((await wl.getWebhookActionAndData({ data: JSON.parse(wraw), rawData: wraw, headers: { "x-webhook-timestamp": staleTs, "x-webhook-signature": staleSig } } as any)).action === "not_supported", "wallid rejects stale timestamp")
  ok(await new Wallid({} as any, { keyId: "K", keySecret: "S", mode: "live" }).initiatePayment({ amount: 1, currency_code: "gbp", data: {} } as any).then(() => false, () => true), "wallid refuses live mode")
  const prev = process.env.ALLOW_LIVE_PAYMENTS
  process.env.ALLOW_LIVE_PAYMENTS = "true"
  const liveOk = await new Wallid({} as any, { keyId: "K1", keySecret: "S1", apiBaseUrl: "https://payment-api.wallid.test/api/payment-gw/v1", mode: "live" }).initiatePayment({ amount: 1, currency_code: "gbp", data: { session_id: "payses_live", return_url: "https://x/r" } } as any).then((x) => Boolean((x.data as any).redirect_url), () => false)
  if (prev === undefined) delete process.env.ALLOW_LIVE_PAYMENTS; else process.env.ALLOW_LIVE_PAYMENTS = prev
  ok(liveOk, "wallid allows live mode when ALLOW_LIVE_PAYMENTS=true")
}

