// Entry point: wires the filter bar, the grid, the top-deals strip and the
// detail panel together, and keeps the URL in sync with the view.

import { BOARD_CHECKED, deals } from "./data.js";
import { categoriesOf, storesOf } from "./deals.js";
import { applyFilters, readState, writeState } from "./filters.js";
import { renderDetail, renderFilterBar, renderGrid, renderTopStrip } from "./render.js";

const state = readState(location.search);
const categories = categoriesOf(deals);
const stores = storesOf(deals);

const barEl = document.getElementById("filter-bar");
const gridEl = document.getElementById("deal-grid");
const countEl = document.getElementById("result-count");
const topEl = document.getElementById("top-strip");
const detailEl = document.getElementById("deal-detail");
const boardMetaEl = document.getElementById("board-meta");

boardMetaEl.textContent =
  `${deals.length} deals · ${stores.length} stores · ${categories.length} categories · ` +
  `every price checked ${BOARD_CHECKED} against a named source`;

function openDeal(id) {
  state.deal = id;
  update();
  detailEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeDeal() {
  state.deal = "";
  update();
}

function update() {
  writeState(state);
  const shown = applyFilters(deals, state);
  countEl.textContent =
    shown.length === deals.length
      ? `Showing all ${deals.length} deals`
      : `Showing ${shown.length} of ${deals.length} deals`;
  renderGrid(gridEl, shown, openDeal);
  renderDetail(detailEl, deals.find((d) => d.id === state.deal) ?? null, closeDeal);
}

const handlers = {
  onSearch: (v) => { state.q = v; update(); },
  onCategory: (v) => { state.category = v; update(); },
  onStore: (v) => { state.store = v; update(); },
  onMinDiscount: (v) => { state.minDiscount = v; update(); },
  onVerdict: (v) => { state.verdict = v; update(); },
  onSort: (v) => { state.sort = v; update(); },
  onClear: () => {
    Object.assign(state, { q: "", category: "All", store: "All", minDiscount: 0, verdict: "All", sort: "score" });
    renderFilterBar(barEl, state, categories, stores, handlers);
    update();
  },
};

renderFilterBar(barEl, state, categories, stores, handlers);
renderTopStrip(topEl, deals, openDeal);
update();
