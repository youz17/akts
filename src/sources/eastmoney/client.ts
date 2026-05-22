import type { StockKLine } from "../../types/stock.js";
import type { Result } from "../../types/common.js";
import { httpGetJson } from "../../core/http.js";
import { ok, err } from "../../core/result.js";
import { toNumber } from "../../utils/number.js";

export function toSecId(symbol: string): string {
  const marketCode = symbol.startsWith("6") ? "1" : "0";
  return `${marketCode}.${symbol}`;
}

export const PERIOD_MAP = {
  daily: "101",
  weekly: "102",
  monthly: "103",
} as const;

export const ADJUST_MAP = {
  none: "0",
  qfq: "1",
  hfq: "2",
} as const;

export function parseKLines(klines: string[]): StockKLine[] {
  return klines.map((line) => {
    const [
      date,
      open,
      close,
      high,
      low,
      volume,
      amount,
      amplitude,
      changePct,
      changeAmt,
      turnover,
    ] = line.split(",");
    return {
      date,
      open: toNumber(open),
      close: toNumber(close),
      high: toNumber(high),
      low: toNumber(low),
      volume: toNumber(volume),
      amount: toNumber(amount),
      amplitude: toNumber(amplitude),
      changePercent: toNumber(changePct),
      changeAmount: toNumber(changeAmt),
      turnover: toNumber(turnover),
    };
  });
}

const EM_KLINE_URL =
  "https://push2his.eastmoney.com/api/qt/stock/kline/get";

const EM_CLIST_URL =
  "https://82.push2.eastmoney.com/api/qt/clist/get";

const UT_TOKEN = "7eea3edcaed734bea9cbfc24409ed989";
const UT_TOKEN_CLIST = "bd1d9ddb04089700cf9c27f6f7426281";

export interface EmKLineResponse {
  rc: number;
  data: {
    code: string;
    name: string;
    klines: string[];
  } | null;
}

export interface EmCListResponse {
  rc: number;
  data: {
    total: number;
    diff: Array<Record<string, number | string>>;
  } | null;
}

export const FS_FILTERS = {
  all: "m:0 t:6,m:0 t:80,m:1 t:2,m:1 t:23,m:0 t:81 s:2048",
  sh: "m:1 t:2,m:1 t:23",
  sz: "m:0 t:6,m:0 t:80",
  bj: "m:0 t:81 s:2048",
} as const;

const CLIST_FIELDS =
  "f1,f2,f3,f4,f5,f6,f7,f8,f9,f10,f12,f13,f14,f15,f16,f17,f18,f20,f21,f23,f24,f25,f22,f11,f62,f128,f136,f115,f152";

export async function fetchKLine(
  symbol: string,
  klt: string,
  fqt: string,
  beg: string,
  end: string
): Promise<Result<EmKLineResponse>> {
  const params = new URLSearchParams({
    fields1: "f1,f2,f3,f4,f5,f6",
    fields2: "f51,f52,f53,f54,f55,f56,f57,f58,f59,f60,f61,f116",
    ut: UT_TOKEN,
    klt,
    fqt,
    secid: toSecId(symbol),
    beg,
    end,
  });

  return httpGetJson<EmKLineResponse>(`${EM_KLINE_URL}?${params}`);
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

export async function fetchCListPaginated(
  fs: string
): Promise<Result<Array<Record<string, number | string>>>> {
  const baseParams: Record<string, string> = {
    pn: "1",
    pz: "100",
    po: "1",
    np: "1",
    ut: UT_TOKEN_CLIST,
    fltt: "2",
    invt: "2",
    fid: "f3",
    fs,
    fields: CLIST_FIELDS,
  };

  const firstParams = new URLSearchParams(baseParams);
  const firstResult = await httpGetJson<EmCListResponse>(
    `${EM_CLIST_URL}?${firstParams}`
  );

  if (!firstResult.ok) return firstResult as Result<any>;
  if (!firstResult.data.data || !firstResult.data.data.diff) {
    return ok([]);
  }

  const perPage = firstResult.data.data.diff.length;
  if (perPage === 0) return ok([]);

  const total = firstResult.data.data.total;
  const totalPages = Math.ceil(total / perPage);
  const allRows = [...firstResult.data.data.diff];

  for (let page = 2; page <= totalPages; page++) {
    await sleep(500 + Math.random() * 1000);
    const params = new URLSearchParams({ ...baseParams, pn: String(page) });
    const pageResult = await httpGetJson<EmCListResponse>(
      `${EM_CLIST_URL}?${params}`
    );

    if (!pageResult.ok) continue;
    if (pageResult.data.data?.diff) {
      allRows.push(...pageResult.data.data.diff);
    }
  }

  return ok(allRows);
}
