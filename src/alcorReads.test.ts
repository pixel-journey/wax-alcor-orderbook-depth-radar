import { describe, expect, it } from "vitest";
import {
  backoffMs,
  buildAmmPairs,
  buildMarkets,
  buildOrderbook,
  normalizeTickerId,
  tableRowsIsWrongTool,
} from "./alcorReads";

describe("alcorReads", () => {
  it("builds market and orderbook URLs and refuses bad depth", () => {
    const markets = buildMarkets();
    expect(markets.ok).toBe(true);
    if (markets.ok) {
      expect(markets.request.executed).toBe(false);
      expect(markets.request.url).toBe("https://wax.alcor.exchange/api/v2/tickers?hide_scam=true");
    }

    const id = normalizeTickerId("CR-tarukofficer_WAX-eosio.token");
    expect(id.ok).toBe(true);
    if (id.ok) expect(id.tickerId).toBe("cr-tarukofficer_wax-eosio.token");

    const book = buildOrderbook("cr-tarukofficer_wax-eosio.token", 50);
    expect(book.ok).toBe(true);
    if (book.ok) {
      expect(book.request.url).toContain("/api/v2/tickers/cr-tarukofficer_wax-eosio.token/orderbook");
      expect(book.request.url).toContain("depth=50");
    }

    expect(buildOrderbook("cr-tarukofficer_wax-eosio.token", 301).ok).toBe(false);
    expect(buildOrderbook("WAX_PXJ", 20).ok).toBe(false);
    expect(buildAmmPairs().ok).toBe(true);
    expect(backoffMs(429, 1)).toBe(1000);
    expect(backoffMs(429, 3)).toBe(4000);
    expect(backoffMs(404, 1)).toBe(0);
    expect(tableRowsIsWrongTool()).toBe(true);
  });
});
