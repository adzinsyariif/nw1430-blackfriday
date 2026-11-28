// Cross-store comparison: deals that share a `key` are the same product on
// sale at more than one store. For each group this finds the cheapest store
// and how much the others cost above it, so a shopper never pays more for
// the identical product without the board saying so.

export function compareGroups(list) {
  const byKey = new Map();
  for (const deal of list) {
    if (!deal.key) continue;
    if (!byKey.has(deal.key)) byKey.set(deal.key, []);
    byKey.get(deal.key).push(deal);
  }
  const groups = [];
  for (const [key, members] of byKey) {
    if (members.length < 2) continue;
    const sorted = [...members].sort((a, b) => a.price - b.price);
    const cheapest = sorted[0];
    groups.push({
      key,
      title: cheapest.title,
      cheapest,
      members: sorted,
      spread: sorted[sorted.length - 1].price - cheapest.price,
    });
  }
  // Widest spread first: the groups where picking the wrong store costs most.
  groups.sort((a, b) => b.spread - a.spread);
  return groups;
}

// For one deal: the other stores selling the same product, cheapest first.
export function rivalsOf(deal, list) {
  if (!deal.key) return [];
  return list
    .filter((d) => d.key === deal.key && d.id !== deal.id)
    .sort((a, b) => a.price - b.price);
}

// True when this deal is the cheapest of its cross-store group.
export function isCheapest(deal, list) {
  if (!deal.key) return false;
  return rivalsOf(deal, list).every((r) => r.price >= deal.price);
}
