"use client";
import { createFileRoute, Link, notFound, redirect } from "@/shims/router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ProductTechnicalData } from "@/components/product-technical-data";
import { ProductLongCopy } from "@/lib/product-long-copy";
import { BacWaterReconSection } from "@/components/recon-cluster";
import { NearPage1Spec, NearPage1Faq } from "@/lib/near-page1";
import { DispatchCountdown } from "@/components/dispatch-countdown";

import { getProduct, getProductMetaDescription, type Variant } from "@/lib/products";
import { isRetiredProductSlug } from "@/lib/retired-products";
import { useCart } from "@/lib/cart";
import { BAC_WATER_UPSELL, closeCheckoutTab, createCheckout, getVariantGid, openCheckoutTab, sendToCheckout } from "@/lib/shopify";
import { BacWaterBuyNowDialog } from "@/components/bac-water-buy-now-dialog";
import { seo, SITE_URL } from "@/lib/seo";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { setBottomLayerHeight, stickyBarVisible, useOverlayOpen } from "@/lib/overlays";
import { toast } from "sonner";
import { ClipboardCheck, FlaskConical, Truck, ShieldCheck, Loader2 } from "lucide-react";
import { trackViewItem } from "@/lib/tracking";
import { startNiftiPayCheckout } from "@/lib/niftipay-client";

export const Route = createFileRoute("/products/$slug")({
  loader: ({ params }: { params: { slug: string } }) => {
    if (isRetiredProductSlug(params.slug)) throw redirect({ to: "/shop", statusCode: 301 });
    const product = getProduct(params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData, params }: { loaderData?: { product: NonNullable<ReturnType<typeof getProduct>> }; params: { slug: string } }) => {
    if (!loaderData) return { meta: [] };
    const { product } = loaderData;
    const base = seo({
      path: `/products/${params.slug}`,
      title: `${product.name} — Oxford Research Peptides`,
      description: getProductMetaDescription(params.slug) ?? product.description,
      ogType: "product",
      ogImage: new URL(product.img, SITE_URL).href,
    });
    const productUrl = `${SITE_URL}/products/${product.slug}`;
    // Shipping values come only from the published shipping policy and FAQ
    // (https://oxfordresearchpeptides.com/shipping-policy, /faqs). UK Express
    // (£5.99), international delivery (£15, excluding Russia and Belarus), and
    // free UK delivery on orders of £15 or more are stated there but omitted
    // here: Google's offer-level OfferShippingDetails requires deliveryTime
    // (not stated for Express or international) and has no official free-shipping
    // threshold field we can fill without inventing a structure.
    const shippingDetails = {
      "@type": "OfferShippingDetails",
      shippingLabel: "UK Standard (Royal Mail Tracked 24)",
      shippingDestination: { "@type": "DefinedRegion", addressCountry: "GB" },
      shippingRate: { "@type": "MonetaryAmount", value: "3.99", currency: "GBP" },
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        // FAQ: orders placed before 2pm on a working day are dispatched the same
        // day; otherwise the next working day. UK delivery is next working day.
        handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
        transitTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 1, unitCode: "DAY" },
        businessDays: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        },
      },
    };
    // FAQ (the refund policy page defers here): "Due to the nature of our
    // products we are unable to accept returns." No review/aggregateRating is
    // added because there are no verified reviews to mark up.
    const hasMerchantReturnPolicy = {
      "@type": "MerchantReturnPolicy",
      applicableCountry: "GB",
      returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
      merchantReturnLink: `${SITE_URL}/faqs`,
    };
    // One Product JSON-LD for every product, including frozen solicitor-review
    // pages (retatrutide / tirzepatide). Visible copy and the RT GLP title stay
    // as they are; only the JSON-LD in <head> is completed. Those two pages were
    // missing the image property that Google flagged on merchant listings.
    const productJsonLd = {
      "@context": "https://schema.org",
      "@type": "Product",
      "@id": `${productUrl}#product`,
      url: productUrl,
      name: product.name,
      description: product.description,
      sku: product.slug,
      image: [new URL(product.img, SITE_URL).href],
      brand: { "@type": "Brand", name: "Oxford Research Peptides" },
      category: "Research Peptide (In-Vitro Laboratory Use Only)",
      offers: product.variants.map((v: Variant) => ({
        "@type": "Offer",
        url: productUrl,
        priceCurrency: "GBP",
        price: v.price.toFixed(2),
        availability: "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
        name: v.label,
        sku: `${product.slug}-${v.id}`,
        seller: { "@type": "Organization", name: "Oxford Research Peptides", url: SITE_URL },
        shippingDetails,
        hasMerchantReturnPolicy,
      })),
    };
    return {
      ...base,
      scripts: [
        { type: "application/ld+json", children: JSON.stringify(productJsonLd) },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="min-h-screen bg-bone">
      <SiteHeader />
      <main id="main-content" className="container-x py-24 text-center">
        <h1 className="font-display text-4xl mb-4">Product not found</h1>
        <Link to="/shop" className="text-gold underline">Back to shop</Link>
      </main>
      <SiteFooter />
    </div>
  ),
  component: ProductPage,
});

function ProductPage() {
  const params = useParams<{ slug: string }>();
  const product = getProduct(params.slug);
  const { add, items, drawerOpen } = useCart();
  const [mainActionsEl, setMainActionsEl] = useState<HTMLDivElement | null>(null);
  const [stickyBarEl, setStickyBarEl] = useState<HTMLDivElement | null>(null);
  const [mainButtonVisible, setMainButtonVisible] = useState(true);
  const cookieBannerOpen = useOverlayOpen("cookieBanner");
  const ageGateOpen = useOverlayOpen("ageGate");
  const [qty, setQty] = useState(1);
  const [variantId, setVariantId] = useState(product?.variants[0].id ?? "");
  const [loading, setLoading] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [cardLoading, setCardLoading] = useState(false);
  const variant = product?.variants.find((v: Variant) => v.id === variantId) ?? product?.variants[0];
  const fmt = (n: number) => `£${n.toFixed(2)}`;

  useEffect(() => {
    if (isRetiredProductSlug(params.slug)) window.location.replace("/shop");
  }, [params.slug]);

  useEffect(() => {
    if (product && variant) trackViewItem(product, variant);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product, variant]);

  useEffect(() => {
    const el = mainActionsEl;
    if (!el) return;
    // Visible until the main buttons have scrolled up past the top of the screen.
    const check = () => setMainButtonVisible(el.getBoundingClientRect().bottom > 0);
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [mainActionsEl]);
  const showSticky = stickyBarVisible({ mainButtonVisible, drawerOpen, cookieBannerOpen, ageConfirmed: !ageGateOpen });

  // Publish the bar's height so the floating WhatsApp button sits above it.
  useEffect(() => {
    const el = stickyBarEl;
    if (!showSticky || !el) { setBottomLayerHeight(0); return; }
    const measure = () => setBottomLayerHeight(el.getBoundingClientRect().height);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      ro.disconnect();
      setBottomLayerHeight(0);
    };
  }, [showSticky, stickyBarEl]);

  if (isRetiredProductSlug(params.slug) || !product || !variant) {
    return (
      <div className="min-h-screen bg-bone">
        <SiteHeader />
        <main id="main-content" className="container-x py-24 text-center">
          <h1 className="font-display text-4xl mb-4">Product not found</h1>
          <Link to="/shop" className="text-gold underline">Back to shop</Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const bacInCart = items.some(i => i.slug === BAC_WATER_UPSELL.slug);
  const showBacOffer = product.slug !== BAC_WATER_UPSELL.slug && !bacInCart;

  /** Buy Now bypasses the cart, so offer the bac water upsell first. */
  const buyNow = () => {
    if (showBacOffer) { setOfferOpen(true); return; }
    void goToCheckout(null);
  };

  const goToCheckout = async (bacVariantId: string | null) => {
    const gid = getVariantGid(product.slug, variant.id);
    if (!gid) { toast.error("Unavailable for checkout"); return; }
    const tab = openCheckoutTab();
    setLoading(true);
    try {
      const lines = [{ merchandiseId: gid, quantity: qty }];
      let subtotal = variant.price * qty;
      const codes: string[] = [];
      if (bacVariantId) {
        const bacGid = getVariantGid(BAC_WATER_UPSELL.slug, bacVariantId);
        const bacProduct = getProduct(BAC_WATER_UPSELL.slug);
        const bacVariant = bacProduct?.variants.find((v: Variant) => v.id === bacVariantId);
        if (bacGid && bacVariant) {
          lines.push({ merchandiseId: bacGid, quantity: 1 });
          subtotal += bacVariant.price;
          codes.push(BAC_WATER_UPSELL.code);
        }
      }
      const url = await createCheckout(lines, subtotal, codes);
      setOfferOpen(false);
      sendToCheckout(tab, url);
    } catch (e) {
      closeCheckoutTab(tab);
      toast.error(e instanceof Error ? e.message : "Checkout failed");
    } finally {
      setLoading(false);
    }
  };

  /** NiftiPay card payment for just this product/variant/qty; the server
   *  applies the same discounts and shipping rules as the cart. */
  const payByCard = async () => {
    const gid = getVariantGid(product.slug, variant.id);
    if (!gid) { toast.error("Unavailable for checkout"); return; }
    setCardLoading(true);
    try {
      await startNiftiPayCheckout([{ merchandiseId: gid, quantity: qty }], []);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Card payment failed");
    } finally {
      setCardLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-bone text-navy-deep pb-20 md:pb-0">
      <SiteHeader />
      <Breadcrumbs items={[{ label: "Shop", to: "/shop" }, { label: product.name }]} />
      <main id="main-content">
        <section className="w-full py-6 sm:py-8">
          <div className="container-x min-w-0">
            <div className="grid min-w-0 grid-cols-1 gap-7 lg:grid-cols-2 lg:gap-12">
              <div className="flex aspect-[2/3] w-full min-w-0 items-center justify-center overflow-hidden border border-border bg-[#020818]">
                <img src={product.img} {...(/^\/products\/[^/]+\.webp$/.test(product.img) && !product.img.endsWith("-400.webp") ? { srcSet: `${product.img.replace(/\.webp$/, "-400.webp")} 400w, ${product.img.replace(/\.webp$/, "-800.webp")} 800w, ${product.img} 1080w`, sizes: "(min-width: 1024px) calc((min(80rem, 100vw) - 7rem) / 2), calc(100vw - 2rem)" } : {})} width={1080} height={1620} decoding="async" loading="eager" fetchPriority="high" alt={`${product.name} research peptide vial`} className="h-full w-full object-cover" />
              </div>
              <div className="w-full min-w-0 overflow-hidden">
                <div className="text-gold text-[11px] font-bold tracking-[0.3em] mb-3">RESEARCH PEPTIDE</div>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium mb-4 break-words">{product.name}</h1>
                <div className="flex items-center gap-3 mb-6 flex-wrap">
                  <span className="bg-gold/20 text-navy-deep text-xs font-bold px-3 py-1.5">{variant.label}</span>
                  <span className="text-sm text-muted-foreground">{product.purity}</span>
                </div>
                <div className="text-3xl sm:text-4xl font-display font-medium mb-2">{fmt(variant.price)}</div>
                <p className="text-base text-navy-deep/75 leading-relaxed mb-6">{product.description}</p>

                <DispatchCountdown />


                <div className="mb-6">
                  <label className="block text-[11px] font-bold tracking-widest mb-3">SIZE / VARIANT</label>
                  <div className="grid min-w-0 grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                    {product.variants.map((v: Variant) => {
                      const active = v.id === variantId;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setVariantId(v.id)}
                          className={`min-w-0 px-2 py-2.5 text-sm font-semibold border transition-colors sm:px-4 focus-visible:outline-2 focus-visible:outline-gold ${
                            active
                              ? "border-navy-deep bg-navy-deep text-bone"
                              : "border-border bg-white text-navy-deep hover:border-navy-deep"
                          }`}
                        >
                          {v.label}
                          <span className={`ml-2 text-xs font-normal ${active ? "text-bone/70" : "text-muted-foreground"}`}>
                            {fmt(v.price)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-[auto_auto] items-center justify-start gap-x-3 gap-y-2 mb-6 sm:flex sm:gap-4">
                  <label className="text-[11px] font-bold tracking-widest" htmlFor="qty">QTY</label>
                  <div className="flex items-center border border-border">
                    <button type="button" aria-label="Decrease quantity" onClick={() => setQty(q => Math.max(1, q - 1))} className="px-3 py-2 hover:bg-muted focus-visible:outline-2 focus-visible:outline-gold">−</button>
                    <span id="qty" className="px-4 py-2 min-w-[3rem] text-center" aria-live="polite">{qty}</span>
                    <button type="button" aria-label="Increase quantity" onClick={() => setQty(q => q + 1)} className="px-3 py-2 hover:bg-muted focus-visible:outline-2 focus-visible:outline-gold">+</button>
                  </div>
                  <span className="col-span-2 text-sm text-muted-foreground sm:col-span-1">Total: <span className="font-semibold text-navy-deep">{fmt(variant.price * qty)}</span></span>
                </div>

                <div ref={setMainActionsEl} className="grid grid-cols-2 gap-3 mb-8">
                  <button
                    type="button"
                    onClick={() => add(product.slug, variant.id, qty)}
                    className="border border-navy-deep text-navy-deep py-4 text-xs font-bold tracking-widest hover:bg-navy-deep hover:text-bone transition-colors focus-visible:outline-2 focus-visible:outline-gold"
                  >
                    ADD TO CART
                  </button>
                  <button
                    type="button"
                    onClick={buyNow}
                    disabled={loading}
                    className="bg-gold text-navy-deep py-4 text-xs font-bold tracking-widest hover:bg-gold-soft transition-colors disabled:opacity-60 flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-navy-deep"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : "BUY NOW"}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-6 border-t border-border">
                  {[
                    { icon: FlaskConical, l: "Third-Party Tested" },
                    { icon: ClipboardCheck, l: "COA Included" },
                    { icon: Truck, l: "Orders placed before 2pm (UK time) on a working day are dispatched the same day." },
                    { icon: ShieldCheck, l: "Research Use Only" },
                  ].map(f => (
                    <div key={f.l} className="flex items-center gap-2 text-xs">
                      <f.icon className="w-4 h-4 text-gold" aria-hidden="true" />{f.l}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
        <ProductLongCopy slug={product.slug} />
        <NearPage1Spec slug={product.slug} />
        <ProductTechnicalData p={product} variant={variant} />
        <BacWaterReconSection slug={product.slug} />
        <NearPage1Faq slug={product.slug} />
      </main>

      {showSticky && (
        <div ref={setStickyBarEl} className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bone/95 backdrop-blur md:hidden" role="region" aria-label="Quick add to cart">
          <div className="container-x flex items-center gap-3 py-3 pr-20">
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{product.name}</div>
              <div className="text-xs text-muted-foreground">{variant.label} · <span className="font-semibold text-navy-deep">{fmt(variant.price)}</span></div>
            </div>
            <button
              type="button"
              onClick={() => add(product.slug, variant.id, qty)}
              className="shrink-0 bg-navy-deep px-4 py-3 text-[11px] font-bold tracking-widest text-bone focus-visible:outline-2 focus-visible:outline-gold"
            >
              ADD TO CART
            </button>
          </div>
        </div>
      )}

      <BacWaterBuyNowDialog
        open={offerOpen}
        onOpenChange={setOfferOpen}
        onContinue={(bacVariantId) => void goToCheckout(bacVariantId)}
        loading={loading}
      />

      <SiteFooter />
    </div>
  );
}
