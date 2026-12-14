/**
 * READ-ONLY Shopify Admin GraphQL/REST export for the Oxford Medusa import.
 * Never mutates Shopify. Writes snapshots under ORP_IMPORT_DIR/raw (PII, gitignored).
 *
 *   SHOPIFY env is loaded from the backend .env (not printed).
 *   node migration/shopify/fetch-admin.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(process.env.ORP_IMPORT_DIR || "/workspace/orp/import", "raw");
const ENV_FILE = process.env.SHOPIFY_ENV_FILE || "/workspace/orp/medusa/apps/backend/apps/backend/.env";

function loadEnvFile(path) {
  const txt = readFileSync(path, "utf8");
  for (const line of txt.split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!m) continue;
    const key = m[1];
    let val = m[2];
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvFile(ENV_FILE);

const DOMAIN = process.env.SHOPIFY_STORE_DOMAIN || "cqdyni-4v.myshopify.com";
const TOKEN = process.env.SHOPIFY_ADMIN_TOKEN || "";
const VERSION = process.env.SHOPIFY_ADMIN_API_VERSION || "2025-10";
const GQL = `https://${DOMAIN}/admin/api/${VERSION}/graphql.json`;
const REST = `https://${DOMAIN}/admin/api/${VERSION}`;

if (!TOKEN) {
  console.error("SHOPIFY_ADMIN_TOKEN is not set; cannot fetch.");
  process.exit(2);
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function graphql(query, variables = {}, attempt = 0) {
  const res = await fetch(GQL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": TOKEN,
      Accept: "application/json",
    },
    body: JSON.stringify({ query, variables }),
  });
  if (res.status === 429 || res.status === 503) {
    if (attempt > 8) throw new Error(`Shopify throttled after retries (${res.status})`);
    const wait = Number(res.headers.get("Retry-After") || 2) * 1000 * (attempt + 1);
    await sleep(Math.min(wait, 20000));
    return graphql(query, variables, attempt + 1);
  }
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Shopify GraphQL HTTP ${res.status}: ${text.slice(0, 400)}`);
  }
  const body = await res.json();
  if (body.errors?.length) {
    const throttled = body.errors.some((e) => /throttl|rate limit/i.test(e.message || ""));
    if (throttled && attempt <= 8) {
      await sleep(1500 * (attempt + 1));
      return graphql(query, variables, attempt + 1);
    }
    throw new Error(`Shopify GraphQL errors: ${JSON.stringify(body.errors).slice(0, 800)}`);
  }
  const avail = body.extensions?.cost?.throttleStatus?.currentlyAvailable;
  if (typeof avail === "number" && avail < 200) await sleep(800);
  return body.data;
}

async function restGet(path, attempt = 0) {
  const res = await fetch(`${REST}${path}`, {
    headers: { "X-Shopify-Access-Token": TOKEN, Accept: "application/json" },
  });
  if (res.status === 429 && attempt <= 8) {
    await sleep(Number(res.headers.get("Retry-After") || 2) * 1000);
    return restGet(path, attempt + 1);
  }
  if (!res.ok) throw new Error(`Shopify REST ${res.status} ${path}`);
  return res.json();
}

async function paginate(connectionQuery, root, pageSize, extraVars = {}) {
  const nodes = [];
  let cursor = null;
  let guard = 0;
  while (true) {
    const data = await graphql(connectionQuery, { cursor, pageSize, ...extraVars });
    const conn = root.split(".").reduce((acc, k) => acc?.[k], data);
    if (!conn) throw new Error(`Missing connection ${root}`);
    nodes.push(...(conn.nodes || []));
    guard++;
    if (!conn.pageInfo?.hasNextPage || !conn.pageInfo.endCursor || guard > 500) break;
    cursor = conn.pageInfo.endCursor;
  }
  return nodes;
}

const MONEY = `shopMoney { amount currencyCode }`;

const ORDERS_QUERY = `
  query OrpOrders($cursor: String, $pageSize: Int!) {
    orders(first: $pageSize, after: $cursor, sortKey: CREATED_AT, reverse: false) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id name createdAt processedAt cancelledAt cancelReason closedAt
        email phone note tags sourceName test
        app { name }
        displayFinancialStatus displayFulfillmentStatus
        currencyCode taxesIncluded discountCodes
        subtotalPriceSet { ${MONEY} }
        totalDiscountsSet { ${MONEY} }
        totalShippingPriceSet { ${MONEY} }
        totalTaxSet { ${MONEY} }
        totalPriceSet { ${MONEY} }
        currentTotalPriceSet { ${MONEY} }
        totalRefundedSet { ${MONEY} }
        customer { id }
        shippingAddress { firstName lastName company address1 address2 city province zip countryCodeV2 phone }
        billingAddress { firstName lastName company address1 address2 city province zip countryCodeV2 phone }
        shippingLines(first: 20) {
          nodes { title code originalPriceSet { ${MONEY} } discountedPriceSet { ${MONEY} } }
        }
        taxLines { title rate priceSet { ${MONEY} } }
        fulfillments { status createdAt trackingInfo { number url company } }
        lineItems(first: 50) {
          nodes {
            title variantTitle sku vendor quantity
            product { handle }
            originalUnitPriceSet { ${MONEY} }
            discountedTotalSet { ${MONEY} }
            totalDiscountSet { ${MONEY} }
            taxLines { title rate priceSet { ${MONEY} } }
          }
        }
      }
    }
  }
`;

const CUSTOMERS_QUERY = `
  query OrpCustomers($cursor: String, $pageSize: Int!) {
    customers(first: $pageSize, after: $cursor, sortKey: CREATED_AT) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id firstName lastName createdAt updatedAt note tags state
        verifiedEmail taxExempt numberOfOrders
        amountSpent { amount currencyCode }
        defaultEmailAddress { emailAddress marketingState marketingOptInLevel marketingUpdatedAt }
        defaultPhoneNumber { phoneNumber }
        defaultAddress { id }
        addressesV2(first: 20) {
          nodes { id firstName lastName company address1 address2 city province zip countryCodeV2 phone }
        }
      }
    }
  }
`;

const CUSTOMER_META_QUERY = `
  query OrpCustomerMeta($cursor: String, $pageSize: Int!) {
    customers(first: $pageSize, after: $cursor) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id tags
        metafields(first: 20, namespace: "custom") {
          nodes { namespace key value }
        }
      }
    }
  }
`;

const DISCOUNTS_QUERY = `
  query OrpDiscounts($cursor: String, $pageSize: Int!) {
    giftCardsCount { count }
    discountNodes(first: $pageSize, after: $cursor) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id
        discount {
          __typename
          ... on DiscountCodeBasic {
            title status startsAt endsAt usageLimit appliesOncePerCustomer asyncUsageCount
            codes(first: 50) { nodes { code } }
            codesCount { count }
            customerGets {
              value {
                __typename
                ... on DiscountPercentage { percentage }
                ... on DiscountAmount { amount { amount currencyCode } appliesOnEachItem }
              }
              items {
                __typename
                ... on AllDiscountItems { allItems }
                ... on DiscountProducts { products(first: 20) { nodes { id handle vendor } } }
              }
            }
            minimumRequirement {
              __typename
              ... on DiscountMinimumSubtotal { greaterThanOrEqualToSubtotal { amount currencyCode } }
              ... on DiscountMinimumQuantity { greaterThanOrEqualToQuantity }
            }
          }
          ... on DiscountCodeFreeShipping {
            title status startsAt endsAt usageLimit appliesOncePerCustomer asyncUsageCount
            codes(first: 20) { nodes { code } }
            codesCount { count }
          }
          ... on DiscountAutomaticBasic {
            title status startsAt endsAt asyncUsageCount
            customerGets {
              value {
                __typename
                ... on DiscountPercentage { percentage }
                ... on DiscountAmount { amount { amount currencyCode } appliesOnEachItem }
              }
              items { __typename ... on AllDiscountItems { allItems } }
            }
          }
          ... on DiscountAutomaticFreeShipping {
            title status startsAt endsAt
          }
        }
      }
    }
  }
`;

const PRODUCTS_QUERY = `
  query OrpProducts($cursor: String, $pageSize: Int!) {
    products(first: $pageSize, after: $cursor, query: "vendor:\\"Oxford Research Peptides\\"") {
      pageInfo { hasNextPage endCursor }
      nodes {
        id handle title vendor status publishedAt descriptionHtml
        featuredImage { url altText }
        images(first: 20) { nodes { url altText } }
        collections(first: 20) { nodes { id handle title } }
        variants(first: 50) {
          nodes {
            id sku title price compareAtPrice inventoryQuantity inventoryPolicy
            selectedOptions { name value }
            inventoryItem { id tracked }
          }
        }
      }
    }
  }
`;

const COLLECTIONS_QUERY = `
  query OrpCollections($cursor: String, $pageSize: Int!) {
    collections(first: $pageSize, after: $cursor) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id handle title description
        products(first: 100) { nodes { id handle vendor } }
      }
    }
  }
`;

const REDIRECTS_QUERY = `
  query OrpRedirects($cursor: String, $pageSize: Int!) {
    urlRedirects(first: $pageSize, after: $cursor) {
      pageInfo { hasNextPage endCursor }
      nodes { id path target }
    }
  }
`;

const GIFTCARDS_QUERY = `
  query OrpGiftCards($cursor: String, $pageSize: Int!) {
    giftCards(first: $pageSize, after: $cursor) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id createdAt expiresOn enabled
        initialValue { amount currencyCode }
        balance { amount currencyCode }
        note
        customer { id }
      }
    }
  }
`;

function welcomeCodesFromDiscounts(discountNodes) {
  const out = {};
  for (const n of discountNodes) {
    const d = n.discount || {};
    if (d.__typename !== "DiscountCodeBasic") continue;
    if (!/Welcome 10%/i.test(d.title || "")) continue;
    for (const c of d.codes?.nodes || []) {
      if (c.code) out[c.code] = d.asyncUsageCount ?? 0;
    }
  }
  return out;
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const summary = { at: new Date().toISOString(), domain: DOMAIN, version: VERSION, writes: {} };

  console.error("fetching products…");
  const products = await paginate(PRODUCTS_QUERY, "products", 50);
  writeFileSync(resolve(OUT, "products.json"), JSON.stringify(products));
  summary.writes.products = products.length;

  console.error("fetching collections…");
  const collections = await paginate(COLLECTIONS_QUERY, "collections", 50);
  writeFileSync(resolve(OUT, "collections.json"), JSON.stringify(collections));
  summary.writes.collections = collections.length;

  console.error("fetching discounts…");
  // giftCardsCount is a sibling of discountNodes; paginate only the connection.
  const discountNodes = [];
  let giftCardsCount = null;
  let cursor = null, guard = 0;
  while (true) {
    const data = await graphql(DISCOUNTS_QUERY, { cursor, pageSize: 50 });
    if (giftCardsCount == null) giftCardsCount = data.giftCardsCount?.count ?? data.giftCardsCount ?? 0;
    const conn = data.discountNodes;
    discountNodes.push(...(conn.nodes || []));
    guard++;
    if (!conn.pageInfo?.hasNextPage || !conn.pageInfo.endCursor || guard > 50) break;
    cursor = conn.pageInfo.endCursor;
  }
  writeFileSync(resolve(OUT, "discounts.json"), JSON.stringify({ giftCardsCount, discountNodes: { nodes: discountNodes } }));
  summary.writes.discounts = discountNodes.length;
  const welcome = welcomeCodesFromDiscounts(discountNodes);
  writeFileSync(resolve(OUT, "welcome-codes.json"), JSON.stringify(welcome));
  summary.writes.welcomeCodes = Object.keys(welcome).length;

  console.error("fetching gift cards…");
  let giftCards = [];
  try {
    giftCards = await paginate(GIFTCARDS_QUERY, "giftCards", 50);
  } catch (e) {
    summary.giftCardsError = String(e.message || e).slice(0, 300);
  }
  writeFileSync(resolve(OUT, "gift-cards.json"), JSON.stringify(giftCards));
  summary.writes.giftCards = giftCards.length;

  console.error("fetching redirects…");
  const redirects = await paginate(REDIRECTS_QUERY, "urlRedirects", 100);
  writeFileSync(resolve(OUT, "redirects.json"), JSON.stringify(redirects));
  summary.writes.redirects = redirects.length;

  console.error("fetching shipping zones (REST)…");
  let shippingZones = [];
  try {
    const sz = await restGet("/shipping_zones.json");
    shippingZones = sz.shipping_zones || [];
  } catch (e) {
    summary.shippingZonesError = String(e.message || e).slice(0, 300);
  }
  writeFileSync(resolve(OUT, "shipping-zones.json"), JSON.stringify(shippingZones));
  summary.writes.shippingZones = shippingZones.length;

  console.error("fetching customers…");
  const customers = await paginate(CUSTOMERS_QUERY, "customers", 50);
  writeFileSync(resolve(OUT, "customers.json"), JSON.stringify(customers));
  summary.writes.customers = customers.length;

  console.error("fetching customer metafields…");
  const customerMetafields = await paginate(CUSTOMER_META_QUERY, "customers", 50);
  writeFileSync(resolve(OUT, "customer-metafields.json"), JSON.stringify(customerMetafields));
  summary.writes.customerMetafields = customerMetafields.length;

  console.error("fetching orders…");
  const orders = await paginate(ORDERS_QUERY, "orders", 25);
  writeFileSync(resolve(OUT, "orders.json"), JSON.stringify(orders));
  summary.writes.orders = orders.length;

  writeFileSync(resolve(here, "logs/fetch-admin-summary.json"), JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
