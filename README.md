# Where does your stuff come from now?

Which countries took China's place in US imports, and were Chinese goods simply rerouted? Nine products, 2017 to October 2026.

**[Open the interactive version](https://bhoreaggarwal.netlify.app/supply.html)**

![US laptop imports by supplier](preview.png)

## Findings

China's share of US imports by value, and the top supplier now:

| Product | China 2017 | China 2025 | China Jan-Oct 2026 | Top supplier, 2026 |
|---|---|---|---|---|
| Smartphones | 80% | 45% | 39% | India 49% |
| Laptops | 93% | 18% | 10% | Vietnam 68% |
| Shoes | 56% | 26% | 22% | Vietnam 38% |
| Game consoles | 96% | 25% | 18% | Vietnam 56% |
| Headphones and earbuds | 74% | 20% | 24% | Vietnam 62% |
| Toys | 86% | 67% | 66% | China 66% |
| TVs | 31% | 2% | under 1% | Mexico 95% |
| Lithium batteries | 42% | 59% | 40% | China 40% |
| Christmas decorations | 92% | 71% | 70% | China 70% |

- **Buying from someone new is not the same as spreading risk.** Vietnam alone now supplies about two in three imported laptops.
- **Little sign of simple relabeling in laptops.** Chinese goods passing straight through could explain at most about 1% of Vietnam's gain from 2024 to 2025. The test cannot rule it out everywhere, for example for TVs from Vietnam.
- **Parts still travel.** China's exports of phone parts to India rose 84% from 2024 to 2025.

## Run it

```
python trade.py
```

Python 3 with no extra packages. The first run downloads the data from UN Comtrade in about five minutes, because the free service limits how often it can be called. It then writes `trade_data.json`, which is already included here.

## Method

1. Compute each country's share of US imports for each product, and the concentration of suppliers.
2. For countries that gained, compare their extra sales to the US with the extra finished goods China sent them. The ratio is a ceiling on simple pass-through.
3. Track China's shipments of parts to the same countries.

## Limits

- Origin is the country declared at customs, usually where the last major step happened.
- The ceiling can miss goods relabeled under another code, shipped unrecorded, or lightly finished.
- The timing fits the tariffs, but this does not prove they caused the shift.
- The 21 supplier countries cover over 90% of imports for every product. T-shirts were dropped because coverage was only about half.

## Sources and related research

[UN Comtrade](https://comtradeplus.un.org/), downloaded December 26, 2026. See also [Alfaro and co-authors on the reallocation of US supply chains](https://www.nber.org/papers/w34490) and a [Harvard working paper on rerouting through Vietnam](https://www.hks.harvard.edu/centers/cid/publications/exports-disguise-trade-rerouting-during-us-china-trade-war).

`web/supply.js` is the script behind the interactive page.

Built by Bhore Aggarwal.
