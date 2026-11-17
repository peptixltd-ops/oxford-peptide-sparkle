import type { Metadata } from "next";
import "@/components/checkout/checkout.css";
import { medusa } from "@/lib/medusa";
import { PurchaseTracker } from "./purchase-tracker";

export const dynamic = "force-dynamic";

/** Resolve the Shopify-style #PP number for a just-placed order (display_id or order id). */
async function orderNumber(ref?: string) {
  if (!ref) return null;
  try {
    const r = await medusa<{ order_number?: string }>(`/store/orp/order-number?ref=${encodeURIComponent(ref)}`, { cache: "no-store" });
    return r.order_number || null;
  } catch {
    return null;
  }
}

export const metadata: Metadata = { title: "Thank you — Oxford Research Peptides", robots: { index: false, follow: false } };

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams;
  const number = await orderNumber(order);
  return (
    <div className="sc-root">
      <header className="sc-header"><a href="/"><img src="/brand/oxford-logo.webp" alt="Oxford Research Peptides" className="sc-logo" /></a></header>
      <main id="main-content" className="sc-thanks">
        <PurchaseTracker orderRef={order} orderNumber={number} />
        <p className="sc-muted">Order {number || "pending"}</p>
        <h1>Thank you!</h1>
        <section className="sc-section sc-box">
          <h2>Your order is confirmed</h2>
          <p>This was a staging test order paid with the Medusa test payment provider. Nothing was charged and no email was sent to a customer.</p>
        </section>
        <a className="sc-pay-now sc-inline" href="/shop">Continue shopping</a>
      </main>
    </div>
  );
}
