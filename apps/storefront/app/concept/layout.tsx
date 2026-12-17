import type { Metadata } from "next";

// Draft homepage concept: keep the page publicly accessible, but ask crawlers not to index it.
// Title and description stay on the route's head() — do not set them here.
export const metadata: Metadata = {
  robots: {
    index: false,
    follow: true,
  },
};

export default function ConceptLayout({ children }: { children: React.ReactNode }) {
  return children;
}
