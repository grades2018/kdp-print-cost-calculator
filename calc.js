/* KDP paperback printing cost and royalty calculator.
 * Rates from the KDP help pages "Paperback Printing Cost" (G201834340)
 * and "Paperback Royalty" (G201834330), checked 2026-11-29.
 * Format per cell: [fixed, perPage]. Regular trim first, large trim second.
 */
(function (root) {
  "use strict";

  var MARKETS = {
    US: { label: "Amazon.com (USD)", cur: "USD", r50max: 9.98, r60min: 9.99, maxPrice: 250, dec: 2 },
    UK: { label: "Amazon.co.uk (GBP)", cur: "GBP", r50max: 7.98, r60min: 7.99, maxPrice: 250, dec: 2 },
    EU: { label: "Amazon.de / .fr / .es / .it / .nl / .ie / .com.be (EUR)", cur: "EUR", r50max: 9.98, r60min: 9.99, maxPrice: 250, dec: 2 },
    CA: { label: "Amazon.ca (CAD)", cur: "CAD", r50max: 13.98, r60min: 13.99, maxPrice: 350, dec: 2 },
    AU: { label: "Amazon.com.au (AUD)", cur: "AUD", r50max: 13.98, r60min: 13.99, maxPrice: 350, dec: 2 },
    JP: { label: "Amazon.co.jp (JPY)", cur: "JPY", r50max: 999, r60min: 1000, maxPrice: 30000, dec: 0 },
    PL: { label: "Amazon.pl (PLN)", cur: "PLN", r50max: 39, r60min: 40, maxPrice: 1200, dec: 2 },
    SE: { label: "Amazon.se (SEK)", cur: "SEK", r50max: 109, r60min: 110, maxPrice: 2500, dec: 2 }
  };

  // Each ink type: page limits, the last page count that only pays the fixed
  // short-book cost (per marketplace when it differs), the short-book fixed
  // cost table and the long-book fixed + per-page table.
  var INKS = {
    black: {
      label: "Black ink, white or cream paper",
      minPages: 24, maxPages: 828,
      shortMax: { _: 110, AU: 108 },
      short: { US: [2.30, 2.84], CA: [2.99, 3.53], UK: [1.93, 2.15], EU: [2.05, 2.48], PL: [9.58, 11.61], SE: [22.84, 27.67], AU: [4.74, 5.28], JP: [422, 530] },
      long: {
        US: [[1.00, 0.012], [1.00, 0.017]], CA: [[1.26, 0.016], [1.26, 0.021]], UK: [[0.85, 0.010], [0.85, 0.012]],
        EU: [[0.75, 0.012], [0.75, 0.016]], PL: [[3.51, 0.056], [3.51, 0.075]], SE: [[8.37, 0.134], [8.37, 0.179]],
        AU: [[2.42, 0.022], [2.42, 0.027]], JP: [[206, 2], [206, 3]]
      }
    },
    groundwood: {
      label: "Black ink, groundwood paper",
      minPages: 24, maxPages: 828,
      shortMax: { _: 112 },
      short: { US: [2.23, 2.75], CA: [2.90, 3.42], UK: [1.88, 2.08], EU: [1.98, 2.39], PL: [9.26, 11.21], SE: [22.12, 26.74], AU: [4.62, 5.14], JP: [411.20, 513.80] },
      long: {
        US: [[1.00, 0.0114], [1.00, 0.0162]], CA: [[1.26, 0.0152], [1.26, 0.0200]], UK: [[0.85, 0.0095], [0.85, 0.0114]],
        EU: [[0.75, 0.0114], [0.75, 0.0152]], PL: [[3.51, 0.0532], [3.51, 0.0713]], SE: [[8.37, 0.1273], [8.37, 0.1701]],
        AU: [[2.42, 0.0209], [2.42, 0.0257]], JP: [[206, 1.9], [206, 2.85]]
      }
    },
    premium: {
      label: "Premium color ink",
      minPages: 24, maxPages: 828,
      shortMax: { _: 40 },
      short: { US: [3.60, 4.20], CA: [4.66, 5.26], UK: [2.59, 3.24], EU: [2.85, 3.61], PL: [12.86, 15.32], SE: [30.65, 36.51], AU: [5.82, 6.42], JP: [475, 475] },
      long: {
        US: [[1.00, 0.065], [1.00, 0.08]], CA: [[1.26, 0.085], [1.26, 0.10]], UK: [[0.85, 0.0435], [0.85, 0.0598]],
        EU: [[0.75, 0.0525], [0.75, 0.0715]], PL: [[3.51, 0.267], [3.51, 0.337]], SE: [[8.37, 0.636], [8.37, 0.804]],
        AU: [[2.42, 0.085], [2.42, 0.100]], JP: [[206, 4], [206, 5]]
      }
    },
    standard: {
      label: "Standard color ink",
      minPages: 72, maxPages: 600,
      shortMax: { _: 0 },
      short: {},
      long: {
        US: [[1.00, 0.0255], [1.00, 0.0402]], CA: [[1.26, 0.037], [1.26, 0.052]], UK: [[0.85, 0.020], [0.85, 0.027]],
        EU: [[0.75, 0.024], [0.75, 0.035]], PL: [[3.51, 0.112], [3.51, 0.164]], SE: [[8.37, 0.268], [8.37, 0.3691]],
        JP: [[206, 3.5], [206, 4.5]]
      }
    }
  };

  function round(x, dec) { var f = Math.pow(10, dec); return Math.round((x + 1e-9) * f) / f; }
  function ceilTo(x, dec) { var f = Math.pow(10, dec); return Math.ceil(x * f - 1e-9) / f; }

  // KDP: large trim = wider than 6.12 in or taller than 9 in.
  function isLargeTrim(widthIn, heightIn) { return Number(widthIn) > 6.12 || Number(heightIn) > 9; }

  function printingCost(o) {
    var m = o.market, ink = INKS[o.ink], pages = Math.round(Number(o.pages)), t = o.large ? 1 : 0;
    var market = MARKETS[m];
    if (!market || !ink) return { ok: false, error: "Unknown marketplace or ink type." };
    if (!(pages > 0)) return { ok: false, error: "Enter a page count." };
    if (!ink.long[m]) return { ok: false, error: ink.label + " is not offered on " + market.label + "." };
    if (pages < ink.minPages || pages > ink.maxPages)
      return { ok: false, error: ink.label + " needs " + ink.minPages + " to " + ink.maxPages + " pages." };
    var shortMax = ink.shortMax[m] != null ? ink.shortMax[m] : ink.shortMax._;
    var fixed, perPage;
    if (pages <= shortMax) { fixed = ink.short[m][t]; perPage = 0; }
    else { fixed = ink.long[m][t][0]; perPage = ink.long[m][t][1]; }
    var cost = round(fixed + pages * perPage, 2);
    return { ok: true, cost: cost, fixed: fixed, perPage: perPage, pages: pages, currency: market.cur };
  }

  function royaltyRate(market, price) { return Number(price) >= MARKETS[market].r60min ? 0.6 : 0.5; }

  // Lowest list price KDP accepts: printing cost / royalty rate, taking into
  // account which rate band that price falls in.
  function minListPrice(market, cost) {
    var mk = MARKETS[market], d = mk.dec;
    var at60 = ceilTo(cost / 0.6, d), at50 = ceilTo(cost / 0.5, d);
    if (at50 <= mk.r50max) return at50;
    if (at60 >= mk.r60min) return at60;
    return mk.r60min;
  }

  function calculate(o) {
    var pc = printingCost(o);
    if (!pc.ok) return pc;
    var mk = MARKETS[o.market], warnings = [];
    var minPrice = minListPrice(o.market, pc.cost);
    var res = { ok: true, currency: mk.cur, printingCost: pc.cost, fixed: pc.fixed, perPage: pc.perPage,
      minListPrice: minPrice, maxListPrice: mk.maxPrice, warnings: warnings };
    if (pc.pages % 2 === 1) warnings.push("Page counts are usually even; KDP counts every page of the interior PDF.");
    var price = Number(o.price);
    if (o.price !== undefined && o.price !== "" && price > 0) {
      var rate = royaltyRate(o.market, price);
      res.price = price;
      res.rate = rate;
      res.royalty = round(rate * price - pc.cost, mk.dec);
      if (price < minPrice) warnings.push("List price is below the KDP minimum of " + minPrice + " " + mk.cur + ".");
      if (price > mk.maxPrice) warnings.push("List price is above the KDP maximum of " + mk.maxPrice + " " + mk.cur + ".");
      if (rate === 0.5) warnings.push("Prices at or below " + mk.r50max + " " + mk.cur + " earn the 50% rate; " + mk.r60min + " or more earns 60%.");
    }
    return res;
  }

  var api = { MARKETS: MARKETS, INKS: INKS, isLargeTrim: isLargeTrim, printingCost: printingCost,
    royaltyRate: royaltyRate, minListPrice: minListPrice, calculate: calculate };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.KdpCalc = api;
})(this);
