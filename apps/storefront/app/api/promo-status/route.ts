import { NextResponse } from "next/server";
import {
  PUBLIC_BF_PROMO,
  isPublicBfPromoWindow,
  previewSecretValid,
  publicBfPromoActive,
  resolvePublicBfPromoMode,
} from "@orp/config/bfcm-public-promo";

/**
 * Used by the checkout to decide whether to auto-show BLACKFRIDAY30.
 * A preview storefront (BFCM_PUBLIC_PROMO_MODE=preview) reports active.
 * The live storefront stays off until MODE=on, then turns itself off at the end instant.
 */
export async function GET() {
  const mode = resolvePublicBfPromoMode();
  // A preview-only storefront (not public) treats every request as preview.
  // The live site never sets MODE=preview, so customers never see the offer early.
  const preview = mode === "preview" && previewSecretValid(process.env.BFCM_PUBLIC_PROMO_PREVIEW_SECRET, process.env);
  const active = publicBfPromoActive({ mode, preview });
  return NextResponse.json({
    active,
    inWindow: isPublicBfPromoWindow(),
    code: PUBLIC_BF_PROMO.code,
    percent: PUBLIC_BF_PROMO.percent,
    label: PUBLIC_BF_PROMO.label,
    endsAt: PUBLIC_BF_PROMO.endsAt,
    rejectMessage: PUBLIC_BF_PROMO.rejectMessage,
    alreadyAppliedMessage: PUBLIC_BF_PROMO.alreadyAppliedMessage,
    shipping: PUBLIC_BF_PROMO.shipping,
  });
}
