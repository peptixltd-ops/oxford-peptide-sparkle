"use client";

import { useParams } from "next/navigation";
import { RouteScreen } from "@/shims/router";
import { Route } from "@/views/explore.pathways.$type";

export default function Page() {
  const params = (useParams() || {}) as Record<string, string>;
  return <RouteScreen route={Route} params={params} />;
}
