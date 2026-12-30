# AMM swap sketch (ABI-gated)

> **Trust:** `educational-reference`. `src/ammSwapSketch.ts` does not broadcast.

| Layer | Module |
| --- | --- |
| Intent / slippage display | `swapQuote.ts` (`isFill: false`) |
| Order-book place/cancel | `orderActions.ts` |
| AMM / router swap | `ammSwapSketch.ts` |

```ts
const sketch = buildAmmSwapSketch({
  trader: "alice",
  contract: "/* pool or router from discovery */",
  actionName: "/* from get_abi */",
  abiReChecked: true,
  amountIn: "1.00000000 WAX",
  minAmountOut: "0.90000000 TLM",
});
// sketch.isFill === false until the host confirms irreversible inclusion
```

This lab does **not** compute constant-product or CLMM amounts. `minAmountOut` is entirely a host slippage guard.

## What this page will not claim

- A fixed Alcor router account or action name.
- That a ticker mid is a guaranteed fill price.
- A broadcast from this repository.
