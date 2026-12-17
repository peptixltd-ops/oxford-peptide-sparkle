// @ts-nocheck -- ported verbatim from the live TanStack route
"use client";
import { createFileRoute, Link } from "@/shims/router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ResearchUseNotice } from "@/components/research-use-notice";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ClipboardCheck, FlaskConical, Microscope, Award } from "lucide-react";
const labStandards = "/assets/lab-standards.jpg";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/lab-testing")({
  head: () =>
    seo({
      path: "/lab-testing",
      title: "Lab Testing & Certificates of Analysis — Oxford Research Peptides",
      description:
        "Independent third-party HPLC testing and certificates of analysis for every batch of Oxford Research Peptides. Reference-grade quality standards documented per batch.",
    }),
  component: () => (
    <div className="min-h-screen bg-bone text-navy-deep">
      <SiteHeader />
      <Breadcrumbs items={[{ label: "Lab Testing" }]} />
      <main id="main-content">
        <section className="bg-navy-deep text-bone py-14">
          <div className="container-x">
            <div className="text-gold text-[11px] font-bold tracking-[0.3em] mb-3">LAB TESTING</div>
            <h1 className="font-display text-5xl font-medium">Independent Verification, Every Batch</h1>
            <p className="text-bone/70 mt-3 max-w-2xl">Every batch we manufacture is independently tested by accredited third-party laboratories. Certificates of analysis are supplied with every order.</p>
          </div>
        </section>
        <section className="py-14">
          <div className="container-x grid lg:grid-cols-2 gap-10 items-start">
            <img src={labStandards} width={1280} height={800} decoding="async" alt="Laboratory reference standards" className="w-full rounded-sm" loading="lazy" />
            <div className="space-y-6">
              {[
                { icon: FlaskConical, title: "HPLC Purity Analysis", body: "Reverse-phase HPLC confirms purity for every production batch." },
                { icon: Microscope, title: "Mass Spectrometry", body: "Identity confirmation via mass spec on representative samples." },
                { icon: ClipboardCheck, title: "Certificate of Analysis", body: "Full COA with batch number, test method, results and reviewer signature." },
                { icon: Award, title: "Quality Standards", body: "Manufactured to documented internal SOPs aligned with research-reference standards." },
              ].map(s => (
                <div key={s.title} className="flex gap-4">
                  <s.icon className="w-10 h-10 text-gold shrink-0" strokeWidth={1.3} aria-hidden="true" />
                  <div>
                    <h2 className="font-display text-xl font-semibold mb-1">{s.title}</h2>
                    <p className="text-sm text-muted-foreground">{s.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <p className="container-x text-sm text-muted-foreground mt-10 max-w-3xl">
            A short <Link to="/" className="underline underline-offset-2 hover:text-navy-deep">laboratory research peptides overview</Link> is also available. For in-vitro laboratory research use only.
          </p>
        </section>
      </main>
      <ResearchUseNotice />
      <SiteFooter />
    </div>
  ),
});
