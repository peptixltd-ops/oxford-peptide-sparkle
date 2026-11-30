import test from "node:test";
import assert from "node:assert/strict";
import { quoteShipping } from "./shipping.mjs";

test("UK Standard (Royal Mail Tracked 24): £3.99 under £15, free from £15", () => {
  assert.equal(quoteShipping(11.99, "GB", "standard").amount, 3.99);
  assert.equal(quoteShipping(12, "gb", "standard").amount, 3.99);
  assert.equal(quoteShipping(14.99, "GB", "standard").amount, 3.99);
  assert.equal(quoteShipping(15, "GB", "standard").amount, 0);
  assert.equal(quoteShipping(19.99, "GB", "standard").amount, 0);
  assert.equal(quoteShipping(20, "GB", "standard").amount, 0);
});

test("UK Express (priority Royal Mail): £5.99 under £15, free from £15", () => {
  assert.equal(quoteShipping(11.99, "GB", "express").amount, 5.99);
  assert.equal(quoteShipping(12, "GB", "express").amount, 5.99);
  assert.equal(quoteShipping(14.99, "GB", "express").amount, 5.99);
  assert.equal(quoteShipping(15, "GB", "express").amount, 0);
  assert.equal(quoteShipping(19.99, "GB", "express").amount, 0);
  assert.equal(quoteShipping(20, "GB", "express").amount, 0);
});

test("default UK method is Standard", () => {
  assert.equal(quoteShipping(5, "GB").method, "standard");
  assert.equal(quoteShipping(5, "GB").amount, 3.99);
});

test("international is a flat £15 at any value; Norway, Russia and Belarus are refused", () => {
  for (const v of [11.99, 12, 14.99, 15, 19.99, 20]) assert.equal(quoteShipping(v, "US", "express").amount, 15);
  assert.equal(quoteShipping(100, "FR").method, "international");
  assert.throws(() => quoteShipping(20, "NO"), /Norway/);
  assert.throws(() => quoteShipping(20, "RU"), /Russia/);
  assert.throws(() => quoteShipping(20, "BY"), /Belarus/);
});
