import type { FundNav, FundInfo, FundHolding, FundAdapter } from "../../types/fund.js";
import type { Result, DateRangeOptions, Source } from "../../types/common.js";
import { executeWithFallback } from "../../core/fallback.js";
import { fundAdapters } from "./adapters.js";

export const fund = {
  async getNav(opts: {
    code: string;
    dateRange?: DateRangeOptions;
    source?: Source;
  }): Promise<Result<FundNav[]>> {
    return executeWithFallback<FundNav[], FundAdapter>(
      fundAdapters,
      "getNav",
      [opts],
      opts.source
    );
  },

  async getInfo(opts: {
    code: string;
    source?: Source;
  }): Promise<Result<FundInfo>> {
    return executeWithFallback<FundInfo, FundAdapter>(
      fundAdapters,
      "getInfo",
      [opts],
      opts.source
    );
  },

  async getHoldings(opts: {
    code: string;
    source?: Source;
  }): Promise<Result<FundHolding[]>> {
    return executeWithFallback<FundHolding[], FundAdapter>(
      fundAdapters,
      "getHoldings",
      [opts],
      opts.source
    );
  },

  async getList(opts: {
    type?: string;
    source?: Source;
  }): Promise<Result<FundInfo[]>> {
    return executeWithFallback<FundInfo[], FundAdapter>(
      fundAdapters,
      "getList",
      [opts],
      opts.source
    );
  },
};
