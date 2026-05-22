import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { eastmoneyStock } from "../../../../src/sources/eastmoney/stock.js";

import klineFixture from "../../../integration/fixtures/eastmoney-kline.json";
import clistFixture from "../../../integration/fixtures/eastmoney-clist-page1.json";

describe("Eastmoney Stock Adapter", () => {
  let mockFetch: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockFetch = vi.fn();
    vi.stubGlobal("fetch", mockFetch);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("getHistory", () => {
    it("returns parsed StockKLine array", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(klineFixture),
      });

      const result = await eastmoneyStock.getHistory!({
        symbol: "000001",
        period: "daily",
        adjust: "none",
      });

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data).toHaveLength(2);
        expect(result.data[0].date).toBe("2024-01-02");
        expect(result.data[0].open).toBe(9.49);
        expect(result.data[0].close).toBe(9.49);
        expect(result.data[0].high).toBe(9.55);
        expect(result.data[0].low).toBe(9.45);
        expect(result.data[0].volume).toBe(123456);
        expect(result.data[0].changePercent).toBe(0.11);
      }
    });

    it("returns empty array when data is null", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ rc: 0, data: null }),
      });

      const result = await eastmoneyStock.getHistory!({
        symbol: "000001",
      });

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data).toEqual([]);
      }
    });
  });

  describe("getQuote / getList", () => {
    it("returns parsed StockQuote array", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(clistFixture),
      });

      const result = await eastmoneyStock.getQuote!({});

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data).toHaveLength(2);

        const pingAn = result.data.find((q) => q.symbol === "000001")!;
        expect(pingAn.name).toBe("平安银行");
        expect(pingAn.price).toBe(10.85);
        expect(pingAn.changePercent).toBe(1.23);
        expect(pingAn.volume).toBe(12345678);
        expect(pingAn.open).toBe(10.75);
        expect(pingAn.previousClose).toBe(10.72);
        expect(pingAn.totalMarketCap).toBe(210000000000.0);

        const moutai = result.data.find((q) => q.symbol === "600519")!;
        expect(moutai.name).toBe("贵州茅台");
        expect(moutai.price).toBe(1888.0);
      }
    });
  });
});
