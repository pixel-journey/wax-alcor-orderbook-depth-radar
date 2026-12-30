import { describe, expect, it } from "vitest";
import {
  buildAmmSwapSketch,
  swapSketchIsNotFill,
} from "./ammSwapSketch";

describe("ammSwapSketch", () => {
  it("requires ABI re-check and never claims a fill", () => {
    expect(
      buildAmmSwapSketch({
        trader: "alice",
        contract: "swap.alcor",
        actionName: "swapexact",
        abiReChecked: false,
        amountIn: "1.00000000 WAX",
        minAmountOut: "0.90000000 TLM",
      }).ok
    ).toBe(false);

    const ok = buildAmmSwapSketch({
      trader: "alice",
      contract: "swap.alcor",
      actionName: "swapexact",
      abiReChecked: true,
      amountIn: "1.00000000 WAX",
      minAmountOut: "0.90000000 TLM",
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.isFill).toBe(false);
      expect(ok.executed).toBe(false);
      expect(ok.action.name).toBe("swapexact");
    }

    expect(swapSketchIsNotFill()).toBe(true);
  });
});
