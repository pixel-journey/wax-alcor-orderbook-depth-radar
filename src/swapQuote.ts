/**
 * Educational swap / limit intent rules against a fixture book.
 * Not Alcor's on-chain ABI. Does not place an order. Does not fetch.
 *
 * A mid or ticker is a display number. A fill only exists after a signed
 * transaction reaches irreversible finality on the chain you use.
 */

export type Side = "buy" | "sell";

export type Intent = "market" | "limit";

export type QuoteInput = {
  side: Side;
  intent: Intent;
  /** Size in base units (educational integer). */
  size: number;
  /** Limit price; required for limit intent. */
  limitPrice?: number;
  /** Mid or last from a book/ticker snapshot. */
  referencePrice: number;
  /** Max adverse move in basis points (1 bps = 0.01%). */
  maxSlippageBps: number;
};

export type QuoteResult =
  | { ok: false; reason: string }
  | {
      ok: true;
      intent: Intent;
      side: Side;
      size: number;
      referencePrice: number;
      limitPrice: number | null;
      worstAcceptablePrice: number;
      /** Always false until a chain fill is confirmed elsewhere. */
      isFill: false;
      warning: string;
    };

export function quoteIsNotFill(): true {
  return true;
}

export function worstPrice(input: {
  side: Side;
  referencePrice: number;
  maxSlippageBps: number;
}): number {
  const mult = input.maxSlippageBps / 10_000;
  if (input.side === "buy") return input.referencePrice * (1 + mult);
  return input.referencePrice * (1 - mult);
}

export function previewQuote(input: QuoteInput): QuoteResult {
  if (!Number.isFinite(input.size) || input.size <= 0) {
    return { ok: false, reason: "size must be a positive number" };
  }
  if (!Number.isFinite(input.referencePrice) || input.referencePrice <= 0) {
    return { ok: false, reason: "referencePrice must be a positive number" };
  }
  if (!Number.isInteger(input.maxSlippageBps) || input.maxSlippageBps < 0 || input.maxSlippageBps > 5_000) {
    return { ok: false, reason: "maxSlippageBps must be an integer from 0 to 5000" };
  }
  if (input.intent === "limit") {
    if (input.limitPrice === undefined || !Number.isFinite(input.limitPrice) || input.limitPrice <= 0) {
      return { ok: false, reason: "limit intent requires a positive limitPrice" };
    }
  }
  const worst = worstPrice({
    side: input.side,
    referencePrice: input.referencePrice,
    maxSlippageBps: input.maxSlippageBps,
  });
  const limitPrice = input.intent === "limit" ? input.limitPrice! : null;
  if (limitPrice !== null) {
    if (input.side === "buy" && limitPrice > worst) {
      return { ok: false, reason: "limit buy is above worst acceptable price for this slippage cap" };
    }
    if (input.side === "sell" && limitPrice < worst) {
      return { ok: false, reason: "limit sell is below worst acceptable price for this slippage cap" };
    }
  }
  return {
    ok: true,
    intent: input.intent,
    side: input.side,
    size: input.size,
    referencePrice: input.referencePrice,
    limitPrice,
    worstAcceptablePrice: worst,
    isFill: false,
    warning:
      input.intent === "market"
        ? "Market intent still needs a signed chain action; book depth can move before inclusion"
        : "Limit intent is not resting on Alcor until a signed place order succeeds",
  };
}
