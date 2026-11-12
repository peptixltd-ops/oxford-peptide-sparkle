# Migration reconciliation

Source: public `products.json` filtered to vendor Oxford Research Peptides, compared with `src/lib/products.ts` and the Medusa database after seed.

| Check | Public ORP feed | Medusa |
| --- | --- | --- |
| Products | 18 | 18 |
| Semaglutide products | 0 | 0 |
| Other-brand products | 0 (rejected by the filter) | 0 |
| Retatrutide title | Shopify “Reta GLP”; site title RT GLP | RT GLP, Shopify title in metadata |
| Handles | Suffixed Shopify handles | Canonical site handles |
| Welcome and named codes | 5 codes | 5 promotions |
| COA batches from `src/lib/coa.ts` | 17 | 17 |
| Inventory quantities | Not in the public feed | `manage_inventory: false`, metadata `inventory_status=unverified_public_catalogue` |
| Customers | Not readable | 0 migrated |
| Orders | Not readable | 0 migrated. One sandbox dev order exists and is not a Shopify order |

## Variant notes

- SS-31 10mg (`ORP-SS31-10MG`, £44) is in Shopify and is now a Medusa variant. It was absent from the hardcoded product list.
- BPC-157 / TB-500 and KLOW keep their blend labels (`20mg blend`, `80mg blend`).
- Prices are major GBP units, matching Shopify (RT GLP 10mg = 45).

## Attribution rules tested on fixtures

| Fixture | Result |
| --- | --- |
| ORP-only order | import |
| Order with an ORP line and a Pondok Peptides line | flag-ambiguous, not imported |
| UKPeptideLabs-only order | skip |
| Customer with only ORP orders | import, `needs_activation` |
| Customer on a mixed order | flag-ambiguous |
| Customer with no ORP orders | skip |
| Non-`ORP-` inventory row | skip |

Unit tests: `node --test packages/config/shipping.test.mjs migration/shopify/filter.test.mjs` — 5 passed.

## Shipping checked against the running server

| Basket | Destination | Quoted |
| --- | --- | --- |
| Bacteriostatic water 3mL, £6 | GB Express | £3.99 |
| Bacteriostatic water 3mL, £6 | GB Standard | £5.99 |
| RT GLP 10mg, £45 | GB Express | £0.00 |
| Bacteriostatic water, £6 | US | £15.00 |
| Any | Norway | Address update rejected (country not on the region) |

Sandbox order `order_01M641XZMRHNGAE33Z8TXQSZSD`: goods £6.00, `OXFORDWELCOME10` −£0.60, shipping £3.99, total £9.39. No tax line. Receipt appended to the local outbox only.

## 12 November 2026 delta sync

Read-only Shopify Admin pull (MCP; no Admin token is stored in this environment). Idempotent upsert into Medusa. No Shopify writes, no database drop, no customer emails sent (local outbox only; subscriber welcome events suppressed).

| Check | Shopify (ORP / store) | Medusa after sync |
| --- | --- | --- |
| Products | 47 active ORP + 1 draft Semaglutide (`semaglutide-2`) | 47 published, 0 Semaglutide |
| Variants | 66 ORP (plus 1 draft Semaglutide variant, not imported) | 66 |
| Customers (ORP-attributed) | Store-wide 570; ORP = order-linked or `newsletter` tag | 444 total, 404 with a Shopify id (+13 new) |
| Orders (ORP-only) | 247 (233 previously + 14 new since 4 Nov; 0 mixed-vendor in the delta) | 247 Shopify-linked (278 including staging/sandbox) |
| Order revenue (ORP `totalPrice`) | £19,625.46 | £19,625.46 (`shopify_total`); current remaining £19,564.51 |
| Last ORP order | #PP313116, 11 Nov 2026 14:42 London, PAID / UNFULFILLED, £45.00 | same |
| Discounts | Welcome 10% (17 codes), OXFORD15, WELCOMEBACK10, COMEBACK20, BACWATER2OFF, BACWATER20, abandoned-checkout credits, SAVED10; HALLOWEEN15 automatic 15% expired 2 Nov | All of the above present; HALLOWEEN15 inactive; customer codes remain non-stackable |
| Collections | No ORP collections (Shopify collections are empty/generic) | Existing Research peptides / Laboratory supplies unchanged |
| Gift cards | Could not be read (`read_gift_cards` scope missing) | Not migrated |
| URL redirects in Shopify | None | Storefront 301s for suffixed Shopify handles and Semaglutide → `/shop` |
| Shipping | (Medusa calculated provider; Shopify zones not re-read) | UK Standard Tracked 24 £3.99 free from £12; Express £5.99 free from £20; international £15; no Norway/Russia/Belarus |

Delta applied: 14 new ORP orders created, 26 existing orders replaced with updated fulfilment/tracking, 13 customers created, 12 updated, 7 promotions created, 20 updated.

Cannot be migrated: customer passwords (customers must reset on first login), saved payment methods / Shopify payment tokens, gift card balances (scope denied), Shopify draft Semaglutide (intentionally excluded). Inventory is tracked in Shopify from a ~1,000,000 baseline and is not enabled as Medusa `manage_inventory` (would not produce meaningful stock-outs). Compliant in-vitro descriptions were kept; Shopify body copy was not copied over (health-claim risk).

Cutover-day plan: re-run the same read-only fetch + `ORP_IMPORT_DIR=... ORP_IMPORT_SUPPRESS_EMAIL=1 npx medusa exec ./src/scripts/import-shopify-orp.ts` immediately before switching DNS. Do not delete Shopify.
