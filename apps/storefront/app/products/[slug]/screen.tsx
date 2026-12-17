"use client";

import { Route } from "@/views/products.$slug";

export default function ProductScreen() {
  const Screen = Route.component;
  if (!Screen) return null;
  return <Screen />;
}
