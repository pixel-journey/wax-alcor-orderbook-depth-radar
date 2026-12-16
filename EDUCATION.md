# Education — size below a mid and size above it

> **Rung:** `npm test` passes. The book is `SAMPLE_LEVELS`. It is not an Alcor depth snapshot.  
> **The test is the rule.** Unsent Alcor market-data URLs are [docs/ALCOR-READS.md](docs/ALCOR-READS.md). A walk that pays through asks is [wax-automated-slippage-tolerance-optimizer](https://github.com/pixel-journey/wax-automated-slippage-tolerance-optimizer).

## Learning outcomes

| Level | After this file |
| --- | --- |
| Beginner | Split bid / ask / at-mid size on the sample book |
| Intermediate | Compute imbalance bps with mid excluded from the denominator |
| Masterclass | Build unsent Alcor ticker and orderbook URLs; depth max **300**; refuse calling the fixture a live feed |

---

## Beginner — one scene

Mid is `100n`.

| Price | Size | Side |
| --- | --- | --- |
| 90 | 20 | bid |
| 95 | 10 | bid |
| 100 | 4 | at the mid — not bid, not ask |
| 110 | 10 | ask |

| Field | Result |
| --- | --- |
| `bid` | `30n` |
| `ask` | `10n` |
| `atMid` | `4n` |
| `imbalanceBps` | `-5000n` |

```bash
npm test
```

---

## Intermediate

Imbalance is `(ask - bid) * 10000 / (bid + ask)`. Mid size is **left out** of the denominator. `(10 - 30) * 10000 / 40` is `-5000`. Negative means more size below the mid.

`sizeByTier(SAMPLE_LEVELS, 5)` is `14n` because both the 95 level and the mid level are tagged 5.

### Attack → test

| Attack | Lab behavior |
| --- | --- |
| Put mid into bid+ask denominator | not this formula |
| Cite as live Alcor depth | SAMPLE_LEVELS only |
| Call imbalance a trade signal | teaching tag |
| Orderbook depth 301 | refused by `buildOrderbook` |
| Uppercase ticker path | normalize to lowercase; raw mixed case still builds via normalize |

### Exercises

1. Bid size on SAMPLE? (**30**.)  
2. Imbalance bps? (**-5000**.)  
3. Is mid in the denominator? (**No**.)  
4. Max depth this lab allows? (**300**.)  
5. Does a 429 wait 0 ms? (**No** — 1000 / 2000 / 4000 / 8000.)

---

## Size is not the money

`notionalRadar` multiplies each level by its price before it sums. On the sample book at mid 100 that is bid `2750`, ask `1100`, imbalance `-4285` bps. The size imbalance is `-5000`. [SIZE-IS-NOT-NOTIONAL.md](SIZE-IS-NOT-NOTIONAL.md).

Moving the mid to `105` turns the level at `100` into a bid. Size below becomes `34`, at-mid becomes `0`, imbalance `-5454`. The tier tag does not choose the side.

## Masterclass — HTTP without a swap

| Path | Role |
| --- | --- |
| `/api/v2/tickers` | Market list |
| `/api/v2/tickers/<id>/orderbook?depth=` | One book; default depth **50** |
| `/api/v2/amm/pairs` | AMM, not spot |

`ticker_id` is `symbol-contract_symbol-contract`, lowercase. Chain `get_table_rows` on `alcordexmain` is the wrong tool for a UI book. Placing a trade is still a signed action on a chain node, after confirm.

---

## What this course will not teach

- Live order-book polling as a product requirement of this package
- Trade routing or a recommended side
- That imbalance is a buy/sell recommendation
- That SAMPLE_LEVELS is an Alcor response
