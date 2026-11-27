// Deal maths: discounts, savings, a shopper score, and price formatting.
// Everything here is pure — no DOM — so the numbers on every card add up.

export function discountPct(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saving(deal) {
  return deal.was - deal.price;
}

// A 0–100 "worth it" score: mostly the discount depth, nudged by the verdict
// (a new low beats an inflated "was" at the same percentage) and by the size
// of the dollar saving, capped so a $4,000 laptop cannot win on dollars alone.
export function dealScore(deal) {
  const verdictBonus = { "new-low": 14, strong: 8, routine: 0, inflated: -12 };
  const dollarPart = Math.min(18, saving(deal) / 40);
  const raw = discountPct(deal) * 0.85 + dollarPart + (verdictBonus[deal.verdict] ?? 0);
  return Math.max(1, Math.min(99, Math.round(raw)));
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function checkedLabel(iso) {
  const d = new Date(iso);
  const day = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
  return `Checked ${day}, ${time} UTC`;
}

export function categoriesOf(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function storesOf(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}
