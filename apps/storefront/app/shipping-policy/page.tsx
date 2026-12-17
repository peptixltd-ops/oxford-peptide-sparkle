import type { Metadata } from "next";

const TITLE = "Shipping policy | Oxford Research Peptides";
const DESCRIPTION = "UK Standard delivery (Royal Mail Tracked 24) is \u00a33.99, or free on orders of \u00a315 or more. International delivery is a flat \u00a315. Research use only.";
const URL = "https://oxfordresearchpeptides.com/shipping-policy";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, type: "website", images: ["https://oxfordresearchpeptides.com/og-image.jpg"] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["https://oxfordresearchpeptides.com/og-image.jpg"] },
};

import { ShippingPolicyPage } from "@/views/shipping-policy";
import { publicBfPromoActive, resolvePublicBfPromoMode } from "@orp/config/bfcm-public-promo";

export const dynamic = "force-dynamic";

export default function Page() {
  const initialPromoActive = publicBfPromoActive({ mode: resolvePublicBfPromoMode() });
  return <ShippingPolicyPage initialPromoActive={initialPromoActive} />;
}
