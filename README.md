# DealProof — Black Friday Deal Finder

![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)
![Rank](https://make.fun/badge/black-friday-deal-finder-01/adzinsyariif/nw1430-blackfriday/rank.svg)
![Reward](https://make.fun/badge/black-friday-deal-finder-01/adzinsyariif/nw1430-blackfriday/reward.svg)

A static Black Friday & Cyber Monday deal finder built for the
[make.fun Black Friday deal finder bounty](https://make.fun/bounty/black-friday-deal-finder-01).

**64 deals · 7 stores · 10 categories.** Every price was found and checked on
**28 November 2026** against a named source (printed on each deal). Each deal
shows its product, store, a link to the product at that store, the sale price,
the usual price, the discount, when the price was checked, any condition
(doorbuster window, end date, stock note), and an honest verdict — *New low*,
*Strong deal*, *Routine sale* or *Inflated “was”* — with the evidence for it.
Where the same product is on sale at more than one store, the board says which
store is cheapest and by how much. A 0–100 deal score blends discount depth,
dollar saving and the verdict so genuine bargains surface first.

## Features

- Search by product, store or category
- Filters: category, store, minimum discount, deal quality — all live, all in the URL
- Sorting: deal score, discount %, dollar saving, price
- A "Same product, different stores" comparison strip with the cheapest store flagged
- A Top-5 strip and a detail panel per deal (source, check time, condition, store link)
- Works on desktop and phone, with zero network requests — everything is in `app/`

## Run it

```sh
node serve.ts            # serves app/ at http://localhost:8080
```

## Hand it in (make.fun)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts` (the kit's
copy, unchanged).

## Layout

| File | Job |
| --- | --- |
| `app/index.html` | Page shell: header, stats, sections, footer |
| `app/data.js` | The 64 checked deals and verdict definitions |
| `app/score.js` | Discount/score maths and price formatting |
| `app/filters.js` | Search/filter/sort state (kept in the URL) |
| `app/compare.js` | Cross-store grouping: same product, cheapest store |
| `app/render.js` | Grid, filter bar, top strip, compare strip, detail panel |
| `app/app.js` | Wiring |
| `app/style.css` | Design system (incl. phone layout) |
| `main.ts` | make.fun hand-in program |
| `screenshots/` | Real renders of the site (desktop, compare, filtered, phone) |

MIT licensed — see `LICENSE`.
