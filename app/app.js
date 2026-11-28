// DealProof wiring: reads the filter state from the URL, renders the board,
// and keeps state, URL and screen in step on every interaction.

import { BOARD_CHECKED, deals } from "./data.js";
import { categoriesOf, storesOf } from "./score.js";
import { applyFilters, readState, writeState } from "./filters.js";
import { compareGroups } from "./compare.js";
import { renderCompare, renderDetail, renderFilterBar, renderGrid, renderTopStrip } from "./render.js";

const els = {
  meta: document.getElementById("board-meta"),
  top: document.getElementById("top-strip"),
  compare: document.getElementById("compare-strip"),
  bar: document.getElementById("filter-bar"),
  count: document.getElementById("result-count"),
  grid: document.getElementById("deal-grid"),
  detail: document.getElementById("deal-detail"),
};

const facets = { categories: categoriesOf(deals), stores: storesOf(deals) };
let state = readState(location.search);

function openDeal(deal) {
  state = { ...state, deal: deal.id };
  writeState(state);
  render();
  els.detail.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeDeal() {
  state = { ...state, deal: "" };
  writeState(state);
  render();
}

function onFilterChange(patch) {
  state = { ...state, ...patch };
  writeState(state);
  render();
}

function render() {
  els.meta.textContent =
    `${deals.length} deals · ${facets.stores.length} stores · ${facets.categories.length} categories · ` +
    `every price checked ${BOARD_CHECKED} against a named source · ` +
    `same product at two stores? The cheapest is flagged.`;

  renderTopStrip(els.top, deals, openDeal);
  renderCompare(els.compare, compareGroups(deals), openDeal);
  renderFilterBar(els.bar, state, facets, onFilterChange);

  const shown = applyFilters(deals, state);
  els.count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
  renderGrid(els.grid, shown, deals, openDeal);

  const selected = deals.find((d) => d.id === state.deal) ?? null;
  renderDetail(els.detail, selected, deals, closeDeal);
}

window.addEventListener("popstate", () => {
  state = readState(location.search);
  render();
});

render();
