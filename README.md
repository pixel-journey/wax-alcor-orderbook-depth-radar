# Size on each side of a mid

**Trust label:** `educational-reference`  
**Catalog:** `wax-ecosystem-blueprint-catalog` (private index; not this public course)

Split a fixture book around a mid price. Tiers are labels, not Alcor pools.

The August 2026 README described live Alcor depth, a vesting NFT, or a forecast. This tree does not do those things.

## What is actually in the repo

| Piece | Role |
| --- | --- |
| `src/depth.ts` | The pure rules |
| `src/depth.test.ts` | The claims in the verification log |
| `src/usecases.ts` | HTTP requests, built and not sent. No transaction is invented |
| `src/Demo.tsx` | Offline page |

The course is [EDUCATION.md](EDUCATION.md). `npm test` runs the rules. `npm run dev` opens the page.

## Queries and unsigned transactions

`src/api.ts` builds nodeos and Hyperion requests. The Alcor URL is `GET https://wax.alcor.exchange/api/markets`, the market list, not a depth or volume feed. `executed` is false. This repo did not call any host.

Size imbalance on the sample is `-5000` bps. Notional imbalance is `-4285` bps. [SIZE-IS-NOT-NOTIONAL.md](SIZE-IS-NOT-NOTIONAL.md).

## Related

See the catalog. Do not describe this page as an Alcor position, a live swap, or a token unlock on an NFT.
