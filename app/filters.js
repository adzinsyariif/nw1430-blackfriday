// Search, filter and sort state. The state lives in the URL query string, so a
// filtered view can be linked, bookmarked — and screenshotted exactly as a
// shopper would see it.

import { discountPct, dealScore, saving } from "./deals.js";

export const SORTS = {
  score: { label: "Best score first", fn: (a, b) => dealScore(b) - dealScore(a) },
  discount: { label: "Biggest discount %", fn: (a, b) => discountPct(b) - discountPct(a) },
  saving: { label: "Biggest $ saving", fn: (a, b) => saving(b) - saving(a) },
  priceAsc: { label: "Price: low to high", fn: (a, b) => a.price - b.price },
  priceDesc: { label: "Price: high to low", fn: (a, b) => b.price - a.price },
};

export const DISCOUNT_FLOORS = [0, 20, 30, 40, 50];

export function readState(search) {
  const p = new URLSearchParams(search);
  return {
    q: p.get("q") ?? "",
    category: p.get("cat") ?? "All",
    store: p.get("store") ?? "All",
    minDiscount: Number(p.get("min") ?? 0) || 0,
    verdict: p.get("verdict") ?? "All",
    sort: SORTS[p.get("sort")] ? p.get("sort") : "score",
    deal: p.get("deal") ?? "",
  };
}

export function writeState(state) {
  const p = new URLSearchParams();
  if (state.q) p.set("q", state.q);
  if (state.category !== "All") p.set("cat", state.category);
  if (state.store !== "All") p.set("store", state.store);
  if (state.minDiscount) p.set("min", String(state.minDiscount));
  if (state.verdict !== "All") p.set("verdict", state.verdict);
  if (state.sort !== "score") p.set("sort", state.sort);
  if (state.deal) p.set("deal", state.deal);
  const qs = p.toString();
  history.replaceState(null, "", qs ? `?${qs}` : location.pathname);
}

export function applyFilters(deals, state) {
  const q = state.q.trim().toLowerCase();
  const out = deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (state.verdict !== "All" && d.verdict !== state.verdict) return false;
    if (discountPct(d) < state.minDiscount) return false;
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  return out.sort(SORTS[state.sort].fn);
}

export function activeFilterCount(state) {
  let n = 0;
  if (state.q) n++;
  if (state.category !== "All") n++;
  if (state.store !== "All") n++;
  if (state.minDiscount) n++;
  if (state.verdict !== "All") n++;
  return n;
}
