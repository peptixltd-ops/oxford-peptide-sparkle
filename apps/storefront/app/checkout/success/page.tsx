import type { Metadata } from "next";
import "@/components/checkout/checkout.css";
import { medusa } from "@/lib/medusa";
import { PurchaseTracker } from "./purchase-tracker";
import { ReferralInvite } from "@/components/checkout/referral-invite";

export const dynamic = "force-dynamic";

const staging = process.env.NEXT_PUBLIC_STAGING === "true";

/** Resolve the Shopify-style #PP number (and email, when available) for a just-placed order. */
async function orderDetails(ref?: string) {
  if (!ref) return { number: null as string | null, email: null as string | null };
  try {
    const r = await medusa<{ order_number?: string; email?: string | null }>(`/store/orp/order-number?ref=${encodeURIComponent(ref)}`, { cache: "no-store" });
    return { number: r.order_number || null, email: r.email || null };
  } catch {
    return { number: null, email: null };
  }
}

export const metadata: Metadata = { title: "Thank you — Oxford Research Peptides", robots: { index: false, follow: false } };

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams;
  const { number, email } = await orderDetails(order);
  const confirmation = email
    ? `We've received your order and will email your confirmation to ${email}. UK orders ship via Royal Mail Tracked 24.`
    : "We've received your order and will email your confirmation to the address you provided. UK orders ship via Royal Mail Tracked 24.";
  return (
    <div className="sc-root">
      <header className="sc-header"><a href="/"><img src="/brand/oxford-logo.webp" alt="Oxford Research Peptides" className="sc-logo" /></a></header>
      <main id="main-content" className="sc-thanks">
        <PurchaseTracker orderRef={order} orderNumber={number} />
        <p className="sc-muted">Order {number || "pending"}</p>
        <h1>Thank you for your order</h1>
        <section className="sc-section sc-box">
          <h2>Your order is confirmed</h2>
          <p>{confirmation}</p>
          {staging ? (
            <p className="sc-staging-note">Staging preview only — nothing was charged and no customer email was sent.</p>
          ) : null}
        </section>
        <ReferralInvite email={email} />
        <a className="sc-pay-now sc-inline" href="/shop">Continue shopping</a>
      </main>
    </div>
  );
}
