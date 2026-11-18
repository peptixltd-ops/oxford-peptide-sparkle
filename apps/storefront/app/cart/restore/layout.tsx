import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Restoring your basket | Oxford Research Peptides",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
