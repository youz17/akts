import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { eastmoneyBond } from "../../../../src/sources/eastmoney/bond.js";

describe("Eastmoney Bond Adapter", () => {
  let mockFetch: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockFetch = vi.fn();
    vi.stubGlobal("fetch", mockFetch);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("getConvertibleList", () => {
    it("returns parsed ConvertibleBond array", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            success: true,
            result: {
              pages: 1,
              count: 2,
              data: [
                {
                  SECURITY_CODE: "123121",
                  SECURITY_NAME_ABBR: "盛路转债",
                  CURRENT_BOND_PRICE: 108.5,
                  CHANGE_RATE: 1.23,
                  CONVERT_STOCK_CODE: "002446",
                  CONVERT_STOCK_NAME: "盛路通信",
                  TRANSFER_PRICE: 12.38,
                  TRANSFER_VALUE: 95.23,
                  TRANSFER_PREMIUM_RATIO: 13.94,
                },
                {
                  SECURITY_CODE: "113050",
                  SECURITY_NAME_ABBR: "南银转债",
                  CURRENT_BOND_PRICE: 115.2,
                  CHANGE_RATE: -0.5,
                  CONVERT_STOCK_CODE: "601009",
                  CONVERT_STOCK_NAME: "南京银行",
                  TRANSFER_PRICE: 10.52,
                  TRANSFER_VALUE: 102.66,
                  TRANSFER_PREMIUM_RATIO: 12.22,
                },
              ],
            },
          }),
      });

      const result = await eastmoneyBond.getConvertibleList!();

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data).toHaveLength(2);
        expect(result.data[0].code).toBe("123121");
        expect(result.data[0].name).toBe("盛路转债");
        expect(result.data[0].price).toBe(108.5);
        expect(result.data[0].stockSymbol).toBe("002446");
        expect(result.data[0].conversionPrice).toBe(12.38);
        expect(result.data[0].conversionValue).toBe(95.23);
        expect(result.data[0].premium).toBe(13.94);
      }
    });

    it("returns empty array when no data", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            success: true,
            result: null,
          }),
      });

      const result = await eastmoneyBond.getConvertibleList!();
      expect(result.ok).toBe(true);
      if (result.ok) expect(result.data).toEqual([]);
    });
  });

  describe("getYieldCurve", () => {
    it("returns parsed BondYieldCurve array", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            success: true,
            result: {
              pages: 1,
              count: 1,
              data: [
                {
                  TRADE_DATE: "2024-01-02 00:00:00",
                  "YEAR_0.25": 1.85,
                  "YEAR_0.5": 2.05,
                  YEAR_1: 2.15,
                  YEAR_2: 2.25,
                  YEAR_3: 2.35,
                  YEAR_5: 2.55,
                  YEAR_7: 2.75,
                  YEAR_10: 2.85,
                  YEAR_20: 3.05,
                  YEAR_30: 3.15,
                },
              ],
            },
          }),
      });

      const result = await eastmoneyBond.getYieldCurve!({ date: "2024-01-02" });

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data.length).toBeGreaterThan(0);
        const y10 = result.data.find((c) => c.term === "10Y");
        expect(y10).toBeDefined();
        expect(y10!.yield).toBe(2.85);
        expect(y10!.date).toBe("2024-01-02");
      }
    });
  });
});
