"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PayStep } from "@/components/checkout/shopify-checkout";
import "@/components/checkout/checkout.css";

function Inner() {
  const cart = useSearchParams()?.get("cart") || "";
  return <PayStep cartId={cart} />;
}

export default function PayPage() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
