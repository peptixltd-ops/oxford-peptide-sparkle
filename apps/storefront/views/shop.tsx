"use client";
import { createFileRoute } from "@/shims/router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ResearchUseNotice } from "@/components/research-use-notice";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ProductCard } from "@/components/product-card";
import { products } from "@/lib/products";
import { seo } from "@/lib/seo";
import { Link as ShimLink } from "@/shims/router";
import { SHOP_CATEGORIES, getCategoryProducts, shopCategoryPath } from "@/lib/shop-categories";

export const Route = createFileRoute("/shop")({
  head: () =>
    seo({
      path: "/shop",
      title: "Shop Research Peptides — Oxford Research Peptides",
      description:
        "Browse our full catalogue of UK manufactured research peptides. >99% purity, independently third-party tested. Strictly for in-vitro laboratory research.",
    }),
  component: ShopPage,
});

function ShopPage() {
  return (
    <div className="min-h-screen bg-bone text-navy-deep">
      <SiteHeader />
      <Breadcrumbs items={[{ label: "Shop" }]} />
      <main id="main-content">
        <section className="bg-navy-deep text-bone py-14">
          <div className="container-x">
            <div className="text-gold text-[11px] font-bold tracking-[0.3em] mb-3">SHOP PEPTIDES</div>
            <h1 className="font-display text-5xl font-medium">All Research Peptides</h1>
            <p className="text-bone/70 mt-3 max-w-xl">Reference-grade lyophilised peptides for in-vitro laboratory research. Every batch independently verified. See also our <ShimLink to="/" className="underline underline-offset-2 hover:text-gold">laboratory research peptides overview</ShimLink> or <ShimLink to="/research-peptides-uk" className="underline underline-offset-2 hover:text-gold">UK research peptide supplier</ShimLink> page.</p>
          </div>
        </section>
        <section className="py-14">
          <div className="container-x mb-6"><h2 className="font-display text-2xl font-medium">All research peptides</h2></div>
          <div className="container-x grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {products.map((p, i) => <ProductCard key={p.slug} p={p} eager={i < 4} imagePriority={i === 0} />)}
          </div>
        </section>
        <section aria-labelledby="shop-by-area" className="bg-white border-b border-border py-12">
          <div className="container-x">
            <div className="text-gold text-[11px] font-bold tracking-[0.3em] mb-3">SHOP BY RESEARCH AREA</div>
            <h2 id="shop-by-area" className="font-display text-3xl font-medium">Research peptides by receptor family and compound class</h2>
            <p className="text-sm text-muted-foreground mt-2 mb-8 max-w-2xl">Browse research peptides and laboratory diluents for UK laboratories, grouped by receptor target and compound class. For in-vitro laboratory research use only. Back to the <ShimLink to="/" className="underline underline-offset-2 hover:text-gold">research peptides UK</ShimLink> home page.</p>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SHOP_CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <ShimLink to={shopCategoryPath(c.slug)} className="group h-full bg-bone border border-border p-5 flex flex-col hover:border-gold transition-colors">
                    <h3 className="font-display text-lg font-semibold leading-tight group-hover:text-gold transition-colors">{c.name}</h3>
                    <p className="text-xs text-muted-foreground mt-2 flex-1">{c.blurb}</p>
                    <span className="text-[10px] font-bold tracking-widest mt-4">{getCategoryProducts(c).length} PRODUCTS &rarr;</span>
                  </ShimLink>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <ResearchUseNotice />
      <SiteFooter />
    </div>
  );
}
