import type { AdjustType, DateRangeOptions, Result, Source } from "./common.js";

export interface StockKLine {
  date: string;
  open: number;
  close: number;
  high: number;
  low: number;
  volume: number;
  amount: number;
  turnover?: number;
  amplitude?: number;
  changePercent?: number;
  changeAmount?: number;
}

export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  amount: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  turnoverRate?: number;
  pe?: number;
  pb?: number;
  totalMarketCap?: number;
  floatMarketCap?: number;
}

export interface StockInfo {
  symbol: string;
  name: string;
  market: "sh" | "sz" | "bj";
  industry?: string;
  listDate?: string;
  totalShares?: number;
  floatShares?: number;
}

export interface FinancialStatement {
  symbol: string;
  reportDate: string;
  reportType: "annual" | "q1" | "q2" | "q3";
  revenue: number;
  netProfit: number;
  totalAssets: number;
  totalLiabilities: number;
  netAssets: number;
  eps: number;
  roe: number;
}

export interface StockHistoryOptions {
  symbol: string;
  period?: "daily" | "weekly" | "monthly";
  adjust?: AdjustType;
  dateRange?: DateRangeOptions;
  source?: Source;
}

export interface StockQuoteOptions {
  symbols?: string[];
  market?: "sh" | "sz" | "bj" | "all";
  source?: Source;
}

export interface StockListOptions {
  market?: "sh" | "sz" | "bj" | "all";
  source?: Source;
}

export interface StockAdapter {
  readonly source: Source;

  getHistory?(
    opts: StockHistoryOptions
  ): Promise<Result<StockKLine[]>>;

  getQuote?(
    opts: StockQuoteOptions
  ): Promise<Result<StockQuote[]>>;

  getList?(
    opts: StockListOptions
  ): Promise<Result<StockQuote[]>>;
}
