import type { DateRangeOptions, Result, Source } from "./common.js";

export interface ConvertibleBond {
  code: string;
  name: string;
  price: number;
  changePercent: number;
  stockSymbol: string;
  stockName: string;
  conversionPrice: number;
  conversionValue: number;
  premium: number;
}

export interface BondYieldCurve {
  date: string;
  term: string;
  yield: number;
}

export interface TreasuryRate {
  date: string;
  term: string;
  rate: number;
}

export interface BondAdapter {
  readonly source: Source;
  getConvertibleList?(): Promise<Result<ConvertibleBond[]>>;
  getYieldCurve?(opts: { date: string }): Promise<Result<BondYieldCurve[]>>;
  getTreasuryRate?(opts?: { dateRange?: DateRangeOptions }): Promise<Result<TreasuryRate[]>>;
}
