/**
 * Educational WAX Alcor order-book action shapes (alcordexmain).
 * Does not broadcast. Does not read live books or balances.
 *
 * Host must confirm the live ABI on the target chain before packing.
 * Order-book accounts differ by chain: WAX `alcordexmain`, EOS/Telos `eostokensdex`.
 */

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const QTY = /^[0-9]+\.[0-9]+ [A-Z]{1,7}$/;

export const WAX_ORDERBOOK = "alcordexmain" as const;

/**
 * limit - place a limit order. Exact field names must match live ABI;
 * this sketch uses the common teaching surface (bid/ask + quantities).
 */
export function buildLimitOrderAction(input: {
  trader: string;
  /** bid = buy base with quote; ask = sell base for quote */
  side: "bid" | "ask";
  /** Market id from host (pair table) */
  marketId: number;
  /** Amount of base asset */
  amount: string;
  /** Price as quote per base, host-formatted */
  price: string;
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
  if (!QTY.test(input.amount)) {
    return { ok: false, reason: "amount must look like '1.0000 SYMBOL'" };
  }
  if (typeof input.price !== "string" || !input.price.trim()) {
    return { ok: false, reason: "price must be a non-empty string from the host" };
  }
  const contract = input.contract ?? WAX_ORDERBOOK;
  if (!NAME.test(contract)) {
    return { ok: false, reason: "contract must be an Antelope name" };
  }

  return {
    ok: true,
    executed: false,
    notes: [
      "Depth radar GETs are not fills and not this action.",
      "Re-check alcordexmain ABI; field names can differ by deployment.",
      "A mid from depth.ts is not an executable price without host formatting.",
    ],
    action: {
      account: contract,
      name: input.side === "bid" ? "buyreceipt" : "sellreceipt",
      authorization: [
        { actor: input.trader, permission: input.permission ?? "active" },
      ],
      data: {
        market_id: input.marketId,
        amount: input.amount,
        price: input.price,
        // Teaching placeholder — host maps to live ABI keys after get_abi
        side: input.side,
      },
    },
  };
}

export function buildCancelOrderAction(input: {
  trader: string;
  marketId: number;
  orderId: number;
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
  const contract = input.contract ?? WAX_ORDERBOOK;

  return {
    ok: true,
    executed: false,
    notes: [
      "Cancel targets an open book order id from a host table read.",
      "Not the same as withdrawing AtomicMarket deposit balances.",
    ],
    action: {
      account: contract,
      name: "cancelorder",
      authorization: [
        { actor: input.trader, permission: input.permission ?? "active" },
      ],
      data: {
        market_id: input.marketId,
        order_id: input.orderId,
      },
    },
  };
}

/** A depth mid is not a fill. */
export function quoteIsNotFill(): true {
  return true;
}
