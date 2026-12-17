// Server wrapper: only the known research-area slugs exist (real 404 for anything else),
// and the nine pages are prerendered at build time. The screen itself is the client route view.
import { notFound } from "next/navigation";
import { SHOP_CATEGORIES, getShopCategory } from "@/lib/shop-categories";
import CategoryScreen from "./screen";

export const dynamicParams = false;

export function generateStaticParams() {
  return SHOP_CATEGORIES.map((c) => ({ category: c.slug }));
}

export default async function Page({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (!getShopCategory(category)) notFound();
  return <CategoryScreen params={{ category }} />;
}
