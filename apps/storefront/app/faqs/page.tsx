import type { Metadata } from "next";

const TITLE = "Frequently asked questions | Oxford Research Peptides";
const DESCRIPTION = "Answers on UK delivery, dispatch times, tracking, payments, damaged or missing orders, and research-use-only supply from Oxford Research Peptides.";
const URL = "https://oxfordresearchpeptides.com/faqs";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, type: "website", images: ["https://oxfordresearchpeptides.com/og-image.jpg"] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["https://oxfordresearchpeptides.com/og-image.jpg"] },
};

import { FaqsPage } from "@/views/faqs";
import { publicBfPromoActive, resolvePublicBfPromoMode } from "@orp/config/bfcm-public-promo";

export const dynamic = "force-dynamic";

export default function Page() {
  const initialPromoActive = publicBfPromoActive({ mode: resolvePublicBfPromoMode() });
  return <FaqsPage initialPromoActive={initialPromoActive} />;
}
