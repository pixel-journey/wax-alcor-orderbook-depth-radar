# Size on a side is not the money on that side

Mid is 100. The sample book:

| Price | Size | Size side | Notional |
| --- | --- | --- | --- |
| 90 | 20 | bid | 1800 |
| 95 | 10 | bid | 950 |
| 100 | 4 | at the mid | 400 |
| 110 | 10 | ask | 1100 |

Size below the mid is `30`. Size above is `10`. Imbalance is `(10 - 30) * 10000 / 40 = -5000` bps. The 4 at the mid is not in that 40.

Notional below the mid is `90 * 20 + 95 * 10 = 2750`. Notional above is `110 * 10 = 1100`. Imbalance is `(1100 - 2750) * 10000 / 3850 = -4285` bps. Integer division drops the remainder.

`-5000` is not `-4285`. A book that looks bid-heavy in contracts can look less bid-heavy, or more, once each contract is priced. `notionalRadar` is that second sum. It is still not a quote: walking the asks and paying through them is [wax-automated-slippage-tolerance-optimizer](https://github.com/pixel-journey/wax-automated-slippage-tolerance-optimizer).

## The mid moves levels

At mid `105`, the level at `100` is no longer at the mid. It is a bid. Size below becomes `34`, size above stays `10`, and at-mid is `0`. Imbalance is `(10 - 34) * 10000 / 44 = -5454` bps. The same book, a different mid, a different split.

## The tier label is a label

A level tagged `100` bps that sits at price 90 is still a bid if the mid is 100. A level tagged `5` bps at price 120 is still an ask. The tag does not measure distance from the mid, and it does not choose the side. `sizeByTier` only sums the tag you asked for.

This file does not fetch an Alcor book.
