import type {
  StockAdapter,
  StockHistoryOptions,
  StockQuoteOptions,
  StockListOptions,
  StockKLine,
  StockQuote,
} from "../../types/stock.js";
import type { Result, Source } from "../../types/common.js";
import { ok, err } from "../../core/result.js";
import { formatDate, today } from "../../utils/date.js";
import { toNumber } from "../../utils/number.js";
import {
  fetchKLine,
  fetchCListPaginated,
  parseKLines,
  PERIOD_MAP,
  ADJUST_MAP,
  FS_FILTERS,
} from "./client.js";

function mapCListToQuotes(
  rows: Array<Record<string, number | string>>
): StockQuote[] {
  return rows.map((row) => ({
    symbol: String(row.f12),
    name: String(row.f14),
    price: toNumber(row.f2),
    change: toNumber(row.f4),
    changePercent: toNumber(row.f3),
    volume: toNumber(row.f5),
    amount: toNumber(row.f6),
    high: toNumber(row.f15),
    low: toNumber(row.f16),
    open: toNumber(row.f17),
    previousClose: toNumber(row.f18),
    turnoverRate: toNumber(row.f8),
    pe: toNumber(row.f9),
    pb: toNumber(row.f11),
    totalMarketCap: toNumber(row.f20),
    floatMarketCap: toNumber(row.f21),
  }));
}

export const eastmoneyStock: StockAdapter = {
  source: "eastmoney" as Source,

  async getHistory(opts: StockHistoryOptions): Promise<Result<StockKLine[]>> {
    const period = opts.period ?? "daily";
    const adjust = opts.adjust ?? "none";
    const klt = PERIOD_MAP[period];
    const fqt = ADJUST_MAP[adjust];
    const beg = opts.dateRange?.startDate
      ? formatDate(opts.dateRange.startDate)
      : "19700101";
    const end = opts.dateRange?.endDate
      ? formatDate(opts.dateRange.endDate)
      : today();

    const result = await fetchKLine(opts.symbol, klt, fqt, beg, end);
    if (!result.ok) {
      return err("NETWORK_ERROR", result.error.message, {
        source: "eastmoney",
        cause: result.error.cause,
      });
    }

    const data = result.data;
    if (!data.data || !data.data.klines) {
      return ok([]);
    }

    return ok(parseKLines(data.data.klines));
  },

  async getQuote(opts: StockQuoteOptions): Promise<Result<StockQuote[]>> {
    const market = opts.market ?? "all";
    const fs = FS_FILTERS[market] ?? FS_FILTERS.all;

    const result = await fetchCListPaginated(fs);
    if (!result.ok) {
      return err("NETWORK_ERROR", result.error.message, {
        source: "eastmoney",
        cause: result.error.cause,
      });
    }

    let quotes = mapCListToQuotes(result.data);

    if (opts.symbols && opts.symbols.length > 0) {
      const symbolSet = new Set(opts.symbols);
      quotes = quotes.filter((q) => symbolSet.has(q.symbol));
    }

    return ok(quotes);
  },

  async getList(opts: StockListOptions): Promise<Result<StockQuote[]>> {
    return this.getQuote!({ market: opts.market ?? "all" });
  },
};
