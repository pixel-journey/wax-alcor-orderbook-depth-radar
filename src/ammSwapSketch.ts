/**
 * Educational AMM swap *sketch* for Alcor-class pools on WAX.
 * Does not broadcast. Does not invent pool action names.
 *
 * Pair with previewQuote / quoteIsNotFill: a reference price is not a fill.
 * Host must pass the live swap action name from get_abi (often on a pool or
 * router account — not assumed here).
 */

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const ACTION = /^[a-z1-5.]{1,12}$/;

export function buildAmmSwapSketch(input: {
  trader: string;
  /** Pool or router contract from host discovery */
  contract: string;
  /** From live get_abi only */
  actionName: string;
  abiReChecked: boolean;
  /** Host-formatted asset strings */
  amountIn: string;
  minAmountOut: string;
  /** Optional pool / path identifiers from host */
  abiData?: Record<string, unknown>;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; action: ChainAction; executed: false; notes: string[]; isFill: false } {
  if (!NAME.test(input.trader) || !NAME.test(input.contract)) {
    return { ok: false, reason: "trader and contract must be Antelope names" };
  }
  if (input.abiReChecked !== true) {
    return {
      ok: false,
      reason: "abiReChecked must be true after live get_abi for the pool/router",
    };
  }
  if (!ACTION.test(input.actionName)) {
    return { ok: false, reason: "actionName must be an Antelope action name from ABI" };
  }
  if (!input.amountIn.trim() || !input.minAmountOut.trim()) {
    return { ok: false, reason: "amountIn and minAmountOut must be non-empty host strings" };
  }

  return {
    ok: true,
    executed: false,
    isFill: false,
    notes: [
      "A swap sketch is not a confirmed fill until irreversible inclusion.",
      "minAmountOut is the host's slippage guard — this lab does not compute pool math.",
      "Order-book limit sketches live in orderActions.ts; this path is AMM/router.",
    ],
    action: {
      account: input.contract,
      name: input.actionName,
      authorization: [
        { actor: input.trader, permission: input.permission ?? "active" },
      ],
      data: {
        amount_in: input.amountIn,
        min_amount_out: input.minAmountOut,
        ...(input.abiData ?? {}),
      },
    },
  };
}

export function swapSketchIsNotFill(): true {
  return true;
}
