/**
 * Unsent Alcor market-data URLs for WAX.
 * Base host is https://wax.alcor.exchange — not a chain RPC and not Hyperion.
 * This file does not open a socket. Depth above 300 is refused; default is 50.
 * ticker_id is lowercase symbol-contract_symbol-contract.
 *
 * Docs: https://docs.alcor.exchange/api/market-data
 */

export const ALCOR_ORIGIN = "https://wax.alcor.exchange";
export const DEPTH_DEFAULT = 50;
export const DEPTH_MAX = 300;

export type UnsentGet = {
  method: "GET";
  url: string;
  executed: false;
  family: "alcor";
  why: string;
};

function fail(reason: string): { ok: false; reason: string } {
  return { ok: false, reason };
}

/** Spot ticker_id: lowercase symbol-contract_symbol-contract. */
export function normalizeTickerId(raw: string): { ok: false; reason: string } | { ok: true; tickerId: string } {
  const tickerId = raw.trim().toLowerCase();
  if (!tickerId) return fail("ticker_id is empty");
  if (tickerId !== raw.trim()) {
    // still accept after lowercasing; callers should store the normalized form
  }
  const parts = tickerId.split("_");
  if (parts.length !== 2) return fail("ticker_id must be base_quote with one underscore");
  for (const leg of parts) {
    const bits = leg.split("-");
    if (bits.length !== 2) return fail("each leg is symbol-contract");
    const [symbol, contract] = bits;
    if (!/^[a-z0-9.]{1,12}$/.test(symbol)) return fail(`symbol is not valid: ${symbol}`);
    if (!/^[a-z1-5.]{1,12}$/.test(contract)) return fail(`contract is not an Antelope name: ${contract}`);
  }
  return { ok: true, tickerId };
}

export function buildMarkets(
  origin: string = ALCOR_ORIGIN,
  hideScam = true
): { ok: false; reason: string } | { ok: true; request: UnsentGet } {
  let base: URL;
  try {
    base = new URL(origin);
  } catch {
    return fail("origin must be an https URL");
  }
  if (base.protocol !== "https:" || base.pathname !== "/") return fail("origin must be https with no path");
  const url = new URL("/api/v2/tickers", base);
  if (hideScam) url.searchParams.set("hide_scam", "true");
  return {
    ok: true,
    request: {
      method: "GET",
      url: url.toString(),
      executed: false,
      family: "alcor",
      why: "Spot ticker list. Not a depth book and not a swap quote.",
    },
  };
}

export function buildOrderbook(
  tickerId: string,
  depth: number = DEPTH_DEFAULT,
  origin: string = ALCOR_ORIGIN
): { ok: false; reason: string } | { ok: true; request: UnsentGet } {
  const id = normalizeTickerId(tickerId);
  if (!id.ok) return id;
  if (!Number.isInteger(depth) || depth < 1 || depth > DEPTH_MAX) {
    return fail(`depth must be an integer from 1 to ${DEPTH_MAX}; default ${DEPTH_DEFAULT}`);
  }
  let base: URL;
  try {
    base = new URL(origin);
  } catch {
    return fail("origin must be an https URL");
  }
  if (base.protocol !== "https:" || base.pathname !== "/") return fail("origin must be https with no path");
  const url = new URL(`/api/v2/tickers/${id.tickerId}/orderbook`, base);
  url.searchParams.set("depth", String(depth));
  return {
    ok: true,
    request: {
      method: "GET",
      url: url.toString(),
      executed: false,
      family: "alcor",
      why: "One order book page. Do not poll depth 300 on a timer. A 429 means wait, not fan-out.",
    },
  };
}

export function buildAmmPairs(
  origin: string = ALCOR_ORIGIN,
  hideScam = true
): { ok: false; reason: string } | { ok: true; request: UnsentGet } {
  let base: URL;
  try {
    base = new URL(origin);
  } catch {
    return fail("origin must be an https URL");
  }
  if (base.protocol !== "https:" || base.pathname !== "/") return fail("origin must be https with no path");
  const url = new URL("/api/v2/amm/pairs", base);
  if (hideScam) url.searchParams.set("hide_scam", "true");
  return {
    ok: true,
    request: {
      method: "GET",
      url: url.toString(),
      executed: false,
      family: "alcor",
      why: "AMM pairs on swap.alcor. Spot order books are a different path. Placing a trade is a signed chain action, not this GET.",
    },
  };
}

/** After HTTP 429, wait this many ms before retrying the same Alcor host. */
export function backoffMs(status: number, attempt: number): number {
  if (status !== 429) return 0;
  if (!Number.isInteger(attempt) || attempt < 1) return 1000;
  const step = Math.min(attempt, 4);
  return 1000 * 2 ** (step - 1);
}

/** Chain get_table_rows on alcordexmain is not the market-data API. */
export function tableRowsIsWrongTool(): true {
  return true;
}
