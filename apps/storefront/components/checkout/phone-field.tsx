"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { getCountries, getCountryCallingCode, parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js";

const flag = (cc: string) => cc.toUpperCase().replace(/./g, (ch) => String.fromCodePoint(127397 + ch.charCodeAt(0)));
let names: Intl.DisplayNames | null = null;
const nameOf = (cc: string) => { try { names ||= new Intl.DisplayNames(["en-GB"], { type: "region" }); return names.of(cc) || cc; } catch { return cc; } };

export const DIAL_COUNTRIES: Array<{ cc: CountryCode; name: string; dial: string }> = getCountries()
  .map((cc) => ({ cc, name: nameOf(cc), dial: `+${getCountryCallingCode(cc)}` }))
  .sort((a, b) => (a.cc === "GB" ? -1 : b.cc === "GB" ? 1 : a.name.localeCompare(b.name, "en")));
export const isDialCountry = (cc: string): cc is CountryCode => DIAL_COUNTRIES.some((c) => c.cc === cc);

/** Returns E.164 when `raw` is a valid number for `cc` (or a valid +international number), else null. */
export function toE164(raw: string, cc: CountryCode): string | null {
  const p = parsePhoneNumberFromString(String(raw || "").trim(), cc);
  return p && p.isValid() ? p.number : null;
}

export function phoneError(raw: string, cc: CountryCode): string {
  if (!String(raw || "").trim()) return "A phone number is required so the courier can contact you about your delivery.";
  return toE164(raw, cc) ? "" : `Enter a valid ${nameOf(cc)} phone number (${DIAL_COUNTRIES.find((c) => c.cc === cc)?.dial ?? ""}).`;
}

/** Searchable flag + dial code picker in front of a tel input, styled like the other checkout fields. */
export function PhoneField({ country, onCountry, value, onChange, showError }: {
  country: CountryCode; onCountry: (cc: CountryCode) => void; value: string; onChange: (v: string) => void; showError: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const wrap = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const current = DIAL_COUNTRIES.find((c) => c.cc === country) || DIAL_COUNTRIES[0];
  const list = useMemo(() => {
    const s = q.trim().toLowerCase().replace(/^\+/, "");
    if (!s) return DIAL_COUNTRIES;
    return DIAL_COUNTRIES.filter((c) => c.name.toLowerCase().includes(s) || c.cc.toLowerCase() === s || c.dial.slice(1).startsWith(s));
  }, [q]);
  useEffect(() => {
    if (!open) return;
    search.current?.focus();
    const close = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  const err = showError ? phoneError(value, country) : "";
  return (
    <div className="sc-phone-wrap" ref={wrap}>
      <div className={`sc-phone ${err ? "sc-invalid" : ""}`}>
        <button type="button" className="sc-dial" aria-haspopup="listbox" aria-expanded={open} aria-label={`Country code: ${current.name} ${current.dial}`}
          onClick={() => { setOpen((o) => !o); setQ(""); }}>
          <span className="sc-flag" aria-hidden>{flag(current.cc)}</span><span>{current.dial}</span><span className="sc-caret" aria-hidden>▾</span>
        </button>
        <label className="sc-field sc-phone-input">
          <span className="sc-label">Phone (required)</span>
          <input type="tel" name="tel-national" autoComplete="tel-national" inputMode="tel" placeholder="Phone (required)" value={value}
            onChange={(e) => {
              const v = e.target.value; onChange(v);
              const p = v.trim().startsWith("+") ? parsePhoneNumberFromString(v) : undefined;
              if (p?.country && p.country !== country) onCountry(p.country);
            }}
            id="sc-phone-input" required aria-required="true" aria-invalid={Boolean(err)} aria-describedby="sc-phone-err" />
        </label>
      </div>
      {open && (
        <div className="sc-dial-pop" role="dialog" aria-label="Choose country code">
          <input ref={search} className="sc-dial-search" placeholder="Search country or code" value={q} onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); if (e.key === "Enter" && list[0]) { e.preventDefault(); onCountry(list[0].cc); setOpen(false); } }} />
          <ul role="listbox" className="sc-dial-list">
            {list.map((c) => (
              <li key={c.cc} role="option" aria-selected={c.cc === country}>
                <button type="button" onClick={() => { onCountry(c.cc); setOpen(false); }}>
                  <span className="sc-flag" aria-hidden>{flag(c.cc)}</span><span className="sc-dial-name">{c.name}</span><span className="sc-dial-code">{c.dial}</span>
                </button>
              </li>
            ))}
            {!list.length && <li className="sc-dial-empty">No matches</li>}
          </ul>
        </div>
      )}
      {err && <p id="sc-phone-err" className="sc-field-error" role="alert">{err}</p>}
    </div>
  );
}
