"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";

/** Landing page for abandoned cart/checkout emails: copies the saved Medusa cart
 * into the local basket (orp_cart_v2), keeps the cart id for checkout, then opens /cart. */
export default function RestoreCart() {
  const { id } = useParams<{ id: string }>();
  const search = useSearchParams();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/cart?id=${encodeURIComponent(id)}`);
        const data = await res.json();
        const items = (data.cart?.items || []) as Array<{ product_handle?: string; variant_title?: string; quantity: number }>;
        const basket = items
          .filter((i) => i.product_handle && i.variant_title)
          .map((i) => ({ slug: i.product_handle!, variantId: i.variant_title!.replace(/ blend$/i, "-blend"), qty: i.quantity }));
        if (basket.length) localStorage.setItem("orp_cart_v2", JSON.stringify(basket));
        const discount = search.get("discount");
        window.location.replace(discount ? `/cart?discount=${encodeURIComponent(discount)}` : "/cart");
      } catch {
        setFailed(true);
      }
    })();
  }, [id, search]);
  return (
    <main className="mx-auto max-w-md px-6 py-16 text-center">
      {failed ? <p>We couldn&apos;t find that basket. <a className="underline" href="/shop">Continue shopping</a></p> : <p>Restoring your basket…</p>}
    </main>
  );
}
