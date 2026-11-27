// Rendering: the deal grid, the filter bar, the top-deals strip and the
// per-deal detail panel. Plain DOM building — no framework, no innerHTML
// templates with unescaped data.

import { VERDICTS } from "./data.js";
import { checkedLabel, dealScore, discountPct, money, saving } from "./deals.js";
import { DISCOUNT_FLOORS, SORTS, activeFilterCount } from "./filters.js";

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function verdictChip(deal) {
  const v = VERDICTS[deal.verdict];
  const chip = el("span", `chip verdict-${v.tone}`, v.label);
  chip.title = deal.evidence;
  return chip;
}

function priceRow(deal) {
  const row = el("div", "price-row");
  row.append(el("span", "price-now", money(deal.price)));
  row.append(el("span", "price-was", money(deal.was)));
  row.append(el("span", "price-off", `−${discountPct(deal)}%`));
  return row;
}

export function dealCard(deal, onOpen) {
  const card = el("article", "card");
  const top = el("div", "card-top");
  top.append(el("span", "card-cat", deal.category));
  top.append(el("span", "card-score", `Score ${dealScore(deal)}`));
  card.append(top);

  const title = el("h3", "card-title");
  const titleBtn = el("button", "card-title-btn", deal.title);
  titleBtn.type = "button";
  titleBtn.addEventListener("click", () => onOpen(deal.id));
  title.append(titleBtn);
  card.append(title);

  card.append(el("p", "card-store", `at ${deal.store}`));
  card.append(priceRow(deal));
  card.append(el("p", "card-save", `You save ${money(saving(deal))}`));

  const chips = el("div", "card-chips");
  chips.append(verdictChip(deal));
  if (deal.tag) chips.append(el("span", "chip chip-tag", deal.tag));
  card.append(chips);

  card.append(el("p", "card-evidence", deal.evidence));

  const foot = el("div", "card-foot");
  foot.append(el("span", "card-checked", checkedLabel(deal.checked)));
  const link = el("a", "card-link", `View at ${deal.store} →`);
  link.href = deal.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  foot.append(link);
  card.append(foot);
  return card;
}

export function renderGrid(container, deals, onOpen) {
  container.replaceChildren();
  if (!deals.length) {
    const empty = el("div", "empty");
    empty.append(el("h3", null, "No deals match those filters"));
    empty.append(el("p", null, "Try a different category, store or discount floor — or clear the search."));
    container.append(empty);
    return;
  }
  for (const d of deals) container.append(dealCard(d, onOpen));
}

export function renderTopStrip(container, deals, onOpen) {
  container.replaceChildren();
  const top = [...deals].sort((a, b) => dealScore(b) - dealScore(a)).slice(0, 5);
  for (const d of top) {
    const item = el("button", "top-item");
    item.type = "button";
    item.addEventListener("click", () => onOpen(d.id));
    item.append(el("span", "top-score", String(dealScore(d))));
    const mid = el("span", "top-mid");
    mid.append(el("span", "top-title", d.title));
    mid.append(el("span", "top-sub", `${d.store} · −${discountPct(d)}%`));
    item.append(mid);
    item.append(el("span", "top-price", money(d.price)));
    container.append(item);
  }
}

function selectField(labelText, id, options, value, onChange) {
  const wrap = el("label", "field");
  wrap.append(el("span", "field-label", labelText));
  const sel = el("select", "field-input");
  sel.id = id;
  for (const opt of options) {
    const o = el("option", null, opt.label);
    o.value = opt.value;
    if (opt.value === value) o.selected = true;
    sel.append(o);
  }
  sel.addEventListener("change", () => onChange(sel.value));
  wrap.append(sel);
  return wrap;
}

export function renderFilterBar(container, state, categories, stores, handlers) {
  container.replaceChildren();

  const searchWrap = el("label", "field field-search");
  searchWrap.append(el("span", "field-label", "Search deals"));
  const input = el("input", "field-input");
  input.id = "search-input";
  input.type = "search";
  input.placeholder = "Try “Sony”, “TV”, “air fryer”…";
  input.value = state.q;
  input.addEventListener("input", () => handlers.onSearch(input.value));
  searchWrap.append(input);
  container.append(searchWrap);

  container.append(
    selectField(
      "Category",
      "filter-category",
      [{ value: "All", label: "All categories" }, ...categories.map((c) => ({ value: c, label: c }))],
      state.category,
      handlers.onCategory,
    ),
  );
  container.append(
    selectField(
      "Store",
      "filter-store",
      [{ value: "All", label: "All stores" }, ...stores.map((s) => ({ value: s, label: s }))],
      state.store,
      handlers.onStore,
    ),
  );
  container.append(
    selectField(
      "Min. discount",
      "filter-discount",
      DISCOUNT_FLOORS.map((f) => ({ value: String(f), label: f === 0 ? "Any discount" : `${f}% off or more` })),
      String(state.minDiscount),
      (v) => handlers.onMinDiscount(Number(v)),
    ),
  );
  container.append(
    selectField(
      "Deal quality",
      "filter-verdict",
      [
        { value: "All", label: "Any quality" },
        { value: "new-low", label: "New low only" },
        { value: "strong", label: "Strong deals" },
        { value: "routine", label: "Routine sales" },
        { value: "inflated", label: "Inflated “was”" },
      ],
      state.verdict,
      handlers.onVerdict,
    ),
  );
  container.append(
    selectField(
      "Sort by",
      "filter-sort",
      Object.entries(SORTS).map(([value, s]) => ({ value, label: s.label })),
      state.sort,
      handlers.onSort,
    ),
  );

  const clear = el("button", "clear-btn", `Clear filters${activeFilterCount(state) ? ` (${activeFilterCount(state)})` : ""}`);
  clear.type = "button";
  clear.id = "clear-filters";
  clear.addEventListener("click", handlers.onClear);
  container.append(clear);
}

export function renderDetail(container, deal, onClose) {
  container.replaceChildren();
  if (!deal) {
    container.hidden = true;
    return;
  }
  container.hidden = false;
  const box = el("div", "detail-box");
  const close = el("button", "detail-close", "✕ Close");
  close.type = "button";
  close.addEventListener("click", onClose);
  box.append(close);

  box.append(el("p", "detail-cat", `${deal.category} · ${deal.store}`));
  box.append(el("h2", "detail-title", deal.title));
  box.append(priceRow(deal));

  const facts = el("dl", "detail-facts");
  const rows = [
    ["Sale price", money(deal.price)],
    ["Usual price", money(deal.was)],
    ["Discount", `${discountPct(deal)}% off — you save ${money(saving(deal))}`],
    ["Deal score", `${dealScore(deal)} / 100`],
    ["Is it really a deal?", `${VERDICTS[deal.verdict].label} — ${deal.evidence}`],
    ["Price checked", checkedLabel(deal.checked).replace("Checked ", "")],
    ["Where the price was read", deal.source],
  ];
  for (const [k, v] of rows) {
    facts.append(el("dt", null, k));
    facts.append(el("dd", null, v));
  }
  box.append(facts);

  const cta = el("a", "detail-cta", `Open this deal at ${deal.store} →`);
  cta.href = deal.url;
  cta.target = "_blank";
  cta.rel = "noopener noreferrer";
  box.append(cta);
  box.append(
    el(
      "p",
      "detail-note",
      "Prices move fast during Black Friday week — the store page is the final word. " +
        "The link opens the store's search for this exact product.",
    ),
  );
  container.append(box);
}
