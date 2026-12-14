"use client";
import { useEffect, useState } from "react";
import {
  PUBLIC_BF_PROMO,
  goodsAfterPublicBfPromo,
  goodsForPromoShipping,
  isPublicBfPromoCode,
  publicBfPromoDiscount,
} from "@orp/config/bfcm-public-promo";

export { PUBLIC_BF_PROMO, goodsAfterPublicBfPromo, goodsForPromoShipping, isPublicBfPromoCode, publicBfPromoDiscount };

export type PublicBfPromoStatus = {
  active: boolean;
  code: string;
  percent: number;
  label: string;
  endsAt: string;
  rejectMessage: string;
  alreadyAppliedMessage: string;
};

const INACTIVE: PublicBfPromoStatus = {
  active: false,
  code: PUBLIC_BF_PROMO.code,
  percent: PUBLIC_BF_PROMO.percent,
  label: PUBLIC_BF_PROMO.label,
  endsAt: PUBLIC_BF_PROMO.endsAt,
  rejectMessage: PUBLIC_BF_PROMO.rejectMessage,
  alreadyAppliedMessage: PUBLIC_BF_PROMO.alreadyAppliedMessage,
};

export function usePublicBfPromo(initialActive = false): PublicBfPromoStatus {
  const [status, setStatus] = useState<PublicBfPromoStatus>({ ...INACTIVE, active: initialActive });
  useEffect(() => {
    let live = true;
    fetch("/api/promo-status", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => { if (live && d && typeof d.active === "boolean") setStatus({ ...INACTIVE, ...d }); })
      .catch(() => {});
    const interval = window.setInterval(() => {
      fetch("/api/promo-status", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => { if (live && d && typeof d.active === "boolean") setStatus({ ...INACTIVE, ...d }); })
        .catch(() => {});
    }, 60_000);
    return () => { live = false; window.clearInterval(interval); };
  }, []);
  return status;
}
