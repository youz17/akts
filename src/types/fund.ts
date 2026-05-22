import type { DateRangeOptions, Result, Source } from "./common.js";

export interface FundNav {
  date: string;
  nav: number;
  accumulatedNav: number;
  dailyReturn?: number;
}

export interface FundInfo {
  code: string;
  name: string;
  type: "stock" | "bond" | "hybrid" | "money" | "index" | "qdii" | "fof";
  manager: string;
  company: string;
  establishDate: string;
  size: number;
}

export interface FundHolding {
  fundCode: string;
  reportDate: string;
  stockSymbol: string;
  stockName: string;
  holdingPercent: number;
  holdingShares: number;
  holdingValue: number;
}

export interface FundAdapter {
  readonly source: Source;
  getNav?(opts: { code: string; dateRange?: DateRangeOptions }): Promise<Result<FundNav[]>>;
  getInfo?(opts: { code: string }): Promise<Result<FundInfo>>;
  getHoldings?(opts: { code: string }): Promise<Result<FundHolding[]>>;
  getList?(opts: { type?: string }): Promise<Result<FundInfo[]>>;
}
