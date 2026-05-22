import type {
  StockAdapter,
  StockQuoteOptions,
  StockQuote,
} from "../../types/stock.js";
import type { Result, Source } from "../../types/common.js";
import { ok, err } from "../../core/result.js";
import { fetchSinaQuotes } from "./client.js";

export const sinaStock: StockAdapter = {
  source: "sina" as Source,

  async getQuote(opts: StockQuoteOptions): Promise<Result<StockQuote[]>> {
    if (!opts.symbols || opts.symbols.length === 0) {
      return err("INVALID_PARAM", "Sina adapter requires explicit symbol list", {
        source: "sina",
      });
    }

    const result = await fetchSinaQuotes(opts.symbols);
    if (!result.ok) {
      return err("NETWORK_ERROR", result.error.message, {
        source: "sina",
        cause: result.error.cause,
      });
    }

    const quotes: StockQuote[] = result.data.map((raw) => ({
      symbol: raw.symbol,
      name: raw.name,
      price: raw.price,
      change: raw.price - raw.previousClose,
      changePercent:
        raw.previousClose > 0
          ? ((raw.price - raw.previousClose) / raw.previousClose) * 100
          : 0,
      volume: raw.volume,
      amount: raw.amount,
      high: raw.high,
      low: raw.low,
      open: raw.open,
      previousClose: raw.previousClose,
    }));

    return ok(quotes);
  },

  // Sina getHistory requires JS decryption (py_mini_racer) — not implemented.
  // Eastmoney handles history as primary source.

  // Sina getList requires paginating Market_Center API — not implemented.
  // Eastmoney handles list as primary source.
};
