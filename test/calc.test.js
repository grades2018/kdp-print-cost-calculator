const test = require("node:test");
const assert = require("node:assert");
const K = require("../calc.js");

// Worked examples from the KDP "Paperback Printing Cost" help page.
test("300 page black ink regular, Amazon.com = 4.60 USD", () => {
  assert.strictEqual(K.printingCost({ market: "US", ink: "black", pages: 300, large: false }).cost, 4.6);
});
test("55 page black ink regular, Amazon.co.uk = 1.93 GBP", () => {
  assert.strictEqual(K.printingCost({ market: "UK", ink: "black", pages: 55, large: false }).cost, 1.93);
});
test("150 page standard color regular, Amazon.de = 4.35 EUR", () => {
  assert.strictEqual(K.printingCost({ market: "EU", ink: "standard", pages: 150, large: false }).cost, 4.35);
});
test("600 page standard color regular, Amazon.ca = 23.46 CAD", () => {
  assert.strictEqual(K.printingCost({ market: "CA", ink: "standard", pages: 600, large: false }).cost, 23.46);
});
test("50 page premium color large, Amazon.com.au = 7.42 AUD", () => {
  assert.strictEqual(K.printingCost({ market: "AU", ink: "premium", pages: 50, large: true }).cost, 7.42);
});
// Worked example from the KDP "Paperback Royalty" help page.
test("$15, 333 pages black regular US: royalty 4.00", () => {
  const r = K.calculate({ market: "US", ink: "black", pages: 333, large: false, price: 15 });
  assert.strictEqual(r.printingCost, 5);
  assert.strictEqual(r.rate, 0.6);
  assert.strictEqual(r.royalty, 4);
});
test("short book tiers and AU 108 page boundary", () => {
  assert.strictEqual(K.printingCost({ market: "US", ink: "black", pages: 110 }).cost, 2.3);
  assert.strictEqual(K.printingCost({ market: "US", ink: "black", pages: 112 }).cost, 2.34);
  assert.strictEqual(K.printingCost({ market: "AU", ink: "black", pages: 108 }).cost, 4.74);
  assert.strictEqual(K.printingCost({ market: "AU", ink: "black", pages: 110 }).cost, 4.84);
  assert.strictEqual(K.printingCost({ market: "US", ink: "groundwood", pages: 112 }).cost, 2.23);
  assert.strictEqual(K.printingCost({ market: "US", ink: "premium", pages: 40, large: true }).cost, 4.2);
});
test("rate band and minimum list price", () => {
  assert.strictEqual(K.royaltyRate("US", 9.98), 0.5);
  assert.strictEqual(K.royaltyRate("US", 9.99), 0.6);
  assert.strictEqual(K.minListPrice("US", 4.6), 9.2);   // 50% band
  assert.strictEqual(K.minListPrice("US", 5.5), 9.99);  // gap: neither band reachable lower
  assert.strictEqual(K.minListPrice("US", 7.0), 11.67); // 60% band
  const low = K.calculate({ market: "US", ink: "black", pages: 300, price: 9 });
  assert.strictEqual(low.rate, 0.5);
  assert.strictEqual(low.royalty, -0.1);
  assert.ok(low.warnings.some(w => w.includes("below the KDP minimum")));
});
test("invalid combinations", () => {
  assert.strictEqual(K.printingCost({ market: "AU", ink: "standard", pages: 200 }).ok, false);
  assert.strictEqual(K.printingCost({ market: "US", ink: "standard", pages: 60 }).ok, false);
  assert.strictEqual(K.printingCost({ market: "US", ink: "black", pages: 900 }).ok, false);
  assert.strictEqual(K.isLargeTrim(6, 9), false);
  assert.strictEqual(K.isLargeTrim(7, 10), true);
  assert.strictEqual(K.isLargeTrim(6.14, 9.21), true);
});
