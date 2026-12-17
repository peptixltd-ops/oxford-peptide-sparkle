"use client";
import { createFileRoute, Link } from "@/shims/router";
import { LegalPage, P } from "@/components/legal-page";
import { seo } from "@/lib/seo";
import { usePublicBfPromo } from "@/lib/bfcm-public-promo";
import {
  SHIPPING_COPY_NORMAL,
  SHIPPING_COPY_PROMO_AFTER,
  SHIPPING_COPY_PROMO_OTHER,
  SHIPPING_COPY_PROMO_STANDARD,
} from "@/lib/shipping-policy-copy";

export function ShippingPolicyPage({ initialPromoActive = false }: { initialPromoActive?: boolean }) {
  const promo = usePublicBfPromo(initialPromoActive);
  return (
    <LegalPage eyebrow="POLICIES" title="Shipping Policy" updated="November 2026">
      {promo.active ? (
        <>
          <P>{SHIPPING_COPY_PROMO_STANDARD}</P>
          <P>{SHIPPING_COPY_PROMO_OTHER}</P>
          <P>{SHIPPING_COPY_PROMO_AFTER}</P>
        </>
      ) : (
        <P>{SHIPPING_COPY_NORMAL}</P>
      )}
      <P>
        All UK orders are sent by Royal Mail Tracked 24: next working day delivery (Tracked 24).
      </P>
      <P>
        All products are for laboratory research use only. Not for human consumption.
      </P>
      <P>
        Please refer to our Frequently Asked Questions (FAQ) page for complete shipping and
        delivery information, including dispatch times, tracking, courier partners and
        availability.
      </P>
      <div className="pt-2">
        <Link to="/faqs" className="inline-block px-8 py-3.5 bg-navy-deep text-bone text-xs font-bold tracking-widest hover:bg-navy transition-colors">
          VIEW FAQs
        </Link>
      </div>
      <P>
        Need help with a specific order? Email <a className="text-gold" href="mailto:info@oxfordresearchpeptides.com">info@oxfordresearchpeptides.com</a> with your order number.
      </P>
    </LegalPage>
  );
}

export const Route = createFileRoute("/shipping-policy")({
  head: () => seo({ path: "/shipping-policy", title: "Shipping Policy — Oxford Research Peptides", description: "Research-only orders: free UK delivery on orders of £15 or more (Standard and Express). International delivery is a flat £15." }),
  component: ShippingPolicyPage,
});
