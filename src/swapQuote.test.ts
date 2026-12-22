import { describe, expect, it } from "vitest";
import { previewQuote, quoteIsNotFill, worstPrice } from "./swapQuote";

describe("swap quote", () => {
  it("never marks a quote as a fill", () => {
    expect(quoteIsNotFill()).toBe(true);
    expect(worstPrice({ side: "buy", referencePrice: 100, maxSlippageBps: 100 })).toBe(101);

    const ok = previewQuote({
      side: "buy",
      intent: "market",
      size: 10,
      referencePrice: 100,
      maxSlippageBps: 50,
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(ok.isFill).toBe(false);

    expect(
      previewQuote({
        side: "buy",
        intent: "limit",
        size: 10,
        referencePrice: 100,
        limitPrice: 200,
        maxSlippageBps: 50,
      }).ok
    ).toBe(false);
  });
});
