"use client";
import { useEffect } from "react";
import { trackPurchaseFromHandoff } from "@/lib/tracking";

/** Fires purchase_stape once for the order on the confirmation page (no UI). */
export function PurchaseTracker({ orderRef, orderNumber }: { orderRef?: string; orderNumber?: string | null }) {
  useEffect(() => { trackPurchaseFromHandoff(orderRef, orderNumber); }, [orderRef, orderNumber]);
  return null;
}
