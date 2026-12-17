import type { Metadata } from "next";

// Comparisons hub is public but unfinished. Ask crawlers not to index it
// (or empty comparison sub-pages under this layout) until real articles exist.
// Title and description stay on the route's head() — do not set them here.
export const metadata: Metadata = {
  robots: {
    index: false,
    follow: true,
  },
};

export default function ComparisonsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
