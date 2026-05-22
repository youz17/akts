import type { FundAdapter } from "../../types/fund.js";
import { eastmoneyFund } from "../../sources/eastmoney/fund.js";

export interface FundAdapterEntry {
  adapter: FundAdapter;
  priority: number;
}

export const fundAdapters: FundAdapterEntry[] = [
  { adapter: eastmoneyFund, priority: 1 },
];
