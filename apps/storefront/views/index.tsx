"use client";
import { createFileRoute, Link } from "@/shims/router";
import {
  ShieldCheck, ClipboardCheck,
  ArrowRight, Star,
  Droplet, Package, Award,
  Truck, FlaskConical,
} from "lucide-react";

const hero640 = "/brand/hero-trio-640-v2.webp";
const hero960 = "/brand/hero-trio-960-v2.webp";
const hero1264 = "/brand/hero-trio-1264-v2.webp";

const HERO_SRCSET = `${hero640} 640w, ${hero960} 960w, ${hero1264} 1264w`;
const HERO_SIZES = "(min-width: 1024px) 60vw, 110vw";
const labStandards = "/brand/lab-standards.jpg";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ResearchUseNotice } from "@/components/research-use-notice";
import { ProductCard } from "@/components/product-card";
import { TrustBar } from "@/components/trust-bar";
import { SectionHeader } from "@/components/section-header";
import { CoaCard } from "@/components/coa-card";

import { products } from "@/lib/products";
import { seo, organizationLd, websiteLd, faqLd } from "@/lib/seo";
import { SHOP_CATEGORIES, shopCategoryPath, getCategoryProducts } from "@/lib/shop-categories";


const HOME_FAQS = [
  {
    question: "What are research peptides used for?",
    answer:
      "Oxford Research Peptides supplies research peptides for in-vitro laboratory research only. They are not medicines, are not for human or veterinary use, and are not intended for any clinical or diagnostic purpose.",
  },
  {
    question: "Are your research peptides made in the UK?",
    answer:
      "Yes. They are manufactured in the United Kingdom. Product pages carry the UK Manufactured mark.",
  },
  {
    question: "How is quality documented?",
    answer:
      "Each batch is released with a traceable certificate of analysis. Purity ≥99% (HPLC Verified). Our certificates of analysis page explains how to match a vial to its report.",
  },
  {
    question: "How are UK orders delivered?",
    answer:
      "UK orders are sent by Royal Mail Tracked 24, with next working day delivery and discreet packaging.",
  },
  {
    question: "Where can I read more about research peptides in the UK?",
    answer:
      "Start with our Research Peptides UK guide, or browse the Research Hub and compound profiles.",
  },
  {
    question: "What is a research peptide?",
    answer:
      "A synthetic peptide supplied as a reference material for in-vitro laboratory work, not as a medicine. Our Research Peptides UK guide covers the basics.",
  },
  {
    question: "How should research peptides be stored?",
    answer:
      "Keep the sealed vial at −20 °C, desiccated and away from light, and bring it to room temperature before opening. Use labelled single-use aliquots to avoid repeated freeze–thaw cycles.",
  },
  {
    question: "How do I match a vial to its certificate of analysis?",
    answer:
      "Compare the batch number on the vial label with the batch number on the certificate that ships with your order. They must match.",
  },
  {
    question: "Is Oxford Peptides the same as Oxford Research Peptides?",
    answer:
      "Yes. Oxford Peptides is the short name many researchers use for Oxford Research Peptides, the UK supplier of research peptides at oxfordresearchpeptides.com. Read more about us on our About page.",
  },
  {
    question: "Which research areas do you cover?",
    answer:
      "Growth hormone and growth factor, amylin receptor, melanocortin receptor, copper peptides and bioregulators, neuropeptide, mitochondrial and redox, thymosins and peptide fragments, research blends and reconstitution diluents. See the full catalogue.",
  },
] as const;

export const Route = createFileRoute("/")({
  head: () => {
    const base = seo({
      path: "/",
      title: "Research Peptides UK | Oxford Research Peptides",
      description:
        "Research Peptides UK, made in the United Kingdom for in-vitro laboratory use only. Batch-traceable COAs and ≥99% HPLC-verified purity.",
      ogType: "website",
    });
    return {
      meta: base.meta,
      scripts: [
        {
          ...organizationLd(),
          areaServed: { "@type": "Country", name: "United Kingdom" },
          contactPoint: { "@type": "ContactPoint", contactType: "customer service", email: "info@oxfordresearchpeptides.com", areaServed: "GB", availableLanguage: "en-GB" },
        },
        websiteLd(),
        {
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": "https://oxfordresearchpeptides.com/#webpage",
          url: "https://oxfordresearchpeptides.com/",
          name: "Research Peptides UK | Oxford Research Peptides",
          inLanguage: "en-GB",
          isPartOf: { "@id": "https://oxfordresearchpeptides.com/#website" },
          about: { "@id": "https://oxfordresearchpeptides.com/#organization" },
          mainEntity: {
            "@type": "ItemList",
            name: "Research peptides UK by research area",
            itemListElement: SHOP_CATEGORIES.map((c, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: c.name,
              url: `https://oxfordresearchpeptides.com${shopCategoryPath(c.slug)}`,
            })),
          },
        },
        faqLd(HOME_FAQS),
      ].map((obj) => ({ type: "application/ld+json", children: JSON.stringify(obj) })),
      links: [
        ...base.links,
        // Preload the LCP hero asset so it starts fetching in parallel with the HTML.
        { rel: "preload", as: "image", href: hero960, imageSrcSet: HERO_SRCSET, imageSizes: HERO_SIZES, fetchPriority: "high", type: "image/webp" },
      ],
    };
  },
  component: Home,
});




const reviews = [
  { text: "Consistently high purity with full COA provided. Fast delivery and discreet packaging. Highly recommended for in-vitro work.", who: "Verified Buyer" },
  { text: "Purity is consistently above 99%. Oxford Research Peptides has become our standard supplier for reference material.", who: "Laboratory Researcher" },
  { text: "Outstanding documentation and transparency. The best peptide supplier we've sourced from in the UK.", who: "Verified Buyer" },
  { text: "Lot numbers match the certificates every time and the lyophilised cake is always intact on arrival. Reconstitutes cleanly.", who: "Research Technician" },
  { text: "Ordered late Friday, delivered Monday morning in secure, discreet packaging. Exactly what our lab needs from a UK supplier.", who: "Verified Buyer" },
];



function faqAnswer(item: (typeof HOME_FAQS)[number]) {
  const guide = (
    <Link to="/research-hub/guides/research-peptides-uk" className="underline underline-offset-2 hover:text-gold">
      Research Peptides UK guide
    </Link>
  );
  if (item.question === "What is a research peptide?") {
    return (
      <>
        A synthetic peptide supplied as a reference material for in-vitro laboratory work, not as a medicine. Our {guide} covers the basics.
      </>
    );
  }
  if (item.question === "Is Oxford Peptides the same as Oxford Research Peptides?") {
    return (
      <>
        Yes. Oxford Peptides is the short name many researchers use for Oxford Research Peptides, the UK supplier of research peptides at oxfordresearchpeptides.com. Read more about us on our{" "}
        <Link to="/about" className="underline underline-offset-2 hover:text-gold">About page</Link>.
      </>
    );
  }
  if (item.question === "Which research areas do you cover?") {
    return (
      <>
        Growth hormone and growth factor, amylin receptor, melanocortin receptor, copper peptides and bioregulators, neuropeptide, mitochondrial and redox, thymosins and peptide fragments, research blends and reconstitution diluents. See the{" "}
        <Link to="/shop" className="underline underline-offset-2 hover:text-gold">full catalogue</Link>.
      </>
    );
  }
  return item.answer;
}

function Home() {
  return (
    <div className="min-h-screen bg-bone text-navy-deep">
      <SiteHeader />
      <TrustBar />

      <main id="main-content">
        {/* Hero */}
        <section className="relative text-bone overflow-hidden bg-navy-deep">
          {/* Decorative background: DNA helix + molecule glyphs */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.18]" aria-hidden="true">
            <svg viewBox="0 0 1600 900" className="absolute right-0 top-0 h-full w-full" preserveAspectRatio="xMaxYMid slice">
              <defs>
                <linearGradient id="dnaG" x1="0" x2="1">
                  <stop offset="0" stopColor="#7BB8E8" stopOpacity="0.9"/>
                  <stop offset="1" stopColor="#7BB8E8" stopOpacity="0.2"/>
                </linearGradient>
              </defs>
              <g stroke="url(#dnaG)" strokeWidth="1.5" fill="none">
                {Array.from({length: 28}).map((_,i) => {
                  const y = 40 + i*30;
                  const x1 = 720 + Math.sin(i*0.5)*70;
                  const x2 = 720 - Math.sin(i*0.5)*70;
                  return <g key={i}><line x1={x1} y1={y} x2={x2} y2={y}/></g>;
                })}
                <path d={`M 720 40 ${Array.from({length: 60}).map((_,i) => `L ${720 + Math.sin(i*0.25)*70} ${40+i*15}`).join(' ')}`}/>
                <path d={`M 720 40 ${Array.from({length: 60}).map((_,i) => `L ${720 - Math.sin(i*0.25)*70} ${40+i*15}`).join(' ')}`}/>
              </g>
              <g stroke="#7BB8E8" strokeWidth="1.2" fill="none" opacity="0.7">
                <polygon points="1150,180 1220,140 1290,180 1290,260 1220,300 1150,260"/>
                <line x1="1290" y1="180" x2="1360" y2="140"/>
                <line x1="1150" y1="180" x2="1080" y2="140"/>
                <line x1="1220" y1="300" x2="1220" y2="370"/>
                <circle cx="1360" cy="140" r="10"/>
                <circle cx="1080" cy="140" r="10"/>
                <circle cx="1220" cy="370" r="10"/>
                <text x="1355" y="145" fill="#7BB8E8" fontSize="18" opacity="0.6">O</text>
                <text x="1075" y="145" fill="#7BB8E8" fontSize="18" opacity="0.6">N</text>
              </g>
            </svg>
          </div>

          <div className="container-x relative grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 py-14 md:py-20 items-center">
            <div className="relative z-20 max-w-xl">
              <div className="text-gold text-[10px] md:text-xs font-bold tracking-[0.3em] md:tracking-[0.35em] mb-4 md:mb-5">
                UK MANUFACTURED <span className="opacity-50 mx-1" aria-hidden="true">|</span> INDEPENDENTLY TESTED <span className="opacity-50 mx-1" aria-hidden="true">|</span> RESEARCH-READY
              </div>
              <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-medium leading-[1.05] mb-5 md:mb-6">
                Research Peptides{" "}
                <br/>
                <span className="text-gold italic">UK<span className="not-italic">.</span></span>
              </h1>
              <p className="text-bone/75 text-sm md:text-base max-w-xl mb-8 leading-relaxed">
                Research peptides manufactured in the United Kingdom for in-vitro laboratory research only. Purity ≥99% (HPLC Verified), with a certificate of analysis for every batch.
              </p>

              <div className="flex flex-wrap gap-3 mb-6 md:mb-8">
                <Link to="/shop" className="px-5 md:px-7 py-3 md:py-3.5 bg-gold text-navy-deep text-[10px] md:text-xs font-bold tracking-widest hover:bg-gold-soft transition-colors inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-navy-deep">
                  SHOP PEPTIDES <ArrowRight className="w-3.5 h-3.5" aria-hidden="true"/>
                </Link>
                <Link to="/research-hub/guides/research-peptides-uk" className="px-5 md:px-7 py-3 md:py-3.5 border border-bone/40 text-bone text-[10px] md:text-xs font-bold tracking-widest hover:border-gold hover:text-gold transition-colors inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-gold">
                  RESEARCH PEPTIDES UK GUIDE
                </Link>
              </div>


              <div className="hidden sm:flex items-center gap-3 text-sm">
                <span className="font-semibold">Excellent</span>
                <div className="flex gap-0.5" aria-hidden="true">
                  {[1,2,3,4,5].map(i => <Star key={i} className="w-4 h-4 fill-emerald-400 text-emerald-400" />)}
                </div>
                <span className="text-bone/70">Trusted by researchers nationwide</span>
              </div>
            </div>

            <div className="relative flex items-center justify-end overflow-visible">
              <img
                src={hero960}
                srcSet={HERO_SRCSET}
                sizes={HERO_SIZES}
                width={1264}
                height={848}
                alt="Research peptides UK: HPLC-verified Retatrutide and BPC-157 research vials from Oxford Research Peptides"
                fetchPriority="high"
                decoding="async"
                className="w-[110%] md:w-[125%] lg:w-[115%] max-w-none h-auto object-contain drop-shadow-[0_30px_60px_rgba(0,0,0,0.55)] brightness-110 translate-x-4 md:translate-x-8"
              />
            </div>
          </div>

          {/* Purchase-focused trust strip */}
          <div className="relative border-t border-white/10 bg-navy-deep/60">
            <div className="container-x grid grid-cols-2 md:grid-cols-4 gap-6 py-5">
              {[
                { icon: Award, l: "≥99% Purity — Independently Verified" },
                { icon: Truck, l: "Next working day delivery (Tracked 24) · Discreet" },
                { icon: FlaskConical, l: "Research-Grade Lyophilised Vials" },
                { icon: ShieldCheck, l: "Batch-Traceable COAs" },
              ].map(f => (
                <div key={f.l} className="flex items-center gap-3 text-bone/90">
                  <f.icon className="w-6 h-6 text-bone/80 shrink-0" strokeWidth={1.3} aria-hidden="true"/>
                  <div className="text-xs md:text-sm font-medium leading-tight">{f.l}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Compounds */}
        <section className="bg-muted/30 py-14">
          <div className="container-x">
            <SectionHeader
              eyebrow="FEATURED COMPOUNDS"
              ctaLabel="VIEW ALL PRODUCTS"
              ctaTo="/shop"
            />
            <p className="text-sm text-muted-foreground max-w-2xl -mt-6 mb-8">
              A selection of the research peptides most frequently referenced by laboratories working with our material. Product listings support research — not the other way around.
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
              {["bpc-157", "ghk-cu", "bpc-tb500", "tb-500", "nad", "melanotan-2"].flatMap(slug => products.filter(p => p.slug === slug)).map(p => <ProductCard key={p.slug} p={p} />)}
            </div>
            <div className="flex justify-center mt-10">
              <Link to="/shop" className="px-8 py-3.5 border border-navy-deep text-navy-deep text-xs font-bold tracking-widest hover:bg-navy-deep hover:text-bone transition-colors inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-gold">
                SHOP ALL PRODUCTS <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* Shop by research area — in-content links to the live category pages */}
        <section className="bg-white border-y border-border py-14" aria-labelledby="home-research-areas">
          <div className="container-x">
            <SectionHeader eyebrow="SHOP BY RESEARCH AREA" title="Research peptides UK by research area" />
            <p className="text-sm text-muted-foreground max-w-2xl -mt-6 mb-8">
              Browse the catalogue by research area, or read the{" "}
              <Link to="/research-hub/guides/research-peptides-uk" className="underline underline-offset-2 hover:text-gold">Research Peptides UK guide</Link>, the{" "}
              <Link to="/research-hub" className="underline underline-offset-2 hover:text-gold">Research Hub</Link>
              {" "}and{" "}
              <Link to="/compounds" className="underline underline-offset-2 hover:text-gold">compound profiles</Link>.
            </p>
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

        {/* Excellence + CoA */}
        <section className="bg-navy-deep text-bone py-20">
          <div className="container-x grid lg:grid-cols-[1fr_1.2fr_0.9fr] gap-10 items-center">
            <div className="rounded-sm overflow-hidden">
              <img src="/brand/lab-standards-800.webp" srcSet="/brand/lab-standards-480.webp 480w, /brand/lab-standards-800.webp 800w" sizes="(min-width: 1024px) 560px, 100vw" alt="Laboratory reference standards" width={640} height={400} loading="lazy" decoding="async" className="w-full h-full object-cover" />
            </div>
            <div>
              <div className="text-gold text-xs font-bold tracking-[0.25em] mb-4">OUR STANDARDS</div>
              <h2 className="font-display text-4xl md:text-5xl font-medium mb-5 leading-tight">UK Manufactured research peptides, documented per batch</h2>
              <p className="text-bone/70 mb-8 max-w-md leading-relaxed">
                We combine advanced peptide synthesis with independent third-party testing to deliver reference-grade material researchers can document and trust.
              </p>
              <div className="grid grid-cols-4 gap-4 mb-8 max-w-md">
                {[
                  { icon: Award, l: "UK Manufactured" },
                  { icon: Droplet, l: ">99% Purity" },
                  { icon: ClipboardCheck, l: "COA Included" },
                  { icon: Package, l: "Secure & Discreet" },
                ].map(s => (
                  <div key={s.l} className="text-center">
                    <s.icon className="w-8 h-8 text-gold mx-auto mb-2" strokeWidth={1.3} aria-hidden="true" />
                    <div className="text-[10px] opacity-80 leading-tight">{s.l}</div>
                  </div>
                ))}
              </div>
              <Link to="/about" className="inline-block px-7 py-3.5 bg-gold text-navy-deep text-xs font-bold tracking-widest hover:bg-gold-soft transition-colors focus-visible:outline-2 focus-visible:outline-bone">
                LEARN MORE ABOUT US
              </Link>
            </div>
            <CoaCard />
          </div>
        </section>




        {/* Research peptides UK — lower-page SEO block. Hero, banner and product grid unchanged. */}
        <section className="bg-white border-t border-border py-14" aria-labelledby="home-what-to-know">
          <div className="container-x max-w-3xl">
            <h2 id="home-what-to-know" className="font-display text-3xl md:text-4xl font-medium mb-5 leading-tight">
              Research peptides UK: what to know before you order
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-6">
              Oxford Research Peptides, often shortened to Oxford Peptides, supplies lyophilised research peptides for in-vitro laboratory use only. Everything is UK Manufactured, with Purity ≥99% (HPLC Verified).
            </p>
            <ul className="space-y-4 text-sm leading-relaxed">
              <li>
                <strong className="font-semibold">What they are.</strong> Synthetic peptides supplied as reference materials for laboratory work such as receptor-binding and cell-based assays. Start with the{" "}
                <Link to="/research-hub/guides/research-peptides-uk" className="underline underline-offset-2 hover:text-gold">Research Peptides UK guide</Link>.
              </li>
              <li>
                <strong className="font-semibold">Made in the UK.</strong> Browse the catalogue by research area, from{" "}
                <Link to="/shop/growth-hormone-research" className="underline underline-offset-2 hover:text-gold">growth hormone and growth factor</Link>
                {" "}to{" "}
                <Link to="/shop/mitochondrial-research" className="underline underline-offset-2 hover:text-gold">mitochondrial and redox</Link>
                {" "}and{" "}
                <Link to="/shop/research-blends" className="underline underline-offset-2 hover:text-gold">research blends</Link>, or see{" "}
                <Link to="/shop" className="underline underline-offset-2 hover:text-gold">all peptides</Link>.
              </li>
              <li>
                <strong className="font-semibold">Documented per batch.</strong> A batch-matched certificate of analysis comes with every dispatch, and the batch number on the vial must match it. See{" "}
                <Link to="/certificate-of-analysis" className="underline underline-offset-2 hover:text-gold">certificates of analysis</Link>.
              </li>
              <li>
                <strong className="font-semibold">Storage.</strong> Keep vials sealed at −20 °C, desiccated and away from light, and bring them to room temperature before opening.
              </li>
              <li>
                <strong className="font-semibold">Delivery.</strong> UK orders go by Royal Mail Tracked 24 with next working day delivery and discreet packaging. See the{" "}
                <Link to="/shipping-policy" className="underline underline-offset-2 hover:text-gold">shipping policy</Link>.
              </li>
              <li>
                <strong className="font-semibold">Research use only.</strong> Not for human or animal consumption, diagnosis or therapeutic use. Read the{" "}
                <Link to="/research-use-only" className="underline underline-offset-2 hover:text-gold">research use only</Link> statement.
              </li>
            </ul>
            <h3 className="font-display text-lg font-semibold mt-10 mb-3">Explore the research library</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Compound profiles:{" "}
              <Link to="/compounds/retatrutide" className="underline underline-offset-2 hover:text-gold">Retatrutide</Link>
              {" · "}
              <Link to="/compounds/bpc-157" className="underline underline-offset-2 hover:text-gold">BPC-157</Link>
              {" · "}
              <Link to="/products/mots-c" className="underline underline-offset-2 hover:text-gold">MOTS-c</Link>
              {" · "}
              <Link to="/compounds" className="underline underline-offset-2 hover:text-gold">All compounds</Link>
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed mt-2">
              Guides:{" "}
              <Link to="/research-hub/guides/research-peptides-uk" className="underline underline-offset-2 hover:text-gold">Research Peptides UK guide</Link>
              {" · "}
              <Link to="/research-hub/guides/what-is-bpc-157" className="underline underline-offset-2 hover:text-gold">What is BPC-157?</Link>
              {" · "}
              <Link to="/research-hub/guides/what-is-mots-c" className="underline underline-offset-2 hover:text-gold">What is MOTS-c?</Link>
              {" · "}
              <Link to="/research-hub/guides/what-is-tb-500" className="underline underline-offset-2 hover:text-gold">What is TB-500?</Link>
              {" · "}
              <Link to="/research-hub" className="underline underline-offset-2 hover:text-gold">Research Hub</Link>
            </p>
          </div>
        </section>


        {/* Home FAQ — answers are visible; FAQPage JSON-LD is emitted in head() */}
        <section className="bg-white border-t border-border py-14" aria-labelledby="home-faq">
          <div className="container-x max-w-3xl">
            <div className="text-gold text-xs font-bold tracking-[0.25em] mb-3">FAQS</div>
            <h2 id="home-faq" className="font-display text-3xl md:text-4xl font-medium mb-8 leading-tight">Research peptides UK: common questions</h2>
            <dl className="space-y-6">
              {HOME_FAQS.map((item) => (
                <div key={item.question}>
                  <dt className="font-display text-lg font-semibold leading-snug">{item.question}</dt>
                  <dd className="text-sm text-muted-foreground mt-2 leading-relaxed">{faqAnswer(item)}</dd>
                </div>
              ))}
            </dl>
            <p className="text-sm text-muted-foreground mt-8">
              <Link to="/research-hub/guides/research-peptides-uk" className="underline underline-offset-2 hover:text-gold">Research Peptides UK guide</Link>
              {" · "}
              <Link to="/research-peptides-uk" className="underline underline-offset-2 hover:text-gold">UK research peptide supplier</Link>
              {" · "}
              <Link to="/research-hub" className="underline underline-offset-2 hover:text-gold">Research Hub</Link>
              {" · "}
              <Link to="/compounds" className="underline underline-offset-2 hover:text-gold">Compound profiles</Link>
              {" · "}
              <Link to="/coas" className="underline underline-offset-2 hover:text-gold">Certificates of analysis</Link>
              {" · "}
              <Link to="/faqs" className="underline underline-offset-2 hover:text-gold">All FAQs</Link>
            </p>
          </div>
        </section>

        {/* Reviews */}
        <section className="bg-navy-deep text-bone py-14">
          <div className="container-x">
            <div className="bg-bone text-navy-deep p-8">
              <h3 className="text-xs font-bold tracking-[0.25em] mb-5 text-gold">TRUSTED BY RESEARCHERS</h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6">
                {reviews.map(r => (
                  <div key={r.who + r.text.slice(0, 12)} className="text-sm">
                    <div className="flex gap-0.5 mb-2" aria-hidden="true">
                      {[1,2,3,4,5].map(i => <Star key={i} className="w-3.5 h-3.5 fill-gold text-gold" />)}
                    </div>
                    <p className="text-xs leading-relaxed mb-3 text-navy-deep/80">"{r.text}"</p>
                    <div className="flex items-center gap-2 text-[11px] font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5 text-gold" aria-hidden="true" />– {r.who}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

      </main>

      <ResearchUseNotice />

      <SiteFooter />
    </div>
  );
}
