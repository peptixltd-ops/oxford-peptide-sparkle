"use client";
import { useEffect, useState } from "react";
import { basketLines, checkDiscount, clearDiscount, normalizeDiscountCode, saveDiscount, useSavedDiscount } from "@/lib/discount-code";

/**
 * Cart drawer / cart page discount box. Checks the code with the server (Medusa) before
 * saving it, shows the saving, and re-checks a saved code whenever the basket changes.
 * `basketKey` should change when the basket does; `onQuote` receives the saving (or null).
 */
export function DiscountCodeBox({ lines, onQuote }: { lines?: Array<{ merchandiseId: string; quantity: number }>; onQuote?: (amount: number | null) => void }) {
  const current = () => (lines && lines.length ? lines : basketLines());
  const basketKey = (lines || []).map((l) => `${l.merchandiseId}x${l.quantity}`).join(",");
  const code = useSavedDiscount();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [amount, setAmount] = useState<number | null>(null);

  useEffect(() => {
    let live = true;
    if (!code) { setAmount(null); onQuote?.(null); return; }
    if (lines && !lines.length) return; // basket not loaded yet
    checkDiscount(code, current())
      .then((q) => { if (live) { setAmount(q.discount); setError(""); onQuote?.(q.discount); } })
      .catch((e) => { if (live) { setAmount(null); onQuote?.(null); setError(e instanceof Error ? e.message : "Code not valid"); } });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, basketKey]);

  if (code) {
    return (
      <div className="text-xs text-navy-deep" data-testid="discount-applied">
        <p>
          Discount code <strong>{code}</strong>{" "}
          {amount !== null ? <>applied: <strong>−£{amount.toFixed(2)}</strong></> : error ? <span className="text-destructive">{error}</span> : "checking…"}{" "}
          <button type="button" onClick={() => { clearDiscount(); setError(""); }} className="underline text-muted-foreground hover:text-navy-deep ml-1">
            Remove
          </button>
        </p>
      </div>
    );
  }

  return (
    <form
      className="flex gap-2 items-start"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!normalizeDiscountCode(value)) return setError("Enter a valid code");
        setError(""); setPending(true);
        try {
          await checkDiscount(value, current());
          saveDiscount(value);
          setValue("");
        } catch (err) {
          setError(err instanceof Error ? err.message : "Code not valid");
        } finally { setPending(false); }
      }}
    >
      <div className="flex-1">
        <label htmlFor="discount-code" className="sr-only">Have a discount code?</label>
        <input id="discount-code" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Have a discount code?"
          autoCapitalize="characters" autoComplete="off" className="w-full border border-border bg-background px-3 py-2 text-xs" />
        {error && <p className="text-xs text-destructive mt-1" role="alert">{error}</p>}
      </div>
      <button type="submit" disabled={pending} className="px-3 py-2 border border-navy-deep text-xs font-bold tracking-widest disabled:opacity-60">
        {pending ? "…" : "APPLY"}
      </button>
    </form>
  );
}
