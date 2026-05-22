import type { BondAdapter } from "../../types/bond.js";
import { eastmoneyBond } from "../../sources/eastmoney/bond.js";

export interface BondAdapterEntry {
  adapter: BondAdapter;
  priority: number;
}

export const bondAdapters: BondAdapterEntry[] = [
  { adapter: eastmoneyBond, priority: 1 },
];
