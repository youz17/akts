import type { Result } from "../../types/common.js";
import { httpGet } from "../../core/http.js";
import { ok, err } from "../../core/result.js";

const SINA_HQ_URL = "https://hq.sinajs.cn/list=";

const SINA_HEADERS = {
  Referer: "https://finance.sina.com.cn",
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
};

export function toSinaSymbol(symbol: string): string {
  if (symbol.startsWith("6")) return `sh${symbol}`;
  if (symbol.startsWith("8") || symbol.startsWith("4")) return `bj${symbol}`;
  return `sz${symbol}`;
}

export interface SinaQuoteRaw {
  symbol: string;
  name: string;
  open: number;
  previousClose: number;
  price: number;
  high: number;
  low: number;
  bid: number;
  ask: number;
  volume: number;
  amount: number;
}

export function parseSinaQuoteLine(line: string): SinaQuoteRaw | null {
  // Format: var hq_str_sh600519="贵州茅台,1850.00,1845.00,1855.00,1860.00,1848.00,...";
  const match = line.match(/hq_str_(\w+)="(.+)"/);
  if (!match) return null;

  const sinaSymbol = match[1];
  const fields = match[2].split(",");
  if (fields.length < 10) return null;

  // Extract 6-digit code from sina symbol (sh600519 → 600519)
  const code = sinaSymbol.replace(/^(sh|sz|bj)/, "");

  return {
    symbol: code,
    name: fields[0],
    open: Number(fields[1]) || 0,
    previousClose: Number(fields[2]) || 0,
    price: Number(fields[3]) || 0,
    high: Number(fields[4]) || 0,
    low: Number(fields[5]) || 0,
    bid: Number(fields[6]) || 0,
    ask: Number(fields[7]) || 0,
    volume: Number(fields[8]) || 0,
    amount: Number(fields[9]) || 0,
  };
}

export async function fetchSinaQuotes(
  symbols: string[]
): Promise<Result<SinaQuoteRaw[]>> {
  if (symbols.length === 0) {
    return ok([]);
  }

  const sinaSymbols = symbols.map(toSinaSymbol).join(",");
  const result = await httpGet(`${SINA_HQ_URL}${sinaSymbols}`, {
    headers: SINA_HEADERS,
  });

  if (!result.ok) return result as Result<any>;

  const lines = result.data
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const quotes: SinaQuoteRaw[] = [];
  for (const line of lines) {
    const parsed = parseSinaQuoteLine(line);
    if (parsed) quotes.push(parsed);
  }

  return ok(quotes);
}
