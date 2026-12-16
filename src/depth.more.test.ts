import { describe, expect, it } from "vitest";
import { SAMPLE_LEVELS, notionalRadar, radar } from "./depth";

describe("size is not notional", () => {
  it("the sample book is -5000 in size and -4285 in notional", () => {
    const size = radar(SAMPLE_LEVELS, 100n);
    const notion = notionalRadar(SAMPLE_LEVELS, 100n);
    expect(size.imbalanceBps).toBe(-5000n);
    expect(notion.bid).toBe(2750n);
    expect(notion.ask).toBe(1100n);
    expect(notion.atMid).toBe(400n);
    expect(notion.imbalanceBps).toBe(-4285n);
    expect(notion.imbalanceBps).not.toBe(size.imbalanceBps);
  });

  it("moving the mid turns the old mid level into a bid", () => {
    const view = radar(SAMPLE_LEVELS, 105n);
    expect(view.bid).toBe(34n);
    expect(view.ask).toBe(10n);
    expect(view.atMid).toBe(0n);
    expect(view.imbalanceBps).toBe(-5454n);
  });

  it("the tier label does not choose the side", () => {
    const levels = [
      { price: 90n, size: 5n, tierBps: 100 as const },
      { price: 120n, size: 5n, tierBps: 5 as const },
    ];
    expect(radar(levels, 100n)).toMatchObject({ bid: 5n, ask: 5n, atMid: 0n, imbalanceBps: 0n });
  });
});
