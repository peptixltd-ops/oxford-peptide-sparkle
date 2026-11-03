"use client";

import NextLink from "next/link";
import { usePathname, useRouter as useNextRouter, useSearchParams } from "next/navigation";
import { createContext, createElement, Suspense, useContext, type ReactNode } from "react";

const RouteDataContext = createContext<{ params: Record<string, string>; loaderData: unknown }>({ params: {}, loaderData: undefined });

/** Render a ported route: runs its loader with Next params and exposes Route.useParams/useLoaderData. */
export function RouteScreen({ route, params }: { route: any; params: Record<string, string> }) {
  let loaderData: unknown;
  try { loaderData = route.loader ? route.loader({ params }) : undefined; } catch (e) { if ((e as any)?.notFound) { const { notFound } = require("next/navigation"); notFound(); } throw e; }
  const Screen = route.component;
  if (!Screen) return null;
  return createElement(Suspense, { fallback: null }, createElement(RouteDataContext.Provider, { value: { params, loaderData } }, createElement(Screen)));
}


type Params = Record<string, string | number | undefined>;
type Search = Record<string, string | number | undefined> | string;

export function resolveHref(to = "/", params?: Params, search?: Search) {
  let path = to;
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      path = path.replaceAll(`$${key}`, encodeURIComponent(String(value ?? "")));
    }
  }
  if (typeof search === "string") return `${path}${search.startsWith("?") || search === "" ? search : `?${search}`}`;
  if (search) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(search)) {
      if (value != null) query.set(key, String(value));
    }
    const text = query.toString();
    if (text) return `${path}?${text}`;
  }
  return path;
}

export function Link({
  to,
  href,
  params,
  search,
  className,
  activeProps,
  children,
  preload: _preload,
  ...rest
}: {
  to?: string;
  href?: string;
  params?: Params;
  search?: Search;
  className?: string;
  activeProps?: { className?: string };
  children?: ReactNode;
  preload?: unknown;
  [key: string]: unknown;
}) {
  const pathname = usePathname();
  const url = resolveHref(to || href || "/", params, search);
  const active = pathname === url.split("?")[0];
  const classes = [className, active ? activeProps?.className : ""].filter(Boolean).join(" ");
  return (
    <NextLink href={url} className={classes} {...rest}>
      {children}
    </NextLink>
  );
}

export function useNavigate() {
  const router = useNextRouter();
  return (options: string | { to: string; params?: Params; search?: Search }) => {
    router.push(typeof options === "string" ? options : resolveHref(options.to, options.params, options.search));
  };
}

export function useLocation() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchStr = searchParams.toString();
  return {
    pathname,
    href: pathname,
    search: Object.fromEntries(searchParams.entries()),
    searchStr: searchStr ? `?${searchStr}` : "",
  };
}

export function useRouter() {
  const router = useNextRouter();
  const location = useLocation();
  return {
    state: { location: { href: `${location.pathname}${location.searchStr}` } },
    subscribe: (_event: string, _cb: (arg: { toLocation: { href: string; searchStr: string } }) => void) => () => {},
    navigate: ({ to }: { to: string }) => router.push(to),
    invalidate: () => router.refresh(),
  };
}

export function createFileRoute(_path: string) {
  return function defineRoute<T extends { component?: unknown }>(config: T) {
    return {
      useParams: () => useContext(RouteDataContext).params,
      useLoaderData: () => useContext(RouteDataContext).loaderData as any,
      // eslint-disable-next-line react-hooks/rules-of-hooks
      useSearch: () => { const sp = useSearchParams(); const raw = Object.fromEntries(sp ? sp.entries() : []); const v = (config as any).validateSearch; try { return v ? v(raw) : raw; } catch { return v ? v({}) : raw; } },
      ...config,
    } as T & { useParams: () => any; useLoaderData: () => any; useSearch: () => any };
  };
}

export function notFound() {
  const error = new Error("Not found");
  (error as Error & { notFound?: boolean }).notFound = true;
  throw error;
}

export function redirect(options: { to: string; statusCode?: number }) {
  if (typeof window !== "undefined") window.location.replace(options.to);
  const error = new Error(`Redirect ${options.to}`);
  throw error;
}

export function Outlet() {
  return null;
}

export function useParams() {
  return {};
}
