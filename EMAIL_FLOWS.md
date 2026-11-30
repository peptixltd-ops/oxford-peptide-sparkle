# Email flows (Shopify Flow / Shopify Email → Medusa)

Source of truth: `/workspace/orp/flows/shopify_flows_live.md` (live flows captured 2026-11-04).
Previews: `/workspace/orp/flows/medusa_previews/` (HTML + PNG + TXT, `INDEX.md`).

## What runs where
| Flow | Trigger in Medusa | Timing / conditions (copied from Shopify) | Code |
|---|---|---|---|
| Welcome | `newsletter.subscribed` (emitted by `POST /store/newsletter` for new or re-opted-in emails) | skipped when `source = "checkout"` | OXFORDWELCOME10 (apply link) |
| Abandoned checkout 1–5 | job `email-flows` (every 5 min) | cart with email + shipping address, not completed; 20 min, 3 h, 6 h, 24 h, 72 h after last cart activity; total > 0; stops if the email placed an order or started a newer checkout; ≥1 item in stock | email 4 SAVED10 (shown "Saved10"), email 5 COMEBACK20 |
| Abandoned cart | job | cart with items, no checkout started; 4 h; no newer cart, no order; no abandonment email in 14 days; ≥1 item in stock | – |
| Post-purchase | job | 25 days after order (not cancelled) | WELCOMEBACK10 |
| Win-back | job | 60 days after order, only if the email has exactly 1 order | OXFORD15 |
| Order confirmation + staff copy to info@ | `order.placed` | skipped for imported orders (`notifications_disabled`) | – |
| Shipping confirmation | `shipment.created` | Royal Mail tracking link | – |
| Refund | `payment.refunded` | – | – |
| Password reset / account activation | `auth.password_reset` (`metadata.purpose = "activate"` → activation copy) | – | – |
| Admin invite | `invite.created`, `invite.resent` | – | – |

* Every send is claimed in `email_send` (unique key, e.g. `abandoned_checkout:<cart>:3`) before delivery, so nothing goes twice; failed sends retry up to 3 times.
* Marketing emails (welcome, abandoned cart, day 25, day 60) need consent: newsletter subscriber or imported Shopify `email_marketing_state = SUBSCRIBED`, and not in `email_suppression` / not `UNSUBSCRIBED`. They carry an unsubscribe link (`/email/unsubscribe`, HMAC-signed) and RFC 8058 one-click `List-Unsubscribe` headers.
* Abandoned **checkout** reminders (steps 1–5, including Saved10 / COMEBACK20) are sent to anyone who entered an email at checkout (cart has email + shipping address, not completed). They do **not** require a newsletter signup and never auto-subscribe anyone (`email_marketing_state` is left untouched). They still honour `email_suppression` and `UNSUBSCRIBED`, use `sendOnce`, skip anyone who later ordered, and include the same unsubscribe link plus the footer note “You are receiving this because you started a checkout…”. A separate cutover marker `meta:abandoned_open_since` (or `ABANDONED_OPEN_SINCE`) means only carts **created after deploy** get this open gate — older skipped baskets are not mailed retroactively.
* Flows ignore carts/orders before `EMAIL_FLOWS_SINCE` (default: first job run) so the original cutover cannot email historic Shopify customers.
* Codes: `npx medusa exec ./src/scripts/ensure-flow-discounts.ts` (idempotent). One code per cart is enforced by middleware on `POST /store/carts/:id/promotions`.
* Footer address: **131a Movers Lane, Barking, Essex, IG11 7UQ** (live site footer, /terms, /contact). The Bethell Avenue address is not used.

## Provider
`medusa-config.ts` loads `resend-notification` when `RESEND_API_KEY` is set, otherwise `test-notification` (writes `data/email-outbox.jsonl` + `data/email-outbox-html/*.html`; nothing is sent). On staging also set `EMAIL_ALLOWED_RECIPIENTS` before adding a key.

## Going live (Resend)
1. Create a Resend account, add domain `oxfordresearchpeptides.com` (region eu-west-1 recommended).
2. Add the DNS records Resend shows (values are per account):
   * DKIM: TXT `resend._domainkey` → `p=…`
   * Bounce/return-path subdomain `send`: MX `send` → `feedback-smtp.eu-west-1.amazonses.com` (priority 10) and TXT `send` → `v=spf1 include:amazonses.com ~all`
   * DMARC (currently not confirmed in Shopify): TXT `_dmarc` → `v=DMARC1; p=none; rua=mailto:info@oxfordresearchpeptides.com` (tighten to `quarantine` after a few weeks of clean reports).
   * Keep the existing Shopify DKIM/SPF records until Shopify Email is switched off.
3. Set `RESEND_API_KEY`, `BACKEND_PUBLIC_URL`, `STOREFRONT_URL`, `UNSUBSCRIBE_SECRET` in production env; restart.
4. Turn off the Shopify Flow workflows and Shopify Email automations at cutover so customers don't get both.

## Commands
```
npx medusa exec ./src/scripts/render-email-previews.ts      # EMAIL_PREVIEW_DIR=/workspace/orp/flows/medusa_previews
python3 ../../../../scripts/email-previews-png.py            # PNGs
npx medusa exec ./src/scripts/test-email-flows.ts           # staging trigger test (example.com recipients, sandbox payments)
```
