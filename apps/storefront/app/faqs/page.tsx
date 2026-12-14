import { FaqsPage } from "@/views/faqs";
import { publicBfPromoActive, resolvePublicBfPromoMode } from "@orp/config/bfcm-public-promo";

export const dynamic = "force-dynamic";

export default function Page() {
  const initialPromoActive = publicBfPromoActive({ mode: resolvePublicBfPromoMode() });
  return <FaqsPage initialPromoActive={initialPromoActive} />;
}
