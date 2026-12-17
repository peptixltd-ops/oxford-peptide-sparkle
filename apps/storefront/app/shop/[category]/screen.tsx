"use client";

import { RouteScreen } from "@/shims/router";
import { Route } from "@/views/shop.$category";

export default function CategoryScreen({ params }: { params: Record<string, string> }) {
  return <RouteScreen route={Route} params={params} />;
}
