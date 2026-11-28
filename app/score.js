// The deal signal: one function scores every deal on the board from its own fields, so no deal is ever
// special-cased and any shopper can recompute any score by hand from the numbers on its card.
//
//   score = depth points + cash points + evidence points
//
// - Depth points (0-55): the discount itself, 55 * min(% off, 70) / 70. A 70% cut earns full depth points;
//   beyond that the percentage stops mattering more than the product does.
// - Cash points (0-30): the dollars saved, on a log scale, 30 * log10(saved + 1) / log10(401). Saving $400
//   earns full cash points; the log keeps a $20 saving on a $30 item worth real points beside it, while a
//   $1,700 saving on a giant TV cannot run away with the board on dollars alone.
// - Evidence points (5, 10 or 15): the deal's `heat`, set when the deal was checked. 15 when a deals source
//   calls the price a record or new low, 10 when it is a headline pick in the Black Friday roundups, 5 for a
//   solid checked deal with no low-price claim behind it.
//
// Verdicts: 75+ Exceptional, 58-74 Strong deal, 42-57 Fair deal, under 42 Modest. The tiers are deliberately
// hard at the top: a 9% cut on a game console scores Modest even when every roundup loves it, because the
// signal's job is to say what the discount is worth, not how famous the product is.

// The formula's numbers, named once so the code below reads like the explanation above.
const DEPTH_MAX_PTS = 55; // depth points on offer
const DEPTH_FULL_PCT = 70; // % off that earns full depth points
const CASH_MAX_PTS = 30; // cash points on offer
const CASH_FULL_SAVED = 400; // $ saved that earns full cash points (the +1 inside the log keeps $0 finite)
const VERDICT_TIERS = [
  // [minimum score, verdict] — checked from the top down, first match wins.
  [75, "Exceptional"],
  [58, "Strong deal"],
  [42, "Fair deal"],
  [0, "Modest"],
];

export function scoreDeal(d) {
  // Guards: a deal whose price rose (or whose list price is missing) is a 0% cut, never a negative
  // score or a division by zero — the formula below only ever sees a real, non-negative discount.
  const was = d.was > 0 ? d.was : d.price;
  const saved = Math.max(0, Math.round((was - d.price) * 100) / 100);
  const pct = (saved / was) * 100;
  const depthPts = (DEPTH_MAX_PTS * Math.min(pct, DEPTH_FULL_PCT)) / DEPTH_FULL_PCT;
  const cashPts = CASH_MAX_PTS * Math.min(Math.log10(saved + 1) / Math.log10(CASH_FULL_SAVED + 1), 1);
  const evPts = d.heat;
  const score = Math.round(depthPts + cashPts + evPts);
  const verdict = VERDICT_TIERS.find(([min]) => score >= min)[1];
  return { saved, pct, depthPts, cashPts, evPts, score, verdict };
}

export const VERDICTS = ["Exceptional", "Strong deal", "Fair deal", "Modest"];
