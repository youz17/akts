import type { FundAdapter, FundNav, FundInfo, FundHolding } from "../../types/fund.js";
import type { Result, Source, DateRangeOptions } from "../../types/common.js";
import { httpGetJson, httpGet } from "../../core/http.js";
import { ok, err } from "../../core/result.js";
import { toNumber } from "../../utils/number.js";

interface EmFundNavResponse {
  TotalCount: number;
  Data: {
    LSJZList: Array<{
      FSRQ: string;
      DWJZ: string;
      LJJZ: string;
      JZZZL: string;
    }>;
  };
}

const FUND_TYPE_MAP: Record<string, FundInfo["type"]> = {
  "股票型": "stock",
  "混合型": "hybrid",
  "混合型-偏股": "hybrid",
  "混合型-偏债": "hybrid",
  "混合型-平衡": "hybrid",
  "混合型-灵活": "hybrid",
  "债券型": "bond",
  "债券型-长债": "bond",
  "债券型-中短债": "bond",
  "指数型": "index",
  "指数型-股票": "index",
  "QDII": "qdii",
  "QDII-ETF": "qdii",
  "货币型": "money",
  "FOF": "fof",
  "FOF-进取型": "fof",
  "FOF-稳健型": "fof",
};

function mapFundType(typeStr: string): FundInfo["type"] {
  return FUND_TYPE_MAP[typeStr] ?? "hybrid";
}

export const eastmoneyFund: FundAdapter = {
  source: "eastmoney" as Source,

  async getNav(opts: {
    code: string;
    dateRange?: DateRangeOptions;
  }): Promise<Result<FundNav[]>> {
    const params = new URLSearchParams({
      fundCode: opts.code,
      pageIndex: "1",
      pageSize: "20000",
      startDate: opts.dateRange?.startDate ?? "",
      endDate: opts.dateRange?.endDate ?? "",
    });

    const result = await httpGetJson<EmFundNavResponse>(
      `https://api.fund.eastmoney.com/f10/lsjz?${params}`,
      {
        headers: {
          Referer: `https://fundf10.eastmoney.com/jjjz_${opts.code}.html`,
        },
      }
    );

    if (!result.ok) {
      return err("NETWORK_ERROR", result.error.message, {
        source: "eastmoney",
        cause: result.error.cause,
      });
    }

    const list = result.data?.Data?.LSJZList;
    if (!list || list.length === 0) return ok([]);

    const navs: FundNav[] = list.map((item) => ({
      date: item.FSRQ,
      nav: toNumber(item.DWJZ),
      accumulatedNav: toNumber(item.LJJZ),
      dailyReturn: item.JZZZL ? toNumber(item.JZZZL) : undefined,
    }));

    return ok(navs);
  },

  async getList(opts: {
    type?: string;
  }): Promise<Result<FundInfo[]>> {
    const result = await httpGet(
      "https://fund.eastmoney.com/js/fundcode_search.js"
    );

    if (!result.ok) {
      return err("NETWORK_ERROR", result.error.message, {
        source: "eastmoney",
        cause: result.error.cause,
      });
    }

    const match = result.data.match(/var r = (\[.+\])/s);
    if (!match) {
      return err("PARSE_ERROR", "Failed to parse fund list JS", {
        source: "eastmoney",
      });
    }

    let rawList: string[][];
    try {
      rawList = JSON.parse(match[1]);
    } catch {
      return err("PARSE_ERROR", "Failed to parse fund list JSON", {
        source: "eastmoney",
      });
    }

    let funds: FundInfo[] = rawList.map((item) => ({
      code: item[0],
      name: item[2],
      type: mapFundType(item[3]),
      manager: "",
      company: "",
      establishDate: "",
      size: 0,
    }));

    if (opts.type) {
      funds = funds.filter((f) => f.type === opts.type);
    }

    return ok(funds);
  },

  async getInfo(opts: { code: string }): Promise<Result<FundInfo>> {
    const listResult = await this.getList!({});
    if (!listResult.ok) return listResult as Result<FundInfo>;

    const found = listResult.data.find((f) => f.code === opts.code);
    if (!found) {
      return err("INVALID_PARAM", `Fund ${opts.code} not found`, {
        source: "eastmoney",
      });
    }

    return ok(found);
  },

  async getHoldings(opts: {
    code: string;
  }): Promise<Result<FundHolding[]>> {
    const year = new Date().getFullYear();
    const result = await httpGet(
      `https://fundf10.eastmoney.com/FundArchivesDatas.aspx?type=jjcc&code=${opts.code}&year=${year}&topline=10`,
      {
        headers: {
          Referer: `https://fundf10.eastmoney.com/ccmx_${opts.code}.html`,
        },
      }
    );

    if (!result.ok) {
      return err("NETWORK_ERROR", result.error.message, {
        source: "eastmoney",
        cause: result.error.cause,
      });
    }

    const holdings: FundHolding[] = [];

    const tableMatch = result.data.match(/content:"(.+?)"/s);
    if (!tableMatch) return ok([]);

    const html = tableMatch[1];
    const rowRegex =
      /<tr>.*?<a.*?(\d{6})<\/a>.*?<td.*?>(.*?)<\/td>.*?(\d+\.\d+)%.*?<\/tr>/gs;
    let match: RegExpExecArray | null;

    while ((match = rowRegex.exec(html)) !== null) {
      holdings.push({
        fundCode: opts.code,
        reportDate: "",
        stockSymbol: match[1],
        stockName: match[2].replace(/<[^>]+>/g, ""),
        holdingPercent: toNumber(match[3]),
        holdingShares: 0,
        holdingValue: 0,
      });
    }

    return ok(holdings);
  },
};
