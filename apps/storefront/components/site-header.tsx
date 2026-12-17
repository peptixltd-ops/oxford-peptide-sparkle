"use client";
import { Link, useNavigate } from "@/shims/router";
import { Search, User, ShoppingBag, Menu, ChevronDown } from "lucide-react";
import { shopCategoryLinks } from "@/lib/shop-categories";
import { useEffect, useState } from "react";
const oxfordLogo = { url: "/brand/oxford-logo.webp" };
import { useCart } from "@/lib/cart";
import { MobileNav } from "./mobile-nav";
import { CartDrawer } from "./cart-drawer";
import { SiteSearch } from "./site-search";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center group" aria-label="Oxford Research Peptides — Home">
      {/* The logo artwork is navy-on-white, so on dark surfaces it sits on a white
          plate rather than being colour-inverted (inverting flattened it to a blank block). */}
      <span className={light ? "inline-block bg-white rounded-sm px-3 py-2" : "inline-block"}>
        <img
          src={oxfordLogo.url}
          srcSet="/brand/oxford-logo-266.webp 266w, /brand/oxford-logo-400.webp 400w, /brand/oxford-logo.webp 532w"
          sizes="133px"
          width={266}
          height={96}
          decoding="async"
          alt="Oxford Research Peptides"
          className="h-12 w-auto object-contain"
        />
      </span>
    </Link>
  );
}


// Primary navigation, including Research Hub and Compounds (also in the footer).
export const navLinks = [
  { to: "/about", label: "ABOUT" },
  { to: "/shop", label: "SHOP" },
  { to: "/research-hub", label: "RESEARCH HUB" },
  { to: "/compounds", label: "COMPOUNDS" },
  { to: "/coas", label: "COAS" },
  { to: "/contact", label: "CONTACT" },
  { to: "/faqs", label: "FAQS" },
  { to: "/refer", label: "REFER" },
] as const;

// Research Hub dropdown (desktop) and nested links (mobile drawer). Same pattern as the Shop menu.
export const researchHubLinks = [
  { to: "/research-hub/guides", label: "Research Guides" },
  { to: "/research-hub/tools/peptide-calculator", label: "Peptide Calculator" },
] as const;


export function SiteHeader() {
  const { count, bump, openDrawer } = useCart();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pop, setPop] = useState(false);

  // Pulse the cart badge each time an item is added.
  useEffect(() => {
    if (bump === 0) return;
    setPop(true);
    const t = setTimeout(() => setPop(false), 550);
    return () => clearTimeout(t);
  }, [bump]);

  return (
    <header className="bg-white border-b border-border relative z-20">
      <div className="container-x flex items-center justify-between h-20 gap-4">
        <Logo />
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-6 xl:gap-8 text-xs font-semibold tracking-widest"
        >
          {navLinks.map((l) =>
            l.to === "/shop" ? (
              <div key={l.to} className="relative group">
                <Link
                  to={l.to}
                  aria-haspopup="true"
                  className="inline-flex items-center gap-1 hover:text-gold focus-visible:text-gold transition-colors focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-4"
                  activeProps={{ className: "text-gold" }}
                >
                  {l.label}
                  <ChevronDown className="w-3 h-3" aria-hidden="true" />
                </Link>
                {/* Shop dropdown: research-area category pages. Pure CSS (hover / focus-within), server-rendered links. */}
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-7 z-30 invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity">
                  <ul className="w-80 bg-white border border-border shadow-lg py-2 text-[11px] font-semibold tracking-widest">
                    <li>
                      <Link to="/shop" className="block px-5 py-2.5 border-b border-border hover:bg-bone hover:text-gold focus-visible:bg-bone focus-visible:text-gold transition-colors">
                        ALL PEPTIDES
                      </Link>
                    </li>
                    {shopCategoryLinks.map((c) => (
                      <li key={c.to}>
                        <Link
                          to={c.to}
                          className="block px-5 py-2.5 hover:bg-bone hover:text-gold focus-visible:bg-bone focus-visible:text-gold transition-colors"
                          activeProps={{ className: "text-gold" }}
                        >
                          {c.label.toUpperCase()}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : l.to === "/research-hub" ? (
              <div key={l.to} className="relative group">
                <Link
                  to={l.to}
                  aria-haspopup="true"
                  className="inline-flex items-center gap-1 hover:text-gold focus-visible:text-gold transition-colors focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-4"
                  activeProps={{ className: "text-gold" }}
                >
                  {l.label}
                  <ChevronDown className="w-3 h-3" aria-hidden="true" />
                </Link>
                {/* Research Hub dropdown: guides and tools. Pure CSS (hover / focus-within), server-rendered links. */}
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-7 z-30 invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity">
                  <ul className="w-64 bg-white border border-border shadow-lg py-2 text-[11px] font-semibold tracking-widest">
                    <li>
                      <Link to="/research-hub" className="block px-5 py-2.5 border-b border-border hover:bg-bone hover:text-gold focus-visible:bg-bone focus-visible:text-gold transition-colors">
                        ALL RESEARCH HUB
                      </Link>
                    </li>
                    {researchHubLinks.map((c) => (
                      <li key={c.to}>
                        <Link
                          to={c.to}
                          className="block px-5 py-2.5 hover:bg-bone hover:text-gold focus-visible:bg-bone focus-visible:text-gold transition-colors"
                          activeProps={{ className: "text-gold" }}
                        >
                          {c.label.toUpperCase()}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <Link
                key={l.to}
                to={l.to}
                className="hover:text-gold focus-visible:text-gold transition-colors focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-4"
                activeProps={{ className: "text-gold" }}
              >
                {l.label}
              </Link>
            ),
          )}
        </nav>
        <div className="flex items-center gap-4 md:gap-5">
          <button
            type="button"
            aria-label="Search"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((s) => !s)}
            className="min-h-11 min-w-11 inline-flex items-center justify-center focus-visible:outline-2 focus-visible:outline-gold"
          >
            <Search className="w-5 h-5" aria-hidden="true" />
          </button>
          <Link
            to="/account"
            aria-label="Account"
            className="min-h-11 min-w-11 inline-flex items-center justify-center focus-visible:outline-2 focus-visible:outline-gold"
          >
            <User className="w-5 h-5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
            className="relative min-h-11 min-w-11 inline-flex items-center justify-center focus-visible:outline-2 focus-visible:outline-gold"
          >
            <ShoppingBag className={`w-5 h-5 ${pop ? "animate-badge-pop" : ""}`} aria-hidden="true" />
            <span
              aria-hidden="true"
              className={`absolute top-1 right-1 bg-gold text-navy-deep text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center ${pop ? "animate-badge-pop" : ""}`}
            >
              {count}
            </span>
          </button>
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
            className="lg:hidden min-h-11 min-w-11 inline-flex items-center justify-center focus-visible:outline-2 focus-visible:outline-gold"
          >
            <Menu className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>
      </div>
      {searchOpen && (
        <div className="absolute inset-x-0 top-full bg-white border-b border-border shadow-lg">
          <SiteSearch
            onSubmit={(value) => {
              setSearchOpen(false);
              navigate({ to: "/search", search: { q: value } });
            }}
          />
        </div>
      )}
      <MobileNav open={menuOpen} onClose={() => setMenuOpen(false)} links={navLinks} subLinks={{ "/shop": shopCategoryLinks, "/research-hub": researchHubLinks }} />
      <CartDrawer />
    </header>
  );
}
