#!/usr/bin/env node
/**
 * Rebuilds the generated block in lib/checkout-upsell.ts ("People also usually buy this" data).
 *
 *   node scripts/build-upsell-map.mjs            # print a summary only (dry run)
 *   node scripts/build-upsell-map.mjs --write    # also rewrite the block in lib/checkout-upsell.ts
 *
 * What it does (all READ-ONLY; nothing is written to the shop, the database or Mintsoft):
 *  1. Reads paid, non-cancelled, non-draft orders from the Medusa database, leaving out test-looking orders
 *     (test / example.com / internal addresses, or a zero total). It never prints or saves order ids, emails or names.
 *  2. Counts, at product level, how many orders each product is in, how many orders each pair of products share,
 *     and which strength (variant) is bought most for each product.
 *  3. Reads Mintsoft stock (warehouse from the server's .env) and keeps variants with MIN_STOCK or more units.
 *  4. Writes the totals into lib/checkout-upsell.ts between the BEGIN/END GENERATED markers.
 *
 * It reaches the server over SSH: set ORP_SSH_HOST=user@server (and ORP_SSH_KEY if not ~/.ssh/orp_vps). It needs the same
 * access as the rest of the server work and never copies passwords out of the server.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const KEY = process.env.ORP_SSH_KEY || `${process.env.HOME}/.ssh/orp_vps`;
const HOST = process.env.ORP_SSH_HOST; // e.g. root@<server address>
if (!HOST) throw new Error("Set ORP_SSH_HOST (user@server) and, if needed, ORP_SSH_KEY.");
const BACKEND_DIR = process.env.ORP_BACKEND_DIR || "/opt/orp/medusa/apps/backend/apps/backend";
const MIN_STOCK = 5; // units in Mintsoft needed to count a variant as in stock
const MIN_PAIR_ORDERS = 3; // a pair needs at least this many shared orders to count
const MIN_PRODUCT_ORDERS = 5; // a product with fewer orders than this just gets the bestseller list
const KEEP_PER_PRODUCT = 8;
const ACCESSORIES = new Set(["bacteriostatic-water", "acetic-acid-water"]); // never suggested as "peptide" slots
const TEST_EMAIL = "(test|example\\.com|@oxfordresearchpeptides|peptix|aodaemon|aminoengine|sully|dummy|noreply)";

const remote = `
set -e
cd ${BACKEND_DIR} 2>/dev/null || cd /opt/orp/medusa/apps/backend
export "$(grep -m1 '^DATABASE_URL=' .env)"
echo '===VARIANTS==='
psql "$DATABASE_URL" -At -F $'\\t' -c "select p.handle, v.title, v.sku, (select max(pr.amount) from product_variant_price_set pvps join price pr on pr.price_set_id=pvps.price_set_id and pr.deleted_at is null and pr.currency_code='gbp' where pvps.variant_id=v.id) from product p join product_variant v on v.product_id=p.id where p.status='published' and p.deleted_at is null and v.deleted_at is null order by 1,3"
echo '===ORDERS==='
psql "$DATABASE_URL" -At -F $'\\t' -c "
with paid as (
  select o.id from \\"order\\" o
  where o.status <> 'canceled' and not o.is_draft_order and o.deleted_at is null
    and coalesce(o.email,'') !~* '${TEST_EMAIL}'
    and exists (select 1 from order_payment_collection opc join payment_collection pc on pc.id=opc.payment_collection_id where opc.order_id=o.id and pc.status='completed')
    and coalesce((select (os.totals->>'current_order_total')::numeric from order_summary os where os.order_id=o.id order by os.version desc limit 1),1) > 0
)
select oi.order_id, li.product_handle, li.variant_title, oi.quantity
from order_item oi
join paid on paid.id = oi.order_id
join order_line_item li on li.id = oi.item_id
where oi.deleted_at is null
  and oi.version = (select max(x.version) from order_item x where x.order_id = oi.order_id and x.deleted_at is null)
"
echo '===STOCK==='
for k in MINTSOFT_USERNAME MINTSOFT_PASSWORD MINTSOFT_WAREHOUSE_ID; do export "$(grep -m1 "^$k=" .env)"; done
KEY=$(curl -s -A "Mozilla/5.0" "https://api.mintsoft.co.uk/api/Auth?UserName=$MINTSOFT_USERNAME&Password=$MINTSOFT_PASSWORD" | tr -d '"')
for p in 1 2 3 4 5 6 7 8; do curl -s -A "Mozilla/5.0" -H "ms-apikey: $KEY" "https://api.mintsoft.co.uk/api/Product/StockLevels?WarehouseId=$MINTSOFT_WAREHOUSE_ID&PageNo=$p&Limit=100"; echo; done | python3 -c "
import sys,json
seen={}
for line in sys.stdin:
    line=line.strip()
    if not line: continue
    try: d=json.loads(line)
    except Exception: continue
    for r in d: seen[str(r.get('SKU'))]=r.get('Level') or 0
for k,v in seen.items(): print(k+'\\t'+str(v))
"
`;

const out = execFileSync("ssh", ["-i", KEY, "-o", "StrictHostKeyChecking=accept-new", HOST, "bash -s"], { input: remote, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const sections = {};
let cur = null;
for (const line of out.split("\n")) {
  const m = line.match(/^===(\w+)===$/);
  if (m) { cur = m[1]; sections[cur] = []; } else if (cur && line.trim()) sections[cur].push(line.split("\t"));
}

// Catalogue variant id as used by the storefront (lib/products.ts): blends use hyphens, e.g. "20mg blend" -> "20mg-blend".
const variantId = (title) => title.replace(/ blend$/, "-blend");
const variants = new Map(); // handle -> [{ id, sku, price }]
const skuToLine = new Map();
for (const [handle, title, sku, price] of sections.VARIANTS) {
  if (!variants.has(handle)) variants.set(handle, []);
  variants.get(handle).push({ id: variantId(title), sku, price: Number(price) });
  skuToLine.set(sku.toLowerCase(), `${handle}::${variantId(title)}`);
}

// Orders -> product sets and strength counts
const byOrder = new Map();
for (const [orderId, handle, title, qty] of sections.ORDERS) {
  if (!variants.has(handle)) continue; // retired / unpublished products are ignored
  if (!byOrder.has(orderId)) byOrder.set(orderId, new Map());
  const m = byOrder.get(orderId);
  m.set(handle, (m.get(handle) || new Set()).add(variantId(title)));
}
const sample = byOrder.size;
const productOrders = {};
const strengthOrders = {}; // handle -> { variantId: orders }
const pair = {}; // a -> { b: orders }
for (const items of byOrder.values()) {
  const handles = [...items.keys()];
  for (const h of handles) {
    productOrders[h] = (productOrders[h] || 0) + 1;
    for (const v of items.get(h)) { (strengthOrders[h] ||= {})[v] = (strengthOrders[h][v] || 0) + 1; }
    for (const h2 of handles) if (h2 !== h) { (pair[h] ||= {})[h2] = (pair[h][h2] || 0) + 1; }
  }
}

const together = {};
for (const [a, others] of Object.entries(pair)) {
  if ((productOrders[a] || 0) < MIN_PRODUCT_ORDERS) continue;
  const ranked = Object.entries(others)
    .filter(([b, n]) => n >= MIN_PAIR_ORDERS && !ACCESSORIES.has(b))
    .sort((x, y) => y[1] - x[1] || (productOrders[y[0]] || 0) - (productOrders[x[0]] || 0) || x[0].localeCompare(y[0]))
    .slice(0, KEEP_PER_PRODUCT);
  if (ranked.length) together[a] = ranked;
}
const bestsellers = Object.entries(productOrders).filter(([h]) => !ACCESSORIES.has(h))
  .sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).slice(0, 12);
const strengths = {};
for (const [h, counts] of Object.entries(strengthOrders)) strengths[h] = Object.entries(counts).sort((x, y) => y[1] - x[1]).map(([v]) => v);

const stock = {};
for (const [sku, level] of sections.STOCK) {
  const line = skuToLine.get(sku.toLowerCase());
  if (line && Number(level) >= MIN_STOCK) stock[line] = true;
}

// ---- summary (counts and product names only) ----
const name = (h) => h;
console.log(`Orders in sample: ${sample}`);
console.log("Top pairs (product A + product B: shared orders):");
const seenPair = new Set();
const allPairs = [];
for (const [a, list] of Object.entries(together)) for (const [b, n] of list) { const k = [a, b].sort().join("+"); if (!seenPair.has(k)) { seenPair.add(k); allPairs.push([k, n]); } }
allPairs.sort((x, y) => y[1] - x[1]).slice(0, 12).forEach(([k, n]) => console.log(`  ${k.split("+").map(name).join(" + ")}: ${n}`));
console.log("Bestsellers (orders):", bestsellers.slice(0, 8).map(([h, n]) => `${h} ${n}`).join(", "));
console.log(`In-stock variants (>=${MIN_STOCK}): ${Object.keys(stock).length}`);

const today = new Date().toISOString().slice(0, 10);
const block = `// BEGIN GENERATED (scripts/build-upsell-map.mjs) -- do not edit by hand; rerun the script
export const UPSELL_GENERATED_AT = ${JSON.stringify(today)};
export const UPSELL_ORDER_SAMPLE = ${sample}; // paid, non-test orders used
/** Orders each product appears in (product level). Used for the bestseller fallback. */
export const UPSELL_PRODUCT_ORDERS: Record<string, number> = ${JSON.stringify(Object.fromEntries(bestsellers.concat(Object.entries(productOrders).filter(([h]) => !bestsellers.some(([x]) => x === h)))))};
/** Per product: other products bought in the same order, most orders first: [product, shared orders]. */
export const UPSELL_TOGETHER: Record<string, Array<[string, number]>> = ${JSON.stringify(together)};
/** Per product: strengths in order of how often they are bought (most common first). */
export const UPSELL_STRENGTHS: Record<string, string[]> = ${JSON.stringify(strengths)};
/** Bestsellers by order count, used when a product has too few orders. */
export const UPSELL_BESTSELLERS: string[] = ${JSON.stringify(bestsellers.map(([h]) => h))};
/** Mintsoft warehouse stock snapshot: line ids (product::variant) with ${MIN_STOCK}+ units on ${today}. Not live. */
export const UPSELL_IN_STOCK: Record<string, boolean> = ${JSON.stringify(stock)};
// END GENERATED`;

if (process.argv.includes("--write")) {
  const file = join(dirname(fileURLToPath(import.meta.url)), "..", "lib", "checkout-upsell.ts");
  const src = readFileSync(file, "utf8");
  const re = /\/\/ BEGIN GENERATED[\s\S]*?\/\/ END GENERATED/;
  if (!re.test(src)) throw new Error("Markers not found in lib/checkout-upsell.ts");
  writeFileSync(file, src.replace(re, () => block));
  console.log("Wrote lib/checkout-upsell.ts");
} else {
  console.log("(dry run; add --write to update lib/checkout-upsell.ts)");
}
