import type { BondAdapter, ConvertibleBond, BondYieldCurve, TreasuryRate } from "../../types/bond.js";
import type { Result, Source, DateRangeOptions } from "../../types/common.js";
import { httpGetJson } from "../../core/http.js";
import { ok, err } from "../../core/result.js";
import { toNumber } from "../../utils/number.js";

interface EmCBListResponse {
  result: {
    pages: number;
    count: number;
    data: Array<Record<string, any>>;
  } | null;
  success: boolean;
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

export const eastmoneyBond: BondAdapter = {
  source: "eastmoney" as Source,

  async getConvertibleList(): Promise<Result<ConvertibleBond[]>> {
    const allBonds: ConvertibleBond[] = [];
    let page = 1;
    const pageSize = 500;

    while (true) {
      const params = new URLSearchParams({
        reportName: "RPT_BOND_CB_LIST",
        columns: "ALL",
        source: "WEB",
        client: "WEB",
        pageSize: String(pageSize),
        pageNumber: String(page),
        sortColumns: "PUBLIC_START_DATE",
        sortTypes: "-1",
      });

      const result = await httpGetJson<EmCBListResponse>(
        `https://datacenter-web.eastmoney.com/api/data/v1/get?${params}`
      );

      if (!result.ok) {
        return err("NETWORK_ERROR", result.error.message, {
          source: "eastmoney",
          cause: result.error.cause,
        });
      }

      const data = result.data;
      if (!data.success || !data.result || !data.result.data) {
        if (allBonds.length > 0) break;
        return ok([]);
      }

      for (const item of data.result.data) {
        allBonds.push({
          code: String(item.SECURITY_CODE ?? ""),
          name: String(item.SECURITY_NAME_ABBR ?? ""),
          price: toNumber(item.CURRENT_BOND_PRICE ?? item.CURRENT_BOND_PRICENEW),
          changePercent: toNumber(item.CHANGE_RATE),
          stockSymbol: String(item.CONVERT_STOCK_CODE ?? ""),
          stockName: String(item.CONVERT_STOCK_NAME ?? ""),
          conversionPrice: toNumber(item.TRANSFER_PRICE),
          conversionValue: toNumber(item.TRANSFER_VALUE),
          premium: toNumber(item.TRANSFER_PREMIUM_RATIO),
        });
      }

      if (page >= data.result.pages) break;
      page++;
      await sleep(500 + Math.random() * 500);
    }

    return ok(allBonds);
  },

  async getYieldCurve(opts: { date: string }): Promise<Result<BondYieldCurve[]>> {
    const dateFormatted = opts.date.includes("-")
      ? opts.date
      : `${opts.date.slice(0, 4)}-${opts.date.slice(4, 6)}-${opts.date.slice(6, 8)}`;

    const params = new URLSearchParams({
      reportName: "RPT_BOND_GOV_CURVE",
      columns: "ALL",
      source: "WEB",
      client: "WEB",
      filter: `(TRADE_DATE='${dateFormatted}')`,
      pageSize: "500",
      pageNumber: "1",
    });

    const result = await httpGetJson<EmCBListResponse>(
      `https://datacenter-web.eastmoney.com/api/data/v1/get?${params}`
    );

    if (!result.ok) {
      return err("NETWORK_ERROR", result.error.message, {
        source: "eastmoney",
        cause: result.error.cause,
      });
    }

    if (!result.data.result?.data || result.data.result.data.length === 0) {
      return ok([]);
    }

    const tenors = ["3M", "6M", "1Y", "2Y", "3Y", "5Y", "7Y", "10Y", "20Y", "30Y"];
    const tenorKeys = ["YEAR_0.25", "YEAR_0.5", "YEAR_1", "YEAR_2", "YEAR_3", "YEAR_5", "YEAR_7", "YEAR_10", "YEAR_20", "YEAR_30"];

    const curves: BondYieldCurve[] = [];
    const row = result.data.result.data[0];
    const tradeDate = String(row.TRADE_DATE ?? dateFormatted).slice(0, 10);

    for (let i = 0; i < tenors.length; i++) {
      const value = row[tenorKeys[i]];
      if (value != null) {
        curves.push({
          date: tradeDate,
          term: tenors[i],
          yield: toNumber(value),
        });
      }
    }

    return ok(curves);
  },

  async getTreasuryRate(opts?: { dateRange?: DateRangeOptions }): Promise<Result<TreasuryRate[]>> {
    const today = new Date().toISOString().slice(0, 10);
    const date = opts?.dateRange?.endDate ?? today;

    const curveResult = await this.getYieldCurve!({ date });
    if (!curveResult.ok) return curveResult as Result<any>;

    const rates: TreasuryRate[] = curveResult.data.map((c) => ({
      date: c.date,
      term: c.term,
      rate: c.yield,
    }));

    return ok(rates);
  },
};
