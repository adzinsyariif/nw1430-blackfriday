// Deal maths and formatting: discounts, the 0–100 deal score, money, dates.
//
// The discount percentage is always computed from the two prices on the deal,
// so the printed discount can never disagree with the printed prices.
// The score blends discount depth (most of it), dollar saving (a nudge, so a
// $15 game doesn't outrank a $350 laptop cut on percentage alone) and the
// honest verdict (a record low lifts a deal; a padded "was" price sinks it).

const VERDICT_BONUS = { "new-low": 14, strong: 8, routine: 0, inflated: -12 };

export function discountPct(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saving(deal) {
  return deal.was - deal.price;
}

export function dealScore(deal) {
  const depth = discountPct(deal) * 0.85;
  const dollars = Math.min(18, saving(deal) / 40);
  const raw = depth + dollars + (VERDICT_BONUS[deal.verdict] ?? 0);
  return Math.max(1, Math.min(99, Math.round(raw)));
}

export function money(amount) {
  const rounded = Math.round(amount * 100) / 100;
  return "$" + rounded.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function checkedLabel(iso) {
  const d = new Date(iso);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `Checked ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}, ${hh}:${mm} UTC`;
}

// Short form of a deal's source for the card face: the publication name,
// without the list description or read date (the detail panel shows it all).
export function sourceName(deal) {
  return deal.source.split(",")[0].replace(/\s*\(read.*\)$/, "").trim();
}

export function categoriesOf(list) {
  return [...new Set(list.map((d) => d.category))].sort();
}

export function storesOf(list) {
  return [...new Set(list.map((d) => d.store))].sort();
}
