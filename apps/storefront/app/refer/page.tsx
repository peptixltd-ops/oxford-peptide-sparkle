import type { Metadata } from "next";
import { Suspense } from "react";
import { ReferPage } from "@/views/refer";

const TITLE = "Give £10, get £10 | Oxford Research Peptides";
const DESCRIPTION = "Share Oxford Research Peptides. A new customer gets £10 off a first order of £50 or more. You receive £10 off 14 days after their paid order.";
const URL = "https://oxfordresearchpeptides.com/refer";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, type: "website", images: ["https://oxfordresearchpeptides.com/og-image.jpg"] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["https://oxfordresearchpeptides.com/og-image.jpg"] },
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ReferPage />
    </Suspense>
  );
}
