// Server wrapper: unknown product slugs return a real HTTP 404 using the
// site's normal not-found page. Known catalogue slugs (including items that
// are temporarily out of stock) are prerendered and stay 200.
// Product existence is read from the local catalogue (lib/products.ts), not
// from a live Medusa request, so a transient backend error cannot 404 a
// real product page.
import { notFound } from "next/navigation";
import { getProduct, products } from "@/lib/products";
import { isRetiredProductSlug } from "@/lib/retired-products";
import ProductScreen from "./screen";

export function generateStaticParams() {
  return products
    .filter((p) => !isRetiredProductSlug(p.slug))
    .map((p) => ({ slug: p.slug }));
}

// Same pattern as /shop/[category]: only known slugs exist. Unknown slugs
// 404 at the routing layer (HTTP 404, site not-found page) and never render
// the product view. next.config.ts and middleware.ts redirects (retired
// slugs and typo aliases) run before this route, so they stay intact.
export const dynamicParams = false;

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  // Belt-and-suspenders: retired slugs are already redirected above, but
  // never 404 one if a request still reaches this page.
  if (isRetiredProductSlug(slug)) {
    return <ProductScreen />;
  }

  let product;
  try {
    product = getProduct(slug);
  } catch (err) {
    // Catalogue lookup should not throw; if it ever does, fail as 5xx so
    // Google does not drop a real URL after a transient error.
    throw err;
  }
  if (!product) notFound();
  return <ProductScreen />;
}
