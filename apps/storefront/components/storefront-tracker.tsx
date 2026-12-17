"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { isCheckoutEntry, storedBasketHasItems, trackStoreCheckout, trackStorePageView } from "@/lib/first-party-analytics";

/** Mounted from the root layout. Page views follow client-side route changes and never block the page. */
export function StorefrontTracker() {
  const pathname = usePathname() || "/";
  const search = useSearchParams();
  const searchKey = search?.toString() || "";
  const seen = useRef("");

  useEffect(() => {
    const key = `${pathname}?${searchKey}`;
    if (seen.current === key) return;
    seen.current = key;
    trackStorePageView(pathname, searchKey);
    if (isCheckoutEntry(pathname) && storedBasketHasItems()) trackStoreCheckout(pathname);
  }, [pathname, searchKey]);

  return null;
}
