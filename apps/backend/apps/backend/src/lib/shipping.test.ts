import test from "node:test"
import assert from "node:assert/strict"
import { quoteShipping } from "./shipping"
import { niftiPayShipping } from "../../../../../storefront/lib/niftipay-shipping"

const cases: Array<[number, string, number, number]> = [
  [11.99, "standard", 3.99, 3.99], [12, "standard", 0, 0], [19.99, "standard", 0, 0], [20, "standard", 0, 0],
  [11.99, "express", 5.99, 5.99], [12, "express", 5.99, 5.99], [19.99, "express", 5.99, 5.99], [20, "express", 0, 0],
]
test("backend quote and storefront preview agree on UK thresholds", () => {
  for (const [sub, m, backend, preview] of cases) {
    assert.equal(quoteShipping(sub, "GB", m).amount, backend, `backend ${m} £${sub}`)
    assert.equal(niftiPayShipping(sub, "GB", m as "standard" | "express"), preview, `storefront ${m} £${sub}`)
  }
  assert.equal(quoteShipping(5, "GB").method, "standard")
  assert.equal(quoteShipping(20, "US", "express").amount, 15)
})
