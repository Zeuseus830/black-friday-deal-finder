// The three views of the deal finder: the board, one deal's page, and the methodology. Plain DOM building, no
// framework, no network: everything renders from the deals and scores already in this folder's files.

import { deals, CHECKED_AT } from "./data.js";
import { scoreDeal, VERDICTS } from "./score.js";

const scored = deals.map((d) => ({ d, s: scoreDeal(d) }));
const byScore = [...scored].sort((a, b) => b.s.score - a.s.score || b.s.saved - a.s.saved);

export const money = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
const pct1 = (n) => (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, "") + "%";
const checkedTime = (iso) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC";

function el(tag, attrs, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === null || v === undefined) continue;
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else if (k.slice(0, 2) === "on") node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  for (const kid of kids.flat(9)) {
    if (kid === null || kid === undefined) continue;
    node.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return node;
}

const verdictClass = (v) => "v-" + v.toLowerCase().replace(/[^a-z]+/g, "-");

function verdictBadge(s) {
  return el("span", { class: "verdict " + verdictClass(s.verdict) }, s.verdict);
}

function scoreMeter(s) {
  const wrap = el("div", { class: "meter", role: "img", "aria-label": "Deal score " + s.score + " of 100" });
  const fill = el("div", { class: "meter-fill " + verdictClass(s.verdict) });
  fill.style.width = s.score + "%";
  wrap.append(fill);
  return wrap;
}

// ---------- Board ----------

const state = { q: "", category: "all", store: "all", minOff: 0, verdict: "all", sort: "score" };

function categories() {
  return [...new Set(deals.map((d) => d.category))].sort();
}
function stores() {
  return [...new Set(deals.map((d) => d.store))].sort();
}

function filtered() {
  const q = state.q.trim().toLowerCase();
  let rows = byScore.filter(({ d, s }) => {
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    if (state.category !== "all" && d.category !== state.category) return false;
    if (state.store !== "all" && d.store !== state.store) return false;
    if (s.pct < state.minOff) return false;
    if (state.verdict !== "all" && s.verdict !== state.verdict) return false;
    return true;
  });
  const sorts = {
    score: (a, b) => b.s.score - a.s.score || b.s.saved - a.s.saved,
    off: (a, b) => b.s.pct - a.s.pct,
    saved: (a, b) => b.s.saved - a.s.saved,
    low: (a, b) => a.d.price - b.d.price,
    high: (a, b) => b.d.price - a.d.price,
  };
  return rows.sort(sorts[state.sort]);
}

function dealCard({ d, s }, rank) {
  const card = el("article", { class: "card" },
    el("div", { class: "card-top" },
      el("span", { class: "rank" }, rank ? "#" + rank : ""),
      el("span", { class: "cat" }, d.category),
      verdictBadge(s),
    ),
    el("h3", { class: "card-title" }, el("a", { href: "#/deal/" + d.id }, d.title)),
    el("p", { class: "card-store" }, d.store),
    el("div", { class: "card-price" },
      el("span", { class: "price" }, money(d.price)),
      el("span", { class: "was" }, money(d.was)),
      el("span", { class: "off" }, "-" + pct1(s.pct)),
    ),
    el("p", { class: "card-save" }, "You save " + money(s.saved)),
    scoreMeter(s),
    el("div", { class: "card-score" }, el("span", {}, "Deal score"), el("strong", {}, s.score + " / 100")),
    el("p", { class: "card-blurb" }, d.blurb),
    el("div", { class: "card-foot" },
      el("a", { class: "btn btn-ghost", href: "#/deal/" + d.id }, "Why this score"),
      el("a", { class: "btn btn-solid", href: d.url, target: "_blank", rel: "noopener" }, "At " + d.store + " ↗"),
    ),
    el("p", { class: "card-checked" }, "Checked " + checkedTime(d.checked) + " · " + d.source),
  );
  return card;
}

export function boardView() {
  const root = el("div", {});
  const totalSavedTop10 = byScore.slice(0, 10).reduce((a, r) => a + r.s.saved, 0);
  const best = byScore[0];

  root.append(
    el("section", { class: "hero" },
      el("h1", {}, "Which Black Friday deals are ", el("em", {}, "really"), " deals?"),
      el("p", { class: "lede" },
        "Every deal below was found and price-checked by hand on Black Friday weekend 2026 — the product, its store, its sale price, its usual price, and when the price was read. Then one honest formula scores each deal for what the discount is actually worth, so a famous product with a 9% cut ranks where it belongs: below a vacuum at 55% off."),
      el("div", { class: "stats" },
        stat("Deals checked", String(deals.length), "each read at its store or a named deals source"),
        stat("Stores covered", String(stores().length), stores().join(", ")),
        stat("Biggest cut", pct1(best.s.pct), best.d.title + " at " + best.d.store),
        stat("Top 10 savings", money(Math.round(totalSavedTop10)), "saved if you bought one of each of the top 10"),
        stat("Prices read", "28 Nov 2026", "between 11:15 and 11:35 UTC, Black Friday weekend"),
      ),
    ),
  );

  const controls = el("section", { class: "controls", "aria-label": "Search and filters" });
  const search = el("input", { type: "search", placeholder: "Search product, store or category…", value: state.q, "aria-label": "Search deals" });
  search.addEventListener("input", () => { state.q = search.value; renderGrid(); });
  const catSel = select("Category", [["all", "All categories"], ...categories().map((c) => [c, c])], state.category, (v) => { state.category = v; renderGrid(); });
  const storeSel = select("Store", [["all", "All stores"], ...stores().map((s) => [s, s])], state.store, (v) => { state.store = v; renderGrid(); });
  const offSel = select("Discount", [["0", "Any discount"], ["20", "20% off or more"], ["30", "30% off or more"], ["40", "40% off or more"], ["50", "50% off or more"]], String(state.minOff), (v) => { state.minOff = Number(v); renderGrid(); });
  const verdictSel = select("Signal", [["all", "Any signal"], ...VERDICTS.map((v) => [v, v])], state.verdict, (v) => { state.verdict = v; renderGrid(); });
  const sortSel = select("Sort by", [["score", "Deal score"], ["off", "% off"], ["saved", "$ saved"], ["low", "Price: low to high"], ["high", "Price: high to low"]], state.sort, (v) => { state.sort = v; renderGrid(); });
  controls.append(
    el("label", { class: "ctl ctl-search" }, el("span", {}, "Search"), search),
    catSel, storeSel, offSel, verdictSel, sortSel,
  );
  root.append(controls);

  const count = el("p", { class: "count" });
  const grid = el("section", { class: "grid", "aria-live": "polite" });
  root.append(count, grid);

  function renderGrid() {
    const rows = filtered();
    count.textContent = rows.length + " of " + deals.length + " deals shown" + (state.sort === "score" && !state.q && state.category === "all" && state.store === "all" && state.minOff === 0 && state.verdict === "all" ? " — ranked by deal score" : "");
    grid.replaceChildren(...rows.map((r, i) => dealCard(r, state.sort === "score" ? i + 1 : null)));
    if (!rows.length) {
      grid.append(el("div", { class: "empty" },
        el("h3", {}, "No deals match that."),
        el("p", {}, "Try a wider discount band or a different store — or clear the search and browse the whole board."),
        el("button", { class: "btn btn-solid", type: "button", onclick: () => { Object.assign(state, { q: "", category: "all", store: "all", minOff: 0, verdict: "all" }); location.reload(); } }, "Show every deal"),
      ));
    }
  }
  renderGrid();
  return root;
}

function stat(label, value, note) {
  return el("div", { class: "stat" }, el("span", { class: "stat-label" }, label), el("strong", { class: "stat-value" }, value), el("span", { class: "stat-note" }, note));
}

function select(label, options, value, onChange) {
  const sel = el("select", { "aria-label": label });
  for (const [v, t] of options) {
    const o = el("option", { value: v }, t);
    if (v === value) o.selected = true;
    sel.append(o);
  }
  sel.addEventListener("change", () => onChange(sel.value));
  return el("label", { class: "ctl" }, el("span", {}, label), sel);
}

// ---------- Deal detail ----------

export function dealView(id) {
  const row = scored.find((r) => r.d.id === id);
  if (!row) {
    return el("div", { class: "empty" }, el("h1", {}, "That deal is gone."), el("p", {}, "It may have sold out — Black Friday moves fast."), el("a", { class: "btn btn-solid", href: "#/" }, "Back to the board"));
  }
  const { d, s } = row;
  const rank = byScore.indexOf(row) + 1;
  const root = el("div", { class: "detail" });
  root.append(
    el("p", {}, el("a", { href: "#/", class: "back" }, "← All deals")),
    el("div", { class: "detail-head" },
      el("div", {},
        el("p", { class: "cat" }, d.category + " · Ranked #" + rank + " of " + deals.length + " by deal score"),
        el("h1", {}, d.title),
        el("p", { class: "card-store big" }, "Sold by " + d.store),
      ),
      el("div", { class: "detail-verdict" }, verdictBadge(s), el("strong", { class: "detail-score" }, s.score + " / 100"), scoreMeter(s)),
    ),
    el("div", { class: "detail-price" },
      el("div", {}, el("span", { class: "stat-label" }, "Sale price"), el("strong", { class: "price xl" }, money(d.price))),
      el("div", {}, el("span", { class: "stat-label" }, "Usual price"), el("strong", { class: "was xl" }, money(d.was))),
      el("div", {}, el("span", { class: "stat-label" }, "Discount"), el("strong", { class: "off xl" }, "-" + pct1(s.pct))),
      el("div", {}, el("span", { class: "stat-label" }, "You save"), el("strong", { class: "xl" }, money(s.saved))),
    ),
    el("p", { class: "lede narrow" }, d.blurb),
    el("a", { class: "btn btn-solid btn-big", href: d.url, target: "_blank", rel: "noopener" }, "See it at " + d.store + " ↗"),
    el("section", { class: "panel" },
      el("h2", {}, "Why this score"),
      el("p", {}, "One formula scores every deal on the board (the full method is on the ", el("a", { href: "#/methodology" }, "How we score"), " page). Here is this deal's arithmetic:"),
      component("Discount depth", s.depthPts, 55, pct1(s.pct) + " off earns " + s.depthPts.toFixed(1) + " of 55 depth points (a 70% cut would earn them all)."),
      component("Cash saved", s.cashPts, 30, "Saving " + money(s.saved) + " earns " + s.cashPts.toFixed(1) + " of 30 cash points, on a log scale so small-ticket savings still count."),
      component("Evidence", s.evPts, 15, "Evidence points from how the price was checked: " + s.evPts + " of 15."),
      el("p", { class: "evidence" }, el("strong", {}, "The evidence: "), d.evidence),
    ),
    el("section", { class: "panel" },
      el("h2", {}, "Where and when this price was read"),
      el("dl", { class: "facts" },
        el("div", {}, el("dt", {}, "Store"), el("dd", {}, d.store)),
        el("div", {}, el("dt", {}, "Price checked"), el("dd", {}, checkedTime(d.checked))),
        el("div", {}, el("dt", {}, "Read from"), el("dd", {}, d.source)),
        el("div", {}, el("dt", {}, "Store link"), el("dd", {}, el("a", { href: d.url, target: "_blank", rel: "noopener" }, d.url))),
      ),
      el("p", { class: "fineprint" }, "Prices were true when read and can change or sell out at any time on Black Friday weekend. The store's own page is the final word."),
    ),
  );
  const kin = byScore.filter((r) => r.d.id !== d.id && (r.d.category === d.category || r.d.store === d.store)).slice(0, 3);
  if (kin.length) {
    root.append(el("section", {}, el("h2", {}, "More deals like this"), el("div", { class: "grid" }, kin.map((r) => dealCard(r, null)))));
  }
  return root;
}

function component(name, pts, max, note) {
  const wrap = el("div", { class: "component" },
    el("div", { class: "component-top" }, el("span", {}, name), el("strong", {}, pts.toFixed(1) + " / " + max)),
    el("p", { class: "component-note" }, note),
  );
  const meter = el("div", { class: "meter slim" });
  const fill = el("div", { class: "meter-fill neutral" });
  fill.style.width = (pts / max) * 100 + "%";
  meter.append(fill);
  wrap.insertBefore(meter, wrap.children[1]);
  return wrap;
}

// ---------- Methodology ----------

export function methodologyView() {
  const root = el("div", { class: "prose" });
  root.append(
    el("h1", {}, "How we find, check and score these deals"),
    el("h2", {}, "Finding and checking"),
    el("p", {}, "On Black Friday weekend 2026 (Saturday 28 November, 11:15–11:35 UTC) we read the Black Friday coverage of the deal desks at The Shortcut, Popular Science, Benzinga, FIN Channel, The Points Guy, Good Housekeeping and NYT Wirecutter — each of which reads its prices at the stores themselves — and cross-read the big four stores' own sale pages (Amazon, Best Buy, Walmart, Target) plus Newegg and Away. A deal only made the board when a source named the product, the store, the sale price and the usual price together. Where two stores sold the same product at different prices, we listed the cheaper one and said so on its page (the MacBook Neo is the worked example). Every card names its source and the minute its price was read."),
    el("h2", {}, "The score"),
    el("p", {}, "One function scores every deal from its own numbers; nothing is ranked by hand and no product is special-cased:"),
    el("ul", {},
      el("li", {}, el("strong", {}, "Depth points (0–55): "), "55 × min(% off, 70) / 70. The size of the cut, capped at 70% so a trinket at 90% off cannot outrank a flagship at 55%."),
      el("li", {}, el("strong", {}, "Cash points (0–30): "), "30 × log10($ saved + 1) / log10(401). Real money saved, on a log scale: saving $400 earns full points, and saving $20 on earbuds still earns more than half of what saving $200 earns."),
      el("li", {}, el("strong", {}, "Evidence points (5, 10 or 15): "), "15 when a source calls the price a record or new low; 10 when the deal is a headline pick across the roundups; 5 for a solid checked deal with no low-price claim behind it."),
    ),
    el("h2", {}, "The verdicts"),
    el("ul", {},
      el("li", {}, el("strong", {}, "Exceptional (75+): "), "a deep cut, real money, and evidence it is as low as it gets."),
      el("li", {}, el("strong", {}, "Strong deal (58–74): "), "well worth buying this weekend if you want the thing."),
      el("li", {}, el("strong", {}, "Fair deal (42–57): "), "a genuine saving, of the size this product sees a few times a year."),
      el("li", {}, el("strong", {}, "Modest (under 42): "), "a real price cut, but a shallow one. Buy it because you want it, not because the sale is special — the Switch 2 bundle lives here, and its page says why."),
    ),
    el("h2", {}, "The honest caveats"),
    el("ul", {},
      el("li", {}, "“Usual price” is the list or comparison price the store or source showed beside the sale price. Some list prices are generous; that is exactly why the score weighs cash saved and outside evidence, not the percentage alone."),
      el("li", {}, "A few prices are “from” prices (the base model or smallest size); the card says so where it matters."),
      el("li", {}, "Prices were true at " + checkedTime(CHECKED_AT) + " and can change or sell out at any time. The board is a snapshot with its homework shown, not a promise."),
      el("li", {}, "DealSignal is independent: no store paid for a place on this board, and no link here earns a commission."),
    ),
    el("p", {}, el("a", { class: "btn btn-solid", href: "#/" }, "Back to the board")),
  );
  return root;
}
