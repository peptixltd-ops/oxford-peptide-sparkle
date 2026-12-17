"use client";
import { createFileRoute, Link, notFound } from "@/shims/router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ResearchUseNotice } from "@/components/research-use-notice";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ProductCard } from "@/components/product-card";
import { seo, SITE_URL, ORG_ID, faqLd } from "@/lib/seo";
import {
  SHOP_CATEGORIES,
  getShopCategory,
  getCategoryProducts,
  shopCategoryPath,
  type ShopCategory,
} from "@/lib/shop-categories";

/** Related compound profiles (guide links live in CATEGORY_GUIDES). Frozen retatrutide/tirzepatide/semaglutide pages are omitted. */
const CATEGORY_RELATED: Record<string, { to: string; text: string }[]> = {
  "growth-hormone-research": [
    { to: "/compounds/ghrp-2", text: "GHRP-2 compound profile" },
    { to: "/compounds/igf-lr3", text: "IGF-1 LR3 compound profile" },
  ],
  "amylin-receptor-research": [
    { to: "/compounds/eloralintide", text: "Eloralintide compound profile" },
  ],
  "neuropeptide-research": [
    { to: "/compounds/vip", text: "VIP compound profile" },
    { to: "/compounds/gonadorelin", text: "Gonadorelin compound profile" },
  ],
  "thymosins-peptide-fragments": [
    { to: "/compounds/thymosin-alpha-1", text: "Thymosin alpha-1 compound profile" },
    { to: "/compounds/bpc-157", text: "BPC-157 compound profile" },
  ],
};

/** Related /research-hub/guides links for thin category pages. Growth hormone already exceeds ~350 words, so it is omitted. */
const CATEGORY_GUIDES: Record<string, { to: string; text: string }[]> = {
  "amylin-receptor-research": [
    { to: "/research-hub/guides/laboratory-storage-guide", text: "Laboratory storage guide" },
    { to: "/research-hub/guides/laboratory-reconstitution-guide", text: "Laboratory reconstitution guide" },
    { to: "/research-hub/guides/peptide-purity-testing-explained", text: "Peptide purity testing explained" },
  ],
  "melanocortin-receptor-research": [
    { to: "/research-hub/guides/laboratory-reconstitution-guide", text: "Laboratory reconstitution guide" },
    { to: "/research-hub/guides/laboratory-storage-guide", text: "Laboratory storage guide" },
    { to: "/research-hub/guides/handling-lyophilised-peptide-vials", text: "Handling lyophilised peptide vials" },
  ],
  "neuropeptide-research": [
    { to: "/research-hub/guides/what-is-selank", text: "What is Selank?" },
    { to: "/research-hub/guides/what-is-gonadorelin", text: "What is Gonadorelin?" },
    { to: "/research-hub/guides/laboratory-storage-guide", text: "Laboratory storage guide" },
  ],
  "copper-peptides-bioregulators": [
    { to: "/research-hub/guides/what-is-ghk-cu", text: "What is GHK-Cu?" },
    { to: "/research-hub/guides/laboratory-storage-guide", text: "Laboratory storage guide" },
    { to: "/research-hub/guides/handling-lyophilised-peptide-vials", text: "Handling lyophilised peptide vials" },
  ],
  "mitochondrial-research": [
    { to: "/research-hub/guides/what-is-mots-c", text: "What is MOTS-c?" },
    { to: "/research-hub/guides/what-is-ss-31", text: "What is SS-31?" },
    { to: "/research-hub/guides/laboratory-storage-guide", text: "Laboratory storage guide" },
  ],
  "thymosins-peptide-fragments": [
    { to: "/research-hub/guides/what-is-thymosin-alpha-1", text: "What is Thymosin alpha-1?" },
    { to: "/research-hub/guides/what-is-tb-500", text: "What is TB-500?" },
    { to: "/research-hub/guides/what-is-bpc-157", text: "What is BPC-157?" },
  ],
  "research-blends": [
    { to: "/research-hub/guides/what-is-ghk-cu", text: "What is GHK-Cu?" },
    { to: "/research-hub/guides/what-is-tb-500", text: "What is TB-500?" },
    { to: "/research-hub/guides/bpc-157-mechanism-of-action", text: "BPC-157 mechanism of action" },
  ],
  "reconstitution-diluents": [
    { to: "/research-hub/guides/laboratory-reconstitution-guide", text: "Laboratory reconstitution guide" },
    { to: "/research-hub/guides/bacteriostatic-water-vs-sterile-water-reconstitution", text: "Bacteriostatic water vs sterile water" },
    { to: "/research-hub/guides/acetic-acid-water-peptide-reconstitution", text: "Acetic acid water for reconstitution" },
  ],
};


type CategoryFaq = {
  question: string;
  answer: string;
  linkHref?: string;
  linkText?: string;
};

/** Fold-away FAQs. The original four stay as they are; five further thin categories are added. */
const CATEGORY_FAQS: Record<string, CategoryFaq[]> = {
  "neuropeptide-research": [
    {
      question: "What are neuropeptides?",
      answer:
        "Short chains of amino acids that act as signalling molecules in the nervous system, studied in laboratory models of receptor binding and cell signalling.",
    },
    {
      question: "Are these compounds for human use?",
      answer:
        "No. All compounds are supplied strictly for in-vitro laboratory research and are not for human or animal consumption.",
    },
    {
      question: "How is purity verified?",
      answer:
        "Each batch is HPLC-verified to ≥99% purity, with batch documentation available on request.",
    },
  ],
  "growth-hormone-research": [
    {
      question: "What does this category cover?",
      answer:
        "Peptides used to study growth hormone secretagogue receptors and growth-factor signalling pathways in laboratory models.",
    },
    {
      question: "Are these compounds for human use?",
      answer:
        "No. Supplied for laboratory research only, not for human or animal consumption.",
    },
    {
      question: "How should they be stored?",
      answer:
        "Keep sealed, refrigerated and away from light; see our storage guide for full laboratory handling details.",
      linkHref: "/research-hub/guides/laboratory-storage-guide",
      linkText: "storage guide",
    },
  ],
  "amylin-receptor-research": [
    {
      question: "What is amylin receptor research?",
      answer:
        "The study of how peptide analogues interact with amylin receptors in laboratory binding and signalling models.",
    },
    {
      question: "Are these compounds for human use?",
      answer:
        "No. Supplied for laboratory research only, not for human or animal consumption.",
    },
    {
      question: "How is purity verified?",
      answer:
        "Each batch is HPLC-verified to ≥99% purity, with batch documentation available on request.",
    },
  ],
  "melanocortin-receptor-research": [
    {
      question: "What are melanocortin receptors?",
      answer:
        "A family of five receptors (MC1R–MC5R) studied in laboratory models of receptor selectivity and signalling.",
    },
    {
      question: "Are these compounds for human use?",
      answer:
        "No. Supplied for laboratory research only, not for human or animal consumption.",
    },
    {
      question: "How should they be reconstituted?",
      answer:
        "See our reconstitution guide for step-by-step laboratory handling.",
      linkHref: "/research-hub/guides/laboratory-reconstitution-guide",
      linkText: "reconstitution guide",
    },
  ],
  "copper-peptides-bioregulators": [
    {
      question: "What does this category cover?",
      answer:
        "Copper(II) tripeptide complexes (GHK-Cu and AHK-Cu) and short peptide bioregulators (Pinealon, Cartalax, Ovagen and Testagen) used in laboratory metal-coordination and gene-expression assays.",
    },
    {
      question: "Are these compounds for human use?",
      answer:
        "No. Supplied for laboratory research only, not for human or animal consumption.",
    },
    {
      question: "How should they be stored?",
      answer:
        "Keep sealed, refrigerated and away from light; see our storage guide for full laboratory handling details.",
      linkHref: "/research-hub/guides/laboratory-storage-guide",
      linkText: "storage guide",
    },
  ],
  "mitochondrial-research": [
    {
      question: "What does this category cover?",
      answer:
        "Compounds used in laboratory studies of mitochondrial function and cellular redox chemistry, including MOTS-c, SS-31, NAD+, 5-Amino-1MQ and glutathione.",
    },
    {
      question: "Are these compounds for human use?",
      answer:
        "No. Supplied for laboratory research only, not for human or animal consumption.",
    },
    {
      question: "How should they be stored?",
      answer:
        "Keep sealed, refrigerated and away from light; see our storage guide for full laboratory handling details.",
      linkHref: "/research-hub/guides/laboratory-storage-guide",
      linkText: "storage guide",
    },
  ],
  "thymosins-peptide-fragments": [
    {
      question: "What does this category cover?",
      answer:
        "Defined fragments of endogenous proteins — thymosin alpha-1, TB-500, BPC-157, ARA-290, LL-37 and KPV — used in laboratory binding, membrane-interaction and cell-signalling assays.",
    },
    {
      question: "Are these compounds for human use?",
      answer:
        "No. Supplied for laboratory research only, not for human or animal consumption.",
    },
    {
      question: "How is purity verified?",
      answer:
        "Each batch is HPLC-verified to ≥99% purity, with batch documentation available on request.",
    },
  ],
  "research-blends": [
    {
      question: "What does this category cover?",
      answer:
        "Reference blends that combine two or more peptides in one lyophilised vial, including BPC-157 / TB-500, CJC-1295 / Ipamorelin, Tesamorelin / Ipamorelin, GLOW and KLOW, for multi-compound in-vitro comparisons.",
    },
    {
      question: "Are these compounds for human use?",
      answer:
        "No. Supplied for laboratory research only, not for human or animal consumption.",
    },
    {
      question: "How should they be stored?",
      answer:
        "Keep sealed, refrigerated and away from light; see our storage guide for full laboratory handling details.",
      linkHref: "/research-hub/guides/laboratory-storage-guide",
      linkText: "storage guide",
    },
  ],
  "reconstitution-diluents": [
    {
      question: "What does this category cover?",
      answer:
        "Laboratory diluents for reconstituting lyophilised peptides: bacteriostatic water with 0.9% benzyl alcohol, and 0.6% acetic acid water for peptides that dissolve poorly at neutral pH.",
    },
    {
      question: "Are these compounds for human use?",
      answer:
        "No. Supplied for laboratory research only, not for human or animal consumption.",
    },
    {
      question: "How should they be stored?",
      answer:
        "Keep sealed, refrigerated and away from light; see our storage guide for full laboratory handling details.",
      linkHref: "/research-hub/guides/laboratory-storage-guide",
      linkText: "storage guide",
    },
  ],
};

function categoryFaqAnswer(item: CategoryFaq) {
  if (item.linkHref && item.linkText && item.answer.includes(item.linkText)) {
    const i = item.answer.indexOf(item.linkText);
    return (
      <>
        {item.answer.slice(0, i)}
        <Link to={item.linkHref} className="underline underline-offset-2 hover:text-gold">
          {item.linkText}
        </Link>
        {item.answer.slice(i + item.linkText.length)}
      </>
    );
  }
  return item.answer;
}

function collectionLd(c: ShopCategory) {
  const path = shopCategoryPath(c.slug);
  const items = getCategoryProducts(c);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}${path}#collection`,
    url: `${SITE_URL}${path}`,
    name: c.name,
    description: c.metaDescription,
    inLanguage: "en-GB",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    publisher: { "@id": ORG_ID },
    mainEntity: {
      "@type": "ItemList",
      name: c.name,
      numberOfItems: items.length,
      itemListOrder: "https://schema.org/ItemListUnordered",
      itemListElement: items.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE_URL}/products/${p.slug}`,
        name: p.name,
      })),
    },
  };
}

export const Route = createFileRoute("/shop/$category")({
  loader: ({ params }: { params: { category?: string } }) => {
    const category = getShopCategory(String(params.category ?? ""));
    if (!category) throw notFound();
    return { category };
  },
  head: ({ params }: { params: { category?: string } }) => {
    const c = getShopCategory(String(params.category ?? ""));
    if (!c) return undefined;
    const base = seo({
      path: shopCategoryPath(c.slug),
      title: c.seoTitle,
      description: c.metaDescription,
      jsonLd: [collectionLd(c)],
    });
    const faqs = CATEGORY_FAQS[c.slug];
    if (!faqs) return base;
    // Emit FAQPage beside the seo() result so the allow-list in seo() cannot drop it.
    // Title and meta description are unchanged: they still come from seo() with c.seoTitle / c.metaDescription.
    return {
      ...base,
      scripts: [
        ...(base.scripts ?? []),
        { type: "application/ld+json", children: JSON.stringify(faqLd(faqs)) },
      ],
    };
  },
  component: ShopCategoryPage,
});

function ShopCategoryPage() {
  const { category: c } = Route.useLoaderData() as { category: ShopCategory };
  const items = getCategoryProducts(c);
  const related = CATEGORY_RELATED[c.slug] ?? [];
  const guides = CATEGORY_GUIDES[c.slug] ?? [];
  const faqs = CATEGORY_FAQS[c.slug] ?? [];
  return (
    <div className="min-h-screen bg-bone text-navy-deep">
      <SiteHeader />
      <Breadcrumbs items={[{ label: "Shop", to: "/shop" }, { label: c.name }]} />
      <main id="main-content">
        <section className="bg-navy-deep text-bone py-14">
          <div className="container-x">
            <div className="text-gold text-[11px] font-bold tracking-[0.3em] mb-3">SHOP BY RESEARCH AREA</div>
            <h1 className="font-display text-4xl md:text-5xl font-medium">{c.name}</h1>
            <p className="text-bone/70 mt-4 max-w-3xl leading-relaxed">{c.intro}</p>
            <div className="text-bone/50 text-xs mt-4">{items.length} {items.length === 1 ? "product" : "products"}</div>
          </div>
        </section>
        <nav aria-label="Research areas" className="border-b border-border bg-white">
          <div className="container-x py-4 flex flex-wrap gap-2">
            <Link
              to="/shop"
              className="border border-border px-3 py-1.5 text-[10px] font-bold tracking-widest hover:border-gold hover:text-gold transition-colors"
            >
              ALL PEPTIDES
            </Link>
            {SHOP_CATEGORIES.map((x) => (
              <Link
                key={x.slug}
                to={shopCategoryPath(x.slug)}
                aria-current={x.slug === c.slug ? "page" : undefined}
                className={
                  x.slug === c.slug
                    ? "border border-navy-deep bg-navy-deep text-bone px-3 py-1.5 text-[10px] font-bold tracking-widest"
                    : "border border-border px-3 py-1.5 text-[10px] font-bold tracking-widest hover:border-gold hover:text-gold transition-colors"
                }
              >
                {x.short.toUpperCase()}
              </Link>
            ))}
          </div>
        </nav>
        <section className="py-14">
          <h2 className="sr-only">{c.name} products</h2>
          <div className="container-x grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {items.map((p) => <ProductCard key={p.slug} p={p} />)}
          </div>
          <p className="container-x text-sm text-muted-foreground mt-10 leading-relaxed max-w-3xl">
            These products are part of the{" "}
            <Link to="/" className="underline underline-offset-2 hover:text-gold">research peptides UK</Link>
            {" "}catalogue, supplied for in-vitro laboratory research only.
          </p>
          {guides.length > 0 && (
            <p className="container-x text-sm text-navy-deep/80 mt-6 leading-relaxed max-w-3xl">
              <span className="font-semibold text-navy-deep">Related guides: </span>
              {guides.map((l, i) => (
                <span key={l.to}>
                  {i > 0 && <span aria-hidden="true"> · </span>}
                  <Link to={l.to} className="underline underline-offset-2 hover:text-gold">
                    {l.text}
                  </Link>
                </span>
              ))}
            </p>
          )}
        </section>
        {related.length > 0 && (
          <section className="border-t border-border bg-white py-10" aria-label="Related research">
            <div className="container-x">
              <h2 className="font-display text-2xl font-medium mb-4">Related research</h2>
              <ul className="list-disc pl-5 text-sm leading-relaxed text-navy-deep/80 space-y-2">
                {related.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="underline underline-offset-2 hover:text-gold">
                      {l.text}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        {faqs.length > 0 && (
          <section className="border-t border-border bg-white py-10" aria-labelledby="category-faq">
            <div className="container-x max-w-3xl">
              <div className="text-gold text-xs font-bold tracking-[0.25em] mb-3">FAQS</div>
              <h2 id="category-faq" className="font-display text-2xl font-medium mb-6">Common questions</h2>
              <div>
                {faqs.map((item) => (
                  <details key={item.question} className="group border-b border-border py-4 first:border-t">
                    <summary className="cursor-pointer font-display text-lg font-semibold leading-snug flex items-start justify-between gap-4 list-none [&::-webkit-details-marker]:hidden">
                      <span>{item.question}</span>
                      <span className="shrink-0 text-gold text-xl leading-none transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                    </summary>
                    <div className="text-sm text-muted-foreground mt-2 leading-relaxed pr-8">
                      {categoryFaqAnswer(item)}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <ResearchUseNotice />
      <SiteFooter />
    </div>
  );
}
