# Reading Alcor markets without treating them as a swap

> **Trust:** `educational-reference`. `src/alcorReads.ts` builds URLs and does not send them. `radar()` still runs on a fixture, not a live book.

Alcor is not a chain RPC and not Hyperion. Spot books and AMM pairs live on **https://wax.alcor.exchange**. Placing an order is a signed transaction to `alcordexmain` (spot) or `swap.alcor` (AMM). This lab does not build those actions.

Official market-data notes: [Alcor market data](https://docs.alcor.exchange/api/market-data).

## Which GET

| Need | Path | Notes |
| --- | --- | --- |
| Ticker list | `GET /api/v2/tickers?hide_scam=true` | Markets, not depth. |
| One order book | `GET /api/v2/tickers/<ticker_id>/orderbook?depth=` | `ticker_id` is lowercase. |
| AMM pairs | `GET /api/v2/amm/pairs?hide_scam=true` | `swap.alcor`, not the spot book. |
| Fixture imbalance | `radar(SAMPLE_LEVELS, mid)` | Offline math. Mid size is left out of the denominator. |

Locked, unsent:

```http
GET https://wax.alcor.exchange/api/v2/tickers?hide_scam=true
GET https://wax.alcor.exchange/api/v2/tickers/cr-tarukofficer_wax-eosio.token/orderbook?depth=50
GET https://wax.alcor.exchange/api/v2/amm/pairs?hide_scam=true
```

## ticker_id

Format: `symbol-contract_symbol-contract`, all lowercase. Uppercase paths 404.

| Input | Result |
| --- | --- |
| `CR-tarukofficer_WAX-eosio.token` | normalized to `cr-tarukofficer_wax-eosio.token` |
| `WAX_PXJ` | refused — each leg needs `symbol-contract` |

## Depth and load

| Rule | This lab |
| --- | --- |
| Default depth | **50** |
| Maximum depth | **300** (Alcor's documented default ceiling; this lab refuses higher) |
| Polling | Do not hit depth 300 on a timer. Cache. |
| HTTP 429 | `backoffMs`: 1000, 2000, 4000, 8000 ms. Do not fan out to other families. |
| Wrong tool | `get_table_rows` on `alcordexmain` is not the market-data API for a UI book. |

Host choice and failover stay in [wax-public-endpoint-failover](https://github.com/pixel-journey/wax-public-endpoint-failover). Alcor has its own origin list.

## How this sits next to `radar()`

1. Optionally build an orderbook URL (unsent here).
2. If you ever parse a real response in a host app, map levels into `{ price, size, tierBps }` only when you know the tier rule you want.
3. Run `radar` or `notionalRadar` offline. Size imbalance and notional imbalance are different numbers.
4. A walk through asks for slippage is [wax-automated-slippage-tolerance-optimizer](https://github.com/pixel-journey/wax-automated-slippage-tolerance-optimizer) — still a fixture, not a live quote.

## Security

- No private key in query strings.
- One in-flight Alcor request. A 429 waits; a 404 does not mean "try the chain RPC for `/api/v2`."
- Do not treat imbalance as a trade signal.
- Spot vs AMM: different contracts, different paths.

## What this page will not claim

- That wax.alcor.exchange answered today.
- A live mid price or a recommended order.
- That `radar` on SAMPLE_LEVELS is an Alcor snapshot.
