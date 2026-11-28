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

export function scoreDeal(d) {
  const saved = Math.round((d.was - d.price) * 100) / 100;
  const pct = (saved / d.was) * 100;
  const depthPts = (55 * Math.min(pct, 70)) / 70;
  const cashPts = 30 * Math.min(Math.log10(saved + 1) / Math.log10(401), 1);
  const evPts = d.heat;
  const score = Math.round(depthPts + cashPts + evPts);
  const verdict = score >= 75 ? "Exceptional" : score >= 58 ? "Strong deal" : score >= 42 ? "Fair deal" : "Modest";
  return { saved, pct, depthPts, cashPts, evPts, score, verdict };
}

export const VERDICTS = ["Exceptional", "Strong deal", "Fair deal", "Modest"];
