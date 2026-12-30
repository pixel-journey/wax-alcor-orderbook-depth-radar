/**
 * Educational WAX Alcor order-book action *sketches*.
 * Does not broadcast. Does not invent a stable ABI.
 *
 * Order-book accounts differ by chain: WAX `alcordexmain`, EOS/Telos `eostokensdex`.
 * Host must pass action names from a live get_abi (abiReChecked: true).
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

export const WAX_ORDERBOOK = "alcordexmain" as const;

export function buildLimitOrderSketch(input: {
  trader: string;
  side: "bid" | "ask";
  marketId: number;
  /** Host-formatted amount / price strings */
  amount: string;
  price: string;
  /** From live get_abi only */
  actionName: string;
  /** Optional extra ABI fields */
  abiData?: Record<string, unknown>;
  abiReChecked: boolean;
  contract?: string;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; action: ChainAction; executed: false; notes: string[] } {
  if (!NAME.test(input.trader)) {
    return { ok: false, reason: "trader must be an Antelope name" };
  }
  if (input.side !== "bid" && input.side !== "ask") {
    return { ok: false, reason: "side must be bid or ask" };
  }
  if (!Number.isInteger(input.marketId) || input.marketId < 0) {
    return { ok: false, reason: "market_id must be a non-negative integer" };
  }
  if (!input.amount.trim() || !input.price.trim()) {
    return { ok: false, reason: "amount and price must be non-empty host strings" };
  }
  if (input.abiReChecked !== true) {
    return {
      ok: false,
      reason: "abiReChecked must be true after live get_abi for alcordexmain",
    };
  }
  if (!ACTION.test(input.actionName)) {
    return { ok: false, reason: "actionName must be an Antelope action name from ABI" };
  }
  const contract = input.contract ?? WAX_ORDERBOOK;
  if (!NAME.test(contract)) {
    return { ok: false, reason: "contract must be an Antelope name" };
  }

  return {
    ok: true,
    executed: false,
    notes: [
      "Depth radar GETs are not fills.",
      "A mid from depth.ts is not an executable price without host formatting.",
      "Action name and data keys must match the live ABI you just read.",
    ],
    action: {
      account: contract,
      name: input.actionName,
      authorization: [
        { actor: input.trader, permission: input.permission ?? "active" },
      ],
      data: {
        market_id: input.marketId,
        amount: input.amount,
        price: input.price,
        side: input.side,
        ...(input.abiData ?? {}),
      },
    },
  };
}

export function buildCancelOrderSketch(input: {
  trader: string;
  marketId: number;
  orderId: number;
  actionName: string;
  abiReChecked: boolean;
  abiData?: Record<string, unknown>;
  contract?: string;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; action: ChainAction; executed: false; notes: string[] } {
  if (!NAME.test(input.trader)) {
    return { ok: false, reason: "trader must be an Antelope name" };
  }
  if (!Number.isInteger(input.marketId) || input.marketId < 0) {
    return { ok: false, reason: "market_id must be a non-negative integer" };
  }
  if (!Number.isInteger(input.orderId) || input.orderId < 0) {
    return { ok: false, reason: "order_id must be a non-negative integer" };
  }
  if (input.abiReChecked !== true) {
    return {
      ok: false,
      reason: "abiReChecked must be true after live get_abi",
    };
  }
  if (!ACTION.test(input.actionName)) {
    return { ok: false, reason: "actionName must be an Antelope action name from ABI" };
  }
  const contract = input.contract ?? WAX_ORDERBOOK;

  return {
    ok: true,
    executed: false,
    notes: [
      "Cancel targets an open book order id from a host table read.",
      "Not the same as AtomicMarket withdraw.",
    ],
    action: {
      account: contract,
      name: input.actionName,
      authorization: [
        { actor: input.trader, permission: input.permission ?? "active" },
      ],
      data: {
        market_id: input.marketId,
        order_id: input.orderId,
        ...(input.abiData ?? {}),
      },
    },
  };
}

/** A depth mid is not a fill. */
export function quoteIsNotFill(): true {
  return true;
}
