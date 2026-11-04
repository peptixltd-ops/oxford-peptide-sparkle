import type { Metadata } from "next";
import "@/components/checkout/checkout.css";

export const metadata: Metadata = { title: "Thank you — Oxford Research Peptides", robots: { index: false, follow: false } };

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams;
  return (
    <div className="sc-root">
      <header className="sc-header"><a href="/"><img src="/brand/oxford-logo.webp" alt="Oxford Research Peptides" className="sc-logo" /></a></header>
      <main id="main-content" className="sc-thanks">
        <p className="sc-muted">Order #{order || "pending"}</p>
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
