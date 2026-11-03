import test from "node:test";
import assert from "node:assert/strict";
import { quoteShipping } from "./shipping.mjs";

test("UK Standard (Royal Mail Tracked 24) is £3.99 under £12 and free from £12", () => {
  assert.equal(quoteShipping(11.99, "GB", "standard").amount, 3.99);
  assert.equal(quoteShipping(12, "gb", "standard").amount, 0);
  assert.equal(quoteShipping(40, "GB", "standard").amount, 0);
});

test("UK Express is £5.99 under £12", () => {
  assert.equal(quoteShipping(5, "GB", "express").amount, 5.99);
  assert.equal(quoteShipping(11.99, "GB", "express").amount, 5.99);
});

test("default UK method is Standard", () => {
  assert.equal(quoteShipping(5, "GB").amount, 3.99);
});

test("international is a flat £15 and Norway, Russia and Belarus are refused", () => {
  assert.equal(quoteShipping(100, "US", "express").amount, 15);
  assert.equal(quoteShipping(100, "FR").method, "international");
  assert.throws(() => quoteShipping(20, "NO"), /Norway/);
  assert.throws(() => quoteShipping(20, "RU"), /Russia/);
  assert.throws(() => quoteShipping(20, "BY"), /Belarus/);
});
