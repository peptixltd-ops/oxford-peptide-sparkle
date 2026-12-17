"use client";
import { createFileRoute, Link } from "@/shims/router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ResearchUseNotice } from "@/components/research-use-notice";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { seo, organizationLd } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () =>
    seo({
      path: "/about",
      title: "About Oxford Research Peptides — UK Reference-Grade Research Peptide Supplier",
      description:
        "Oxford Research Peptides is a UK manufacturer of reference-grade research peptides for in-vitro laboratory research. Owned and operated by Oxford Research Syndicate Ltd.",
      jsonLd: [organizationLd()],
    }),
  component: () => (
    <div className="min-h-screen bg-bone text-navy-deep">
      <SiteHeader />
      <Breadcrumbs items={[{ label: "About" }]} />
      <main id="main-content">
        <section className="bg-navy-deep text-bone py-14">
          <div className="container-x">
            <div className="text-gold text-[11px] font-bold tracking-[0.3em] mb-3">ABOUT US</div>
            <h1 className="font-display text-5xl font-medium">A UK Manufacturer Built for Research</h1>
          </div>
        </section>
        <section className="py-14">
          <div className="container-x max-w-3xl space-y-6 text-base leading-relaxed text-navy-deep/80">
            <p>Oxford Research Peptides (often searched for as Oxford Peptides) supplies reference-grade lyophilised peptides to laboratories, universities and research institutions across the UK and internationally. All material is intended strictly for in-vitro laboratory research.</p>
            <p>Laboratories and institutions ordering in volume can apply through our <Link to="/wholesale" className="text-gold underline underline-offset-2">wholesale and bulk supply</Link> page. A short <Link to="/" className="text-gold underline underline-offset-2">research peptides UK overview</Link> is also available.</p>
            <p>We combine modern solid-phase peptide synthesis with independent third-party testing to produce material researchers can document and trust. Every batch ships with a certificate of analysis showing HPLC purity and identity confirmation.</p>
            <p>This brand is owned and operated by <strong>Oxford Research Syndicate Ltd</strong>, a company registered in England &amp; Wales (Company Registration Number 17207898).</p>
            <h2 className="font-display text-3xl font-medium pt-6">Oxford Peptides at a glance</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li><strong>UK Manufactured</strong>, with Purity ≥99% (HPLC Verified) and a batch-matched certificate of analysis with every vial.</li>
              <li>Browse the full catalogue in the <Link to="/shop" className="text-gold underline underline-offset-2">shop</Link>, or read our <Link to="/research-peptides-uk" className="text-gold underline underline-offset-2">UK research peptide supplier</Link> overview.</li>
              <li>Laboratory handling is covered in the <Link to="/research-hub/guides/laboratory-reconstitution-guide" className="text-gold underline underline-offset-2">Laboratory Reconstitution Guide</Link> and our other <Link to="/research-hub/guides" className="text-gold underline underline-offset-2">research guides</Link>.</li>
              <li>UK orders are sent by Royal Mail Tracked 24. See the <Link to="/shipping-policy" className="text-gold underline underline-offset-2">shipping policy</Link>.</li>
              <li>Every product is for in-vitro laboratory research only. Read the <Link to="/research-use-only" className="text-gold underline underline-offset-2">research use only</Link> statement.</li>
            </ul>
            <h2 className="font-display text-3xl font-medium pt-6">Contact</h2>
            <p>Email: <a href="mailto:info@oxfordresearchpeptides.com" className="text-gold underline">info@oxfordresearchpeptides.com</a></p>
          </div>
        </section>
      </main>
      <ResearchUseNotice />
      <SiteFooter />
    </div>
  ),
});
