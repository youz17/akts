export const VERSION = "0.1.0";

export { stock } from "./domains/stock/index.js";
export { fund } from "./domains/fund/index.js";
export { bond } from "./domains/bond/index.js";
export { configure, getConfig, resetConfig } from "./core/config.js";
export { ok, err, isOk, isErr, unwrap } from "./core/result.js";

export type {
  Result,
  AktsError,
  AktsErrorCode,
  AktsConfig,
  Source,
  AdjustType,
  DateRangeOptions,
} from "./types/common.js";

export type {
  StockKLine,
  StockQuote,
  StockInfo,
  StockHistoryOptions,
  StockQuoteOptions,
  StockListOptions,
  FinancialStatement,
} from "./types/stock.js";

export type {
  FundNav,
  FundInfo,
  FundHolding,
} from "./types/fund.js";

export type {
  ConvertibleBond,
  BondYieldCurve,
  TreasuryRate,
} from "./types/bond.js";
