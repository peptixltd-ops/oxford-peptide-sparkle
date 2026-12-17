"use client";
import { useEffect, useState } from "react";

// Footer copyright year. Never earlier than 2027 (owner asked for 2027 ahead of the new year),
// then follows the current year in Europe/London. Pages are pre-built and cached, so the year is
// corrected in the browser; the built HTML always says 2027 until the next rebuild.
export const COPYRIGHT_MIN_YEAR = 2027;

export function londonYear(now: Date = new Date()): number {
  return Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric" }).format(now));
}

export function CopyrightYear() {
  const [year, setYear] = useState(COPYRIGHT_MIN_YEAR);
  useEffect(() => {
    const update = () => setYear(Math.max(COPYRIGHT_MIN_YEAR, londonYear()));
    update();
    const t = window.setInterval(update, 60 * 60 * 1000);
    return () => window.clearInterval(t);
  }, []);
  return <span suppressHydrationWarning>{year}</span>;
}
