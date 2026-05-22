import type { ConvertibleBond, BondYieldCurve, TreasuryRate, BondAdapter } from "../../types/bond.js";
import type { Result, DateRangeOptions, Source } from "../../types/common.js";
import { executeWithFallback } from "../../core/fallback.js";
import { bondAdapters } from "./adapters.js";

export const bond = {
  async getConvertibleList(opts?: {
    source?: Source;
  }): Promise<Result<ConvertibleBond[]>> {
    return executeWithFallback<ConvertibleBond[], BondAdapter>(
      bondAdapters,
      "getConvertibleList",
      [],
      opts?.source
    );
  },

  async getYieldCurve(opts: {
    date: string;
    source?: Source;
  }): Promise<Result<BondYieldCurve[]>> {
    return executeWithFallback<BondYieldCurve[], BondAdapter>(
      bondAdapters,
      "getYieldCurve",
      [opts],
      opts.source
    );
  },

  async getTreasuryRate(opts?: {
    dateRange?: DateRangeOptions;
    source?: Source;
  }): Promise<Result<TreasuryRate[]>> {
    return executeWithFallback<TreasuryRate[], BondAdapter>(
      bondAdapters,
      "getTreasuryRate",
      [opts],
      opts?.source
    );
  },
};
