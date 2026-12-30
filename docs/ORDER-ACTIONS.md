# Alcor order sketches (ABI-gated)

> **Trust:** `educational-reference`. `src/orderActions.ts` does not broadcast.

Depth GETs and imbalance math are **not** fills. Placing or cancelling a book order is a signed chain action whose **exact** `name` and `data` keys come from a live `get_abi` on `alcordexmain` (WAX).

```ts
const place = buildLimitOrderSketch({
  trader: "alice",
  side: "bid",
  marketId: 1,
  amount: "1.0000 WAX",
  price: "0.05",
  actionName: "/* from ABI */",
  abiReChecked: true,
});
```

| Concern | Where |
| --- | --- |
| Depth imbalance | `depth.ts` |
| Unsent market-data URLs | `alcorReads.ts` |
| Quote ≠ fill | [QUOTE-NOT-FILL.md](QUOTE-NOT-FILL.md) |
| Place / cancel sketch | `orderActions.ts` |

Other chains use different order-book accounts (e.g. `eostokensdex`).

## What this page will not claim

- A frozen Alcor action name list without ABI re-check.
- That a depth mid is executable as `price`.
- A broadcast from this repository.
