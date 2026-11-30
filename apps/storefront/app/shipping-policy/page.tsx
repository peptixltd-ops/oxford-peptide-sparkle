import { ShippingPolicyPage } from "@/views/shipping-policy";
import { publicBfPromoActive, resolvePublicBfPromoMode } from "@orp/config/bfcm-public-promo";

export const dynamic = "force-dynamic";

export default function Page() {
  const initialPromoActive = publicBfPromoActive({ mode: resolvePublicBfPromoMode() });
  return <ShippingPolicyPage initialPromoActive={initialPromoActive} />;
}
