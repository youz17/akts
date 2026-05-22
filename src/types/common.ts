export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: AktsError };

export interface AktsError {
  code: AktsErrorCode;
  message: string;
  source?: string;
  cause?: unknown;
}

export type AktsErrorCode =
  | "NETWORK_ERROR"
  | "PARSE_ERROR"
  | "RATE_LIMIT"
  | "SOURCE_UNAVAILABLE"
  | "INVALID_PARAM";

export type Source =
  | "eastmoney"
  | "sina"
  | "exchange"
  | "cninfo"
  | "jin10"
  | "auto";

export interface AktsConfig {
  proxy?: string;
  timeout?: number;
  retries?: number;
  defaultSource?: Source;
  rateLimitDelay?: number;
}

export interface DateRangeOptions {
  startDate?: string;
  endDate?: string;
}

export type AdjustType = "none" | "qfq" | "hfq";
