// Search / filter / sort state, kept in the URL query string so a filtered
// view can be bookmarked, shared and screenshotted exactly as it renders.

import { dealScore, discountPct, saving } from "./score.js";

export const SORTS = {
  score: { label: "Best deal score", by: (a, b) => dealScore(b) - dealScore(a) },
  discount: { label: "Biggest discount %", by: (a, b) => discountPct(b) - discountPct(a) },
  saving: { label: "Biggest $ saving", by: (a, b) => saving(b) - saving(a) },
  priceAsc: { label: "Price: low to high", by: (a, b) => a.price - b.price },
  priceDesc: { label: "Price: high to low", by: (a, b) => b.price - a.price },
};

export const DISCOUNT_FLOORS = [0, 20, 30, 40, 50];

export function readState(search) {
  const p = new URLSearchParams(search);
  return {
    q: p.get("q") ?? "",
    cat: p.get("cat") ?? "",
    store: p.get("store") ?? "",
    min: Number(p.get("min") ?? 0) || 0,
    verdict: p.get("verdict") ?? "",
    sort: SORTS[p.get("sort")] ? p.get("sort") : "score",
    deal: p.get("deal") ?? "",
  };
}

export function writeState(state) {
  const p = new URLSearchParams();
  if (state.q) p.set("q", state.q);
  if (state.cat) p.set("cat", state.cat);
  if (state.store) p.set("store", state.store);
  if (state.min) p.set("min", String(state.min));
  if (state.verdict) p.set("verdict", state.verdict);
  if (state.sort !== "score") p.set("sort", state.sort);
  if (state.deal) p.set("deal", state.deal);
  const qs = p.toString();
  history.replaceState(null, "", qs ? `?${qs}` : location.pathname);
}

export function activeFilterCount(state) {
  let n = 0;
  if (state.q) n += 1;
  if (state.cat) n += 1;
  if (state.store) n += 1;
  if (state.min) n += 1;
  if (state.verdict) n += 1;
  return n;
}

export function applyFilters(list, state) {
  const q = state.q.trim().toLowerCase();
  const out = list.filter((d) => {
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (state.verdict && d.verdict !== state.verdict) return false;
    if (discountPct(d) < state.min) return false;
    if (q) {
      const hay = `${d.title} ${d.store} ${d.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  out.sort(SORTS[state.sort].by);
  return out;
}
