// @ts-nocheck -- ported verbatim from the live TanStack route
"use client";
import { createFileRoute, Link } from "@/shims/router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { GuideLayout } from "@/components/knowledge/guide-layout";
import { PlaceholderKnowledgePage } from "@/components/knowledge/placeholder-knowledge-page";
import { seo, seoText, articleLd, breadcrumbLd, faqLd } from "@/lib/seo";
import { getStudyContent } from "@/content/studies-content";
import { getStudy } from "@/lib/taxonomy";

export const Route = createFileRoute("/research-hub/literature/$slug")({
  head: ({ params }) => {
    const content = getStudyContent(params.slug);
    const entry = getStudy(params.slug);
    if (content) {
      const path = `/research-hub/literature/${content.slug}`;
      const originalTitle = `${content.title} — Literature Review — Oxford Research Peptides`;
      const editorial = seoText(path, originalTitle, content.description);
      const schemaSlugs = new Set(["step-1", "step-2", "step-programme"]);
      const useEditorial = schemaSlugs.has(content.slug);
      return seo({
        path,
        title: originalTitle,
        description: content.description,
        ogType: "article",
        jsonLd: [
          articleLd({
            path,
            headline: useEditorial ? editorial.title : content.title,
            description: useEditorial ? editorial.description : content.description,
            datePublished: content.datePublished,
            dateModified: content.dateModified,
            authorName: "Oxford Research Peptides Editorial Team",
            reviewerName: "Scientific Review Panel",
          }),
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Research Hub", path: "/research-hub" },
            { name: "Scientific Literature", path: "/research-hub/literature" },
            { name: entry?.shortName ?? content.title, path },
          ]),
          ...(content.faqs.length ? [faqLd(content.faqs)] : []),
        ],
      });
    }
    return seo({
      path: `/research-hub/literature/${params.slug}`,
      title: `${params.slug} — Literature Review — Oxford Research Peptides`,
      description: "Placeholder literature review page.",
      noindex: true,
    });
  },
  component: () => {
    const { slug } = Route.useParams();
    const content = getStudyContent(slug);
    if (!content) {
      return <PlaceholderKnowledgePage categoryId="literature" slug={slug} />;
    }
    const entry = getStudy(slug);
    const layout = content.buildLayout();
    const rangeNote = (
      <p className="text-sm leading-relaxed text-navy-deep/90 mt-4">
        For HPLC-verified compounds supplied for laboratory use, see our{" "}
        <Link to="/" className="text-gold underline underline-offset-2">
          research peptides UK
        </Link>{" "}
        range.
      </p>
    );
    return (
      <div className="min-h-screen bg-bone text-navy-deep">
        <SiteHeader />
        <Breadcrumbs
          items={[
            { label: "Research Hub", to: "/research-hub" },
            { label: "Scientific Literature", to: "/research-hub/literature" },
            { label: entry?.shortName ?? content.title },
          ]}
        />
        <main id="main-content">
          <GuideLayout
            {...layout}
            extendedAnswer={content.extendedAnswer ?? layout.extendedAnswer}
            mainContent={
              <>
                {layout.mainContent}
                {rangeNote}
              </>
            }
          />
        </main>
        <SiteFooter />
      </div>
    );
  },
});
