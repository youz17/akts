import type { StockAdapter } from "../../types/stock.js";
import { eastmoneyStock } from "../../sources/eastmoney/stock.js";

export interface StockAdapterEntry {
  adapter: StockAdapter;
  priority: number;
}

export const stockAdapters: StockAdapterEntry[] = [
  { adapter: eastmoneyStock, priority: 1 },
];
