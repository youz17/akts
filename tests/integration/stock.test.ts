import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { stock } from "../../src/domains/stock/index.js";
import { configure, resetConfig } from "../../src/core/config.js";

import klineFixture from "./fixtures/eastmoney-kline.json";
import clistFixture from "./fixtures/eastmoney-clist-page1.json";

describe("stock domain (integration)", () => {
  let mockFetch: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    resetConfig();
    mockFetch = vi.fn();
    vi.stubGlobal("fetch", mockFetch);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("stock.getHistory returns kline data via eastmoney", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(klineFixture),
    });

    const result = await stock.getHistory({
      symbol: "000001",
      period: "daily",
      adjust: "qfq",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toHaveLength(2);
      expect(result.data[0].date).toBe("2024-01-02");
    }
  });

  it("stock.getQuote returns quotes via eastmoney", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(clistFixture),
    });

    const result = await stock.getQuote({
      symbols: ["000001"],
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toHaveLength(1);
      expect(result.data[0].symbol).toBe("000001");
      expect(result.data[0].name).toBe("平安银行");
    }
  });

  it("stock.getList returns all stocks", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(clistFixture),
    });

    const result = await stock.getList({ market: "all" });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.length).toBeGreaterThan(0);
    }
  });

  it("stock.getHistory with source='eastmoney' forces that adapter", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(klineFixture),
    });

    const result = await stock.getHistory({
      symbol: "000001",
      source: "eastmoney",
    });

    expect(result.ok).toBe(true);
  });

  it("stock.getHistory with unknown source returns error", async () => {
    const result = await stock.getHistory({
      symbol: "000001",
      source: "jin10",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("SOURCE_UNAVAILABLE");
    }
  });

  it("stock.getQuote falls back to sina when eastmoney fails", async () => {
    configure({ retries: 0 });

    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      statusText: "Server Error",
    });

    const sinaResponse =
      'var hq_str_sz000001="平安银行,10.75,10.72,10.85,10.90,10.70,10.84,10.85,12345678,134000000.00,extra";';
    mockFetch.mockResolvedValueOnce({
      ok: true,
      text: () => Promise.resolve(sinaResponse),
    });

    const result = await stock.getQuote({
      symbols: ["000001"],
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toHaveLength(1);
      expect(result.data[0].name).toBe("平安银行");
    }
  });

  it("stock.getQuote with source='sina' uses sina directly", async () => {
    const sinaResponse =
      'var hq_str_sz000001="平安银行,10.75,10.72,10.85,10.90,10.70,10.84,10.85,12345678,134000000.00,extra";';
    mockFetch.mockResolvedValueOnce({
      ok: true,
      text: () => Promise.resolve(sinaResponse),
    });

    const result = await stock.getQuote({
      symbols: ["000001"],
      source: "sina",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toHaveLength(1);
      expect(result.data[0].symbol).toBe("000001");
    }
  });
});
