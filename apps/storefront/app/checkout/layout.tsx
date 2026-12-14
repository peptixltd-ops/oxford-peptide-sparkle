import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout | Oxford Research Peptides",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
