/**
 * Research pages unpublished (hidden) on the live site but kept in source.
 * Pattern matches retired-products.ts: nothing is deleted.
 */
export const UNPUBLISHED_RESEARCH = [
  { path: "/research-hub/guides/what-is-semaglutide", title: "What is Semaglutide?", redirectTo: "/compounds/semaglutide" },
  { path: "/research-hub/guides/semaglutide-mechanism-of-action", title: "Semaglutide Mechanism of Action", redirectTo: "/compounds/semaglutide" },
  { path: "/research-hub/guides/semaglutide-faq", title: "Semaglutide FAQ", redirectTo: "/compounds/semaglutide" },
  { path: "/research-hub/guides/semaglutide-pharmacokinetics", title: "Semaglutide Pharmacokinetics", redirectTo: "/compounds/semaglutide" },
  { path: "/research-hub/guides/semaglutide-research-applications", title: "Semaglutide Research Applications", redirectTo: "/compounds/semaglutide" },
  { path: "/research-hub/comparisons/semaglutide-vs-retatrutide", title: "Semaglutide vs Retatrutide", redirectTo: "/compounds/semaglutide" },
  { path: "/research-hub/comparisons/semaglutide-vs-tirzepatide", title: "Semaglutide vs Tirzepatide", redirectTo: "/compounds/semaglutide" },
  { path: "/research-hub/comparisons/semaglutide-vs-liraglutide", title: "Semaglutide vs Liraglutide", redirectTo: "/compounds/semaglutide" },
  // glp-consolidation-20261205: duplicate guides folded into the compound pages
  { path: "/research-hub/guides/what-is-retatrutide", title: "What is Retatrutide?", redirectTo: "/compounds/retatrutide" },
  { path: "/research-hub/guides/retatrutide-mechanism-of-action", title: "Retatrutide Mechanism of Action", redirectTo: "/compounds/retatrutide" },
  { path: "/research-hub/guides/retatrutide-faq", title: "Retatrutide FAQ", redirectTo: "/compounds/retatrutide" },
  { path: "/research-hub/guides/retatrutide-research-applications", title: "Retatrutide Research Applications", redirectTo: "/compounds/retatrutide" },
  { path: "/research-hub/guides/what-is-tirzepatide", title: "What is Tirzepatide?", redirectTo: "/compounds/tirzepatide" },
  { path: "/research-hub/guides/tirzepatide-mechanism-of-action", title: "Tirzepatide Mechanism of Action", redirectTo: "/compounds/tirzepatide" },
  { path: "/research-hub/guides/tirzepatide-faq", title: "Tirzepatide FAQ", redirectTo: "/compounds/tirzepatide" },
] as const;

const PATHS = new Set<string>(UNPUBLISHED_RESEARCH.map((entry) => entry.path));
const DEST: Record<string, string> = Object.fromEntries(
  UNPUBLISHED_RESEARCH.map((entry) => [entry.path, entry.redirectTo]),
);

function normalise(path: string): string {
  const bare = path.split("?")[0].split("#")[0];
  if (bare.length > 1 && bare.endsWith("/")) return bare.slice(0, -1);
  return bare || "/";
}

export function isUnpublishedResearchPath(path: string): boolean {
  return PATHS.has(normalise(path));
}

export function unpublishedResearchRedirect(path: string): string | null {
  return DEST[normalise(path)] ?? null;
}

export function isUnpublishedGuideSlug(slug: string): boolean {
  return PATHS.has(`/research-hub/guides/${slug}`);
}

export function isUnpublishedComparisonSlug(slug: string): boolean {
  return PATHS.has(`/research-hub/comparisons/${slug}`);
}
