// @ts-nocheck -- ported verbatim from the live site source
"use client";

import { useParams } from "next/navigation";
import { RouteScreen } from "@/shims/router";
import { Route } from "@/views/research-hub.comparisons.index";

export default function Page() {
  const params = (useParams() || {}) as Record<string, string>;
  return <RouteScreen route={Route} params={params} />;
}
