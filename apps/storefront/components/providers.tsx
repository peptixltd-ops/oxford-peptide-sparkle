"use client";
import { usePathname } from "next/navigation";

import type { ReactNode } from "react";
import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { CartProvider } from "@/lib/cart";
import { Toaster } from "@/components/ui/sonner";
import { CookieBanner } from "@/components/cookie-banner";
import { SkipToContent } from "@/components/skip-to-content";
import { AgeVerification } from "@/components/age-verification";
import { discountFromSearch, saveDiscount } from "@/lib/discount-code";
import { toast } from "sonner";
import dynamic from "next/dynamic";

// Non-critical widgets are split into their own chunks and loaded after the page is interactive.
const NewsletterPopup = dynamic(() => import("@/components/NewsletterPopup").then((m) => m.NewsletterPopup), { ssr: false });
const WhatsAppButton = dynamic(() => import("@/components/whatsapp-button").then((m) => m.WhatsAppButton), { ssr: false });

function DiscountCapture() {
  const search = useSearchParams();
  useEffect(() => {
    const code = saveDiscount(discountFromSearch(search.toString() ? `?${search.toString()}` : ""));
    if (code) toast(`Discount ${code} will be applied at checkout`);
  }, [search]);
  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  const onCheckout = (usePathname() || "").startsWith("/checkout");
  return (
    <CartProvider>
      <SkipToContent />
      <Suspense fallback={null}><DiscountCapture /></Suspense>
      {children}
      <Toaster />
      <AgeVerification>
        <CookieBanner />
        {!onCheckout && <Suspense fallback={null}><NewsletterPopup /></Suspense>}
        {!onCheckout && <WhatsAppButton />}
      </AgeVerification>
    </CartProvider>
  );
}
