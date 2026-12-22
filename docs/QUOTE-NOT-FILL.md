# Quote is not a fill

> **Trust:** `educational-reference`. `src/swapQuote.ts` does not place orders.

| Idea | Teaching |
| --- | --- |
| Mid / ticker | Display only |
| Market intent | Still needs a **signed** chain action |
| Limit intent | Not resting until place succeeds on-chain |
| `isFill` | Always **false** in this lab |
| Slippage bps | 0–5000 teaching rail; worst price moves with side |

Depth reads stay in [ALCOR-READS.md](ALCOR-READS.md). Size vs notional: [SIZE-IS-NOT-NOTIONAL.md](../SIZE-IS-NOT-NOTIONAL.md). Finality after a real trade: [wax-offline-transaction-queue](https://github.com/pixel-journey/wax-offline-transaction-queue).

## What this page will not claim

- Alcor's exact swap or limit action ABI.
- Live pool reserves or guaranteed execution price.
- A broadcast.
