"use client";
import { createFileRoute, Link } from "@/shims/router";
import { Award, ClipboardCheck, FlaskConical, Truck, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ResearchUseNotice } from "@/components/research-use-notice";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ProductCard } from "@/components/product-card";
import { products } from "@/lib/products";
import { seo, SITE_URL, ORG_ID, faqLd } from "@/lib/seo";
import { SHOP_CATEGORIES, getCategoryProducts, shopCategoryPath } from "@/lib/shop-categories";
import { FREE_UK_DELIVERY_SHORT } from "@/lib/shipping-policy-copy";

// rpuk-landing: title and meta approved by the owner.
const PATH = "/research-peptides-uk";
const SEO_TITLE = "Research Peptides UK Supplier | Oxford Research Peptides"; // seo-title-line
const SEO_DESCRIPTION = "UK supplier of research peptides: Purity ≥99% (HPLC Verified), UK Manufactured, batch documentation. For in-vitro laboratory research use only."; // seo-description-line

const FEATURED_SLUGS = ["bpc-157", "tb-500", "ghk-cu", "mots-c"] as const;

type Faq = { question: string; answer: string; linkHref?: string; linkText?: string };

const FAQS: Faq[] = [
  {
    question: "Are these research peptides for human use?",
    answer:
      "No. Every product is supplied strictly for in-vitro laboratory research use only. They are not medicines and are not for human or animal consumption.",
  },
  {
    question: "How is purity verified?",
    answer:
      "Each batch is HPLC-verified to ≥99% purity, and a batch-matched certificate of analysis comes with every dispatch. Our guide explains how HPLC purity analysis works.",
    linkHref: "/research-hub/guides/what-is-hplc-purity-analysis",
    linkText: "HPLC purity analysis",
  },
  {
    question: "How quickly do orders dispatch?",
    answer:
      "Orders placed before 2pm (UK time) on a working day are dispatched the same day. Working days are Monday to Friday, excluding UK bank holidays; otherwise dispatch is on the next working day. UK orders go by Royal Mail Tracked 24 with next working day delivery.",
    linkHref: "/shipping-policy",
    linkText: "shipping policy",
  },
  {
    question: "How should vials be stored on arrival?",
    answer:
      "Keep the sealed vial at −20 °C, desiccated and away from light, and bring it to room temperature before opening. See our laboratory storage guide for full handling details.",
    linkHref: "/research-hub/guides/laboratory-storage-guide",
    linkText: "laboratory storage guide",
  },
];

const WHY = [
  {
    icon: FlaskConical,
    title: "Purity ≥99% (HPLC Verified)",
    text: "Purity is measured by HPLC and reported for each batch.",
  },
  {
    icon: Award,
    title: "UK Manufactured",
    text: "Made in the United Kingdom, supplied as lyophilised reference material.",
  },
  {
    icon: ClipboardCheck,
    title: "Batch documentation",
    text: "A batch-matched certificate of analysis comes with every dispatch.",
  },
  {
    icon: Truck,
    title: "UK dispatch by Royal Mail Tracked 24",
    text: "Next working day delivery (Tracked 24), in discreet packaging.",
  },
] as const;

const STEPS = [
  {
    n: "1",
    title: "Choose",
    text: "Browse by research area and review each product page.",
  },
  {
    n: "2",
    title: "Order",
    text: "Orders placed before 2pm (UK time) on a working day are dispatched the same day.",
  },
  {
    n: "3",
    title: "Receive",
    text: "Your tracking number is emailed once the parcel is collected.",
  },
] as const;

const GUIDES = [
  { to: "/research-hub/guides/laboratory-storage-guide", text: "Laboratory storage guide" },
  { to: "/research-hub/guides/laboratory-reconstitution-guide", text: "Laboratory reconstitution guide" },
  { to: "/research-hub/guides/what-is-hplc-purity-analysis", text: "HPLC purity analysis explained" },
] as const;

export const Route = createFileRoute(PATH)({
  head: () => {
    const base = seo({
      path: PATH,
      title: SEO_TITLE,
      description: SEO_DESCRIPTION,
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${SITE_URL}${PATH}#webpage`,
          url: `${SITE_URL}${PATH}`,
          name: SEO_TITLE,
          description: SEO_DESCRIPTION,
          inLanguage: "en-GB",
          isPartOf: { "@id": `${SITE_URL}/#website` },
          publisher: { "@id": ORG_ID },
        },
      ],
    });
    // FAQPage is emitted beside the seo() result so seo()'s allow-list cannot drop it.
    // The four questions and answers are visible on the page (fold-away details elements).
    return {
      ...base,
      scripts: [
        ...(base.scripts ?? []),
        { type: "application/ld+json", children: JSON.stringify(faqLd(FAQS)) },
      ],
    };
  },
  component: ResearchPeptidesUkPage,
});

const linkCls = "underline underline-offset-2 hover:text-gold";

function faqAnswer(item: Faq) {
  if (!item.linkHref || !item.linkText || !item.answer.includes(item.linkText)) return item.answer;
  const i = item.answer.indexOf(item.linkText);
  return (
    <>
      {item.answer.slice(0, i)}
      <Link to={item.linkHref} className={linkCls}>{item.linkText}</Link>
      {item.answer.slice(i + item.linkText.length)}
    </>
  );
}

function ResearchPeptidesUkPage() {
  const featured = FEATURED_SLUGS.map((s) => products.find((p) => p.slug === s)).filter((p): p is NonNullable<typeof p> => Boolean(p));
  return (
    <div className="min-h-screen bg-bone text-navy-deep">
      <SiteHeader />
      <Breadcrumbs items={[{ label: "Research Peptides UK Supplier" }]} />
      <main id="main-content">
        <section className="bg-navy-deep text-bone py-14">
          <div className="container-x">
            <div className="text-gold text-[11px] font-bold tracking-[0.3em] mb-3">UK LABORATORY PEPTIDE SUPPLIER</div>
            <h1 className="font-display text-4xl md:text-5xl font-medium">
              Research Peptides UK <span className="text-gold italic">Supplier</span>
            </h1>
            <p className="text-bone/70 mt-4 max-w-2xl leading-relaxed">
              Oxford Research Peptides supplies research peptides and laboratory diluents to UK laboratories, strictly for in-vitro research use only.
              Browse by research area, check the batch documentation, and order for next working day UK delivery.
            </p>
            <div className="flex flex-wrap gap-3 mt-7">
              <Link to="/shop" className="px-6 py-3 bg-gold text-navy-deep text-xs font-bold tracking-widest hover:bg-gold-soft transition-colors inline-flex items-center gap-2">
                SHOP ALL RESEARCH PEPTIDES <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="why-us" className="py-12">
          <div className="container-x">
            <h2 id="why-us" className="font-display text-2xl md:text-3xl font-medium mb-6">Why UK researchers choose us</h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {WHY.map((w) => (
                <li key={w.title} className="bg-white border border-border p-5">
                  <w.icon className="w-7 h-7 text-gold mb-3" strokeWidth={1.5} aria-hidden="true" />
                  <h3 className="font-display text-base font-semibold leading-tight">{w.title}</h3>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{w.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="areas" className="bg-white border-y border-border py-12">
          <div className="container-x">
            <div className="text-gold text-[11px] font-bold tracking-[0.3em] mb-3">RESEARCH AREAS</div>
            <h2 id="areas" className="font-display text-2xl md:text-3xl font-medium">Research peptides by area</h2>
            <p className="text-sm text-muted-foreground mt-2 mb-6 max-w-2xl">Grouped by receptor target and compound class. All are for in-vitro laboratory research use only.</p>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SHOP_CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link to={shopCategoryPath(c.slug)} className="group h-full bg-bone border border-border p-5 flex flex-col hover:border-gold transition-colors">
                    <h3 className="font-display text-lg font-semibold leading-tight group-hover:text-gold transition-colors">{c.name}</h3>
                    <p className="text-xs text-muted-foreground mt-2 flex-1">{c.blurb}</p>
                    <span className="text-[10px] font-bold tracking-widest mt-4">{getCategoryProducts(c).length} PRODUCTS &rarr;</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="featured" className="py-12">
          <div className="container-x mb-6">
            <h2 id="featured" className="font-display text-2xl md:text-3xl font-medium">Featured research compounds</h2>
          </div>
          <div className="container-x grid grid-cols-2 lg:grid-cols-4 gap-5">
            {featured.map((p) => <ProductCard key={p.slug} p={p} />)}
          </div>
          <p className="container-x text-sm text-muted-foreground mt-6">
            <Link to="/shop" className={linkCls}>See every research peptide in the shop</Link>
          </p>
        </section>

        <section aria-labelledby="ordering" className="bg-white border-y border-border py-12">
          <div className="container-x">
            <h2 id="ordering" className="font-display text-2xl md:text-3xl font-medium mb-6">How ordering and dispatch work</h2>
            <ol className="grid sm:grid-cols-3 gap-4">
              {STEPS.map((s) => (
                <li key={s.n} className="bg-bone border border-border p-5">
                  <div className="text-gold text-[11px] font-bold tracking-[0.3em] mb-2">STEP {s.n}</div>
                  <h3 className="font-display text-lg font-semibold">{s.title}</h3>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{s.text}</p>
                </li>
              ))}
            </ol>
            <p className="text-sm text-muted-foreground mt-6 leading-relaxed">
              UK orders go by Royal Mail Tracked 24. {FREE_UK_DELIVERY_SHORT}. Full details are in the{" "}
              <Link to="/shipping-policy" className={linkCls}>shipping policy</Link> and the{" "}
              <Link to="/faqs" className={linkCls}>FAQs</Link>.
            </p>
          </div>
        </section>

        <section aria-labelledby="rpuk-faq" className="py-12">
          <div className="container-x max-w-3xl">
            <div className="text-gold text-xs font-bold tracking-[0.25em] mb-3">FAQS</div>
            <h2 id="rpuk-faq" className="font-display text-2xl md:text-3xl font-medium mb-6">Common questions</h2>
            <div>
              {FAQS.map((item) => (
                <details key={item.question} className="group border-b border-border py-4 first:border-t">
                  <summary className="cursor-pointer font-display text-lg font-semibold leading-snug flex items-start justify-between gap-4 list-none [&::-webkit-details-marker]:hidden">
                    <span>{item.question}</span>
                    <span className="shrink-0 text-gold text-xl leading-none transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <div className="text-sm text-muted-foreground mt-2 leading-relaxed pr-8">{faqAnswer(item)}</div>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="guides" className="bg-white border-t border-border py-12">
          <div className="container-x">
            <h2 id="guides" className="font-display text-2xl md:text-3xl font-medium mb-4">Laboratory guides</h2>
            <ul className="list-disc pl-5 text-sm leading-relaxed text-navy-deep/80 space-y-2">
              {GUIDES.map((g) => (
                <li key={g.to}><Link to={g.to} className={linkCls}>{g.text}</Link></li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground mt-6 leading-relaxed max-w-3xl">
              Want to know how to read a supplier&rsquo;s documents? Read{" "}
              <Link to="/research-hub/guides/research-peptides-uk" className={linkCls}>how to evaluate documentation from a UK research peptide supplier</Link>.
              All products are for in-vitro laboratory research use only.
            </p>
          </div>
        </section>
      </main>
      <ResearchUseNotice />
      <SiteFooter />
    </div>
  );
}
