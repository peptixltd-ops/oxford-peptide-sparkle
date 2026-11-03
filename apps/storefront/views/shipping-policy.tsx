"use client";
import { createFileRoute, Link } from "@/shims/router";
import { LegalPage, P } from "@/components/legal-page";
import { seo } from "@/lib/seo";

function Page() {
  return (
    <LegalPage eyebrow="POLICIES" title="Shipping Policy" updated="January 2026">
      <P>
        UK Standard delivery (Royal Mail Tracked 24, next working day) is £3.99, or free on orders of £12 or more.
        UK Express delivery (priority Royal Mail) is £5.99, or free on orders of £20 or more. International delivery is a flat £15 regardless of
        order value, excluding Russia and Belarus.
      </P>
      <P>
        All UK orders are sent by Royal Mail Tracked 24: next working day delivery (Tracked 24).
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
  head: () => seo({ path: "/shipping-policy", title: 'Shipping Policy — Oxford Research Peptides', description: 'Research-only orders: UK Standard (Tracked 24) £3.99, free from £12; Express £5.99, free from £20. International flat £15, excluding Russia and Belarus.' }),
  component: Page,
});
