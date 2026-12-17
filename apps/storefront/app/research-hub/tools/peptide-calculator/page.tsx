// @ts-nocheck -- same wrapper as the other ported research-hub routes
"use client";

import { useParams } from "next/navigation";
import { RouteScreen } from "@/shims/router";
import { Route } from "@/views/research-hub.tools.peptide-calculator";

export default function Page() {
  const params = (useParams() || {}) as Record<string, string>;
  return <RouteScreen route={Route} params={params} />;
}
