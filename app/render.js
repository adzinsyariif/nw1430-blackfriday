// Rendering: builds the board's DOM — deal cards, the Top-5 strip, the
// cross-store comparison strip, the filter bar and the detail panel.
// Everything is built with DOM calls (no innerHTML templates), so what the
// code says is exactly what renders.

import { VERDICTS } from "./data.js";
import { checkedLabel, dealScore, discountPct, money, saving, sourceName } from "./score.js";
import { DISCOUNT_FLOORS, SORTS, activeFilterCount } from "./filters.js";
import { isCheapest, rivalsOf } from "./compare.js";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function verdictChip(deal) {
  const v = VERDICTS[deal.verdict];
  const chip = el("span", `chip verdict-${v.tone}`, v.label);
  return chip;
}

function priceRow(deal) {
  const row = el("div", "price-row");
  row.append(el("span", "price-now", money(deal.price)));
  row.append(el("span", "price-was", money(deal.was)));
  row.append(el("span", "price-off", `−${discountPct(deal)}%`));
  return row;
}

function storeLink(deal, className) {
  const a = el("a", className, `View at ${deal.store} →`);
  a.href = deal.url;
  a.target = "_blank";
  a.rel = "noopener";
  return a;
}

// One deal card. `all` is the full board (for cross-store flags), `onOpen`
// opens the detail panel for the deal.
export function dealCard(deal, all, onOpen) {
  const card = el("article", "card");

  const head = el("div", "card-head");
  head.append(el("span", "card-cat", deal.category));
  const score = el("span", "score", `Score ${dealScore(deal)}`);
  score.title = "0–100: discount depth + dollar saving + verdict";
  head.append(score);
  card.append(head);

  const titleBtn = el("button", "card-title", deal.title);
  titleBtn.type = "button";
  titleBtn.addEventListener("click", () => onOpen(deal));
  card.append(titleBtn);

  card.append(el("p", "card-store", deal.store));
  card.append(priceRow(deal));
  card.append(el("p", "card-save", `You save ${money(saving(deal))}`));

  const chips = el("div", "card-chips");
  chips.append(verdictChip(deal));
  if (isCheapest(deal, all)) chips.append(el("span", "chip cheapest", "Cheapest store"));
  card.append(chips);

  card.append(el("p", "card-evidence", deal.evidence));

  const rivals = rivalsOf(deal, all);
  if (rivals.length > 0) {
    const line = rivals
      .map((r) => `${money(r.price)} at ${r.store}`)
      .join(" · ");
    card.append(el("p", "card-rivals", `Same product: ${line}`));
  }
  if (deal.note) card.append(el("p", "card-note", deal.note));
  card.append(el("p", "card-source", `Source: ${sourceName(deal)}`));

  const foot = el("div", "card-foot");
  foot.append(el("span", "card-checked", checkedLabel(deal.checked)));
  foot.append(storeLink(deal, "card-link"));
  card.append(foot);

  return card;
}

export function renderGrid(container, shown, all, onOpen) {
  container.replaceChildren();
  if (shown.length === 0) {
    const empty = el("div", "empty");
    empty.append(el("h3", "", "No deals match those filters"));
    empty.append(el("p", "", "Loosen the discount floor or clear the search to see the whole board again."));
    container.append(empty);
    return;
  }
  for (const deal of shown) container.append(dealCard(deal, all, onOpen));
}

export function renderTopStrip(container, all, onOpen) {
  container.replaceChildren();
  const top = [...all].sort((a, b) => dealScore(b) - dealScore(a)).slice(0, 5);
  top.forEach((deal, i) => {
    const item = el("button", "top-item");
    item.type = "button";
    item.addEventListener("click", () => onOpen(deal));
    item.append(el("span", "top-rank", `#${i + 1}`));
    item.append(el("span", "top-name", deal.title));
    item.append(el("span", "top-price", `${money(deal.price)} · −${discountPct(deal)}%`));
    item.append(el("span", "top-store", deal.store));
    container.append(item);
  });
}

// "Same product, different stores": one mini-card per cross-store group,
// cheapest store flagged, others priced against it.
export function renderCompare(container, groups, onOpen) {
  container.replaceChildren();
  for (const group of groups) {
    const box = el("div", "compare-box");
    const titleBtn = el("button", "compare-title", group.title);
    titleBtn.type = "button";
    titleBtn.addEventListener("click", () => onOpen(group.cheapest));
    box.append(titleBtn);
    const list = el("ul", "compare-list");
    for (const member of group.members) {
      const row = el("li", member.id === group.cheapest.id ? "compare-row is-cheapest" : "compare-row");
      row.append(el("span", "compare-store", member.store));
      row.append(el("span", "compare-price", money(member.price)));
      if (member.id === group.cheapest.id) {
        row.append(el("span", "compare-flag", "Cheapest"));
      } else {
        row.append(el("span", "compare-delta", `+${money(member.price - group.cheapest.price)}`));
      }
      list.append(row);
    }
    box.append(list);
    container.append(box);
  }
}

function selectField(label, value, options, onChange) {
  const wrap = el("label", "field");
  wrap.append(el("span", "field-label", label));
  const select = el("select", "field-input");
  for (const opt of options) {
    const option = el("option", "", opt.label);
    option.value = opt.value;
    if (opt.value === value) option.selected = true;
    select.append(option);
  }
  select.addEventListener("change", () => onChange(select.value));
  wrap.append(select);
  return wrap;
}

export function renderFilterBar(container, state, facets, onChange) {
  container.replaceChildren();

  const searchWrap = el("label", "field field-search");
  searchWrap.append(el("span", "field-label", "Search"));
  const search = el("input", "field-input");
  search.type = "search";
  search.placeholder = "Product, store or category…";
  search.value = state.q;
  search.addEventListener("input", () => onChange({ q: search.value }));
  searchWrap.append(search);
  container.append(searchWrap);

  container.append(selectField("Category", state.cat,
    [{ value: "", label: "All categories" }, ...facets.categories.map((c) => ({ value: c, label: c }))],
    (v) => onChange({ cat: v })));
  container.append(selectField("Store", state.store,
    [{ value: "", label: "All stores" }, ...facets.stores.map((s) => ({ value: s, label: s }))],
    (v) => onChange({ store: v })));
  container.append(selectField("Discount at least", String(state.min),
    DISCOUNT_FLOORS.map((n) => ({ value: String(n), label: n === 0 ? "Any discount" : `${n}%+ off` })),
    (v) => onChange({ min: Number(v) || 0 })));
  container.append(selectField("Deal quality", state.verdict,
    [{ value: "", label: "Any quality" },
     ...Object.entries(VERDICTS).map(([k, v]) => ({ value: k, label: v.label }))],
    (v) => onChange({ verdict: v })));
  container.append(selectField("Sort by", state.sort,
    Object.entries(SORTS).map(([k, v]) => ({ value: k, label: v.label })),
    (v) => onChange({ sort: v })));

  const n = activeFilterCount(state);
  if (n > 0) {
    const clear = el("button", "clear-filters", `Clear filters (${n})`);
    clear.type = "button";
    clear.addEventListener("click", () =>
      onChange({ q: "", cat: "", store: "", min: 0, verdict: "" }));
    container.append(clear);
  }
}

export function renderDetail(container, deal, all, onClose) {
  container.replaceChildren();
  if (!deal) {
    container.hidden = true;
    return;
  }
  container.hidden = false;
  const panel = el("div", "detail-panel");

  const head = el("div", "detail-head");
  head.append(el("span", "card-cat", `${deal.category} · ${deal.store}`));
  const close = el("button", "detail-close", "Close ×");
  close.type = "button";
  close.addEventListener("click", onClose);
  head.append(close);
  panel.append(head);

  panel.append(el("h2", "detail-title", deal.title));
  panel.append(priceRow(deal));

  const facts = el("dl", "detail-facts");
  const fact = (term, value) => {
    facts.append(el("dt", "", term));
    facts.append(el("dd", "", value));
  };
  fact("Sale price", money(deal.price));
  fact("Usual price", money(deal.was));
  fact("Discount", `${discountPct(deal)}% — you save ${money(saving(deal))}`);
  fact("Deal score", `${dealScore(deal)} / 100`);
  fact("Verdict", `${VERDICTS[deal.verdict].label} — ${deal.evidence}`);
  const rivals = rivalsOf(deal, all);
  if (rivals.length > 0) {
    const line = rivals.map((r) => `${money(r.price)} at ${r.store}`).join(" · ");
    fact("Same product elsewhere", isCheapest(deal, all)
      ? `This is the cheapest store. Also: ${line}`
      : line);
  }
  if (deal.note) fact("Condition", deal.note);
  fact("Price checked", checkedLabel(deal.checked));
  fact("Source", deal.source);
  panel.append(facts);

  panel.append(storeLink(deal, "detail-cta"));
  panel.append(el("p", "detail-note",
    "Prices move fast during Black Friday week — the store link opens the current price for this product."));

  container.append(panel);
}
