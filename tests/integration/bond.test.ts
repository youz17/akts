import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { bond } from "../../src/domains/bond/index.js";

describe("bond domain (integration)", () => {
  let mockFetch: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockFetch = vi.fn();
    vi.stubGlobal("fetch", mockFetch);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("bond.getConvertibleList returns data", async () => {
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
            ],
          },
        }),
    });

    const result = await bond.getConvertibleList();
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toHaveLength(1);
      expect(result.data[0].code).toBe("123121");
    }
  });

  it("bond.getYieldCurve returns curve data", async () => {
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
                TRADE_DATE: "2024-01-02",
                YEAR_1: 2.15,
                YEAR_5: 2.55,
                YEAR_10: 2.85,
              },
            ],
          },
        }),
    });

    const result = await bond.getYieldCurve({ date: "2024-01-02" });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.length).toBeGreaterThan(0);
    }
  });
});
