import test from "node:test"
import assert from "node:assert/strict"
import { quoteShipping } from "./shipping"
import { niftiPayShipping } from "../../../../../storefront/lib/niftipay-shipping"

const cases: Array<[number, string, number, number]> = [
  [11.99, "standard", 3.99, 3.99], [12, "standard", 3.99, 3.99], [14.99, "standard", 3.99, 3.99], [15, "standard", 0, 0], [20, "standard", 0, 0],
  [11.99, "express", 5.99, 5.99], [12, "express", 5.99, 5.99], [14.99, "express", 5.99, 5.99], [15, "express", 0, 0], [20, "express", 0, 0],
]
test("backend quote and storefront preview agree on UK thresholds", () => {
  for (const [sub, m, backend, preview] of cases) {
    assert.equal(quoteShipping(sub, "GB", m).amount, backend, `backend ${m} £${sub}`)
    assert.equal(niftiPayShipping(sub, "GB", m as "standard" | "express"), preview, `storefront ${m} £${sub}`)
  }
  assert.equal(quoteShipping(5, "GB").method, "standard")
  assert.equal(quoteShipping(20, "US", "express").amount, 15)
})

test("public promo: UK Standard is £4.99 below £15, free from £15; Express also free from £15", () => {
  const promo = { publicPromo: true }
  assert.equal(quoteShipping(14.99, "GB", "standard", promo).amount, 4.99)
  assert.equal(quoteShipping(15, "GB", "standard", promo).amount, 0)
  assert.equal(quoteShipping(35, "GB", "standard", promo).amount, 0)
  assert.equal(quoteShipping(14.99, "GB", "express", promo).amount, 5.99)
  assert.equal(quoteShipping(15, "GB", "express", promo).amount, 0)
  assert.equal(quoteShipping(35, "US", "standard", promo).amount, 15)
  assert.equal(niftiPayShipping(14.99, "GB", "standard", promo), 4.99)
  assert.equal(niftiPayShipping(15, "GB", "standard", promo), 0)
  assert.equal(niftiPayShipping(15, "GB", "express", promo), 0)
})
