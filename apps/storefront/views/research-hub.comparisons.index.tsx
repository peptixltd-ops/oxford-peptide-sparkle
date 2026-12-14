// @ts-nocheck -- ported verbatim from the live TanStack route
"use client";
import { createFileRoute } from "@/shims/router";
import { CategoryLanding } from "@/components/knowledge/category-landing";
import { seo } from "@/lib/seo";
import { getCategory } from "@/lib/taxonomy";

const category = getCategory("comparisons")!;

export const Route = createFileRoute("/research-hub/comparisons/")({
  head: () =>
    seo({
      path: category.path,
      title: `${category.label} — Oxford Research Peptides`,
      description: category.description,
      noindex: !category.populated,
    }),
  component: () => <CategoryLanding categoryId="comparisons" />,
});
