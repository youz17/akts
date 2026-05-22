import type {
  StockHistoryOptions,
  StockQuoteOptions,
  StockListOptions,
  StockKLine,
  StockQuote,
  StockAdapter,
} from "../../types/stock.js";
import type { Result } from "../../types/common.js";
import { executeWithFallback } from "../../core/fallback.js";
import { stockAdapters } from "./adapters.js";

export const stock = {
  async getHistory(
    opts: StockHistoryOptions
  ): Promise<Result<StockKLine[]>> {
    return executeWithFallback<StockKLine[], StockAdapter>(
      stockAdapters,
      "getHistory",
      [opts],
      opts.source
    );
  },

  async getQuote(
    opts: StockQuoteOptions
  ): Promise<Result<StockQuote[]>> {
    return executeWithFallback<StockQuote[], StockAdapter>(
      stockAdapters,
      "getQuote",
      [opts],
      opts.source
    );
  },

  async getList(
    opts: StockListOptions
  ): Promise<Result<StockQuote[]>> {
    return executeWithFallback<StockQuote[], StockAdapter>(
      stockAdapters,
      "getList",
      [opts],
      opts.source
    );
  },
};
