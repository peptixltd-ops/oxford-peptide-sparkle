// @ts-nocheck -- ported verbatim from the live TanStack route
"use client";
import { createFileRoute, Link } from "@/shims/router";
import { CategoryLanding } from "@/components/knowledge/category-landing";
import { seo } from "@/lib/seo";
import { getCategory } from "@/lib/taxonomy";

const category = getCategory("literature")!;

export const Route = createFileRoute("/research-hub/literature/")({
  head: () =>
    seo({
      path: category.path,
      title: `${category.label} — Oxford Research Peptides`,
      description: category.description,
      noindex: !category.populated,
    }),
  component: () => (
    <CategoryLanding categoryId="literature">
      <p className="text-sm leading-relaxed text-navy-deep/80">
        Named trial programmes in the literature are also grouped in our{" "}
        <Link to="/research-hub/collections" className="underline underline-offset-2">study collections</Link>.
      </p>
    </CategoryLanding>
  ),
});
