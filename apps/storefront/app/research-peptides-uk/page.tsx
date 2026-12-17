"use client";

import { Route } from "@/views/research-peptides-uk";

export default function Page() {
  const Screen = Route.component;
  if (!Screen) return null;
  return <Screen />;
}
