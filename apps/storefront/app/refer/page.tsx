import type { Metadata } from "next";
import { Suspense } from "react";
import { ReferPage } from "@/views/refer";

const TITLE = "Refer and earn | Oxford Research Peptides";
const DESCRIPTION = "Share Oxford Research Peptides. A new customer gets £5 off a first order of £30 or more. You receive a £5 code 14 days after their paid order.";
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
