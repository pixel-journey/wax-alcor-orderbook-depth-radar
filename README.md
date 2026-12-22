# Size on each side of a mid

**Trust label:** `educational-reference`  
**Catalog:** `wax-ecosystem-blueprint-catalog` (private index; not this public course)

Split a fixture book around a mid price. Tiers are labels, not Alcor pools. Unsent Alcor market-data URLs (tickers, orderbook depth, AMM pairs) live in `src/alcorReads.ts` — depth max **300**, default **50**, lowercase `ticker_id`. Course: [docs/ALCOR-READS.md](docs/ALCOR-READS.md). A mid is not a fill — [docs/QUOTE-NOT-FILL.md](docs/QUOTE-NOT-FILL.md).

The August 2026 README described live Alcor depth, a vesting NFT, or a forecast. This tree does not do those things.

## What is actually in the repo

| Piece | Role |
| --- | --- |
| `src/depth.ts` | The pure imbalance rules |
| `src/alcorReads.ts` | Unsent Alcor GET builders + 429 backoff |
| `src/swapQuote.ts` | Market vs limit intent; quote ≠ fill |
| `src/depth.test.ts` / `src/alcorReads.test.ts` | Locked claims |
| `src/usecases.ts` | Older HTTP sketches; no transaction is invented |
| `src/Demo.tsx` | Offline page |

The course is [EDUCATION.md](EDUCATION.md). `npm test` runs the rules. `npm run dev` opens the page.

## Queries and unsigned transactions

`executed` is false. This repo did not call any host. Placing a trade is a signed chain action, not these GETs.

Size imbalance on the sample is `-5000` bps. Notional imbalance is `-4285` bps. [SIZE-IS-NOT-NOTIONAL.md](SIZE-IS-NOT-NOTIONAL.md).

## Related

See the catalog. Do not describe this page as an Alcor position, a live swap, or a token unlock on an NFT.
