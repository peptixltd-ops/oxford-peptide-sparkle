import { createHmac } from "crypto"
import Nifti from "../modules/niftipay-payment/service"
import Wallid from "../modules/wallid-payment/service"

export default async function () {
  const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) process.exitCode = 1 }
  const calls: any[] = []
  ;(globalThis as any).fetch = async (url: string, init: any) => { calls.push({ url, init }); const body = url.includes("wallid") ? '"pay_123"' : JSON.stringify({ id: "np_1", payUrl: "https://np.test/pay/np_1" }); return new Response(body, { status: 200 }) }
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

  const wl = new Wallid({} as any, { terminalId: "T1", terminalSecret: "S1", apiBaseUrl: "https://pay.wallid.test", mode: "sandbox" })
  const wr = await wl.initiatePayment({ amount: 20, currency_code: "gbp", data: { session_id: "payses_2", return_url: "https://x/r" } } as any)
  const redirect = String((wr.data as any).redirect_url)
  ok(redirect.startsWith("https://pay.wallid.test?data=") && JSON.parse(Buffer.from(decodeURIComponent(redirect.split("data=")[1]), "base64").toString()).paymentId === "pay_123", "wallid initiate + redirect")
  ok(JSON.parse(calls[1].init.body).orderId === "payses_2" && JSON.parse(calls[1].init.body).shopId === "T1", "wallid create body")
  const wraw = JSON.stringify({ order_id: "payses_2", status: "paid", amount: 20, paymentId: "pay_123" })
  const wsig = createHmac("sha256", "S1").update(wraw).digest("hex")
  ok((await wl.getWebhookActionAndData({ data: JSON.parse(wraw), rawData: wraw, headers: { "x-wallid-signature": wsig } } as any)).action === "captured", "wallid webhook paid -> captured")
  ok((await wl.getWebhookActionAndData({ data: JSON.parse(wraw), rawData: wraw, headers: { "x-wallid-signature": "bad" } } as any)).action === "not_supported", "wallid rejects bad signature")
  ok(await new Wallid({} as any, { terminalId: "T", terminalSecret: "S", mode: "live" }).initiatePayment({ amount: 1, currency_code: "gbp", data: {} } as any).then(() => false, () => true), "wallid refuses live mode")
}
