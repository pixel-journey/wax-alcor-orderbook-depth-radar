import { describe, expect, it } from "vitest";
import {
  buildCancelOrderSketch,
  buildLimitOrderSketch,
  quoteIsNotFill,
} from "./orderActions";

describe("orderActions", () => {
  it("refuses without ABI re-check and builds when confirmed", () => {
    expect(
      buildLimitOrderSketch({
        trader: "alice",
        side: "bid",
        marketId: 1,
        amount: "1.0000 WAX",
        price: "0.05",
        actionName: "limitbuy",
        abiReChecked: false,
      }).ok
    ).toBe(false);

    const ok = buildLimitOrderSketch({
      trader: "alice",
      side: "bid",
      marketId: 1,
      amount: "1.0000 WAX",
      price: "0.05",
      actionName: "limitbuy",
      abiReChecked: true,
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.action.account).toBe("alcordexmain");
      expect(ok.executed).toBe(false);
    }

    const c = buildCancelOrderSketch({
      trader: "alice",
      marketId: 1,
      orderId: 7,
      actionName: "cancelorder",
      abiReChecked: true,
    });
    expect(c.ok).toBe(true);
    if (c.ok) expect(c.action.name).toBe("cancelorder");

    expect(quoteIsNotFill()).toBe(true);
  });
});
