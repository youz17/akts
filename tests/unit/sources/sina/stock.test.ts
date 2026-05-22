import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { sinaStock } from "../../../../src/sources/sina/stock.js";

describe("Sina Stock Adapter", () => {
  let mockFetch: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockFetch = vi.fn();
    vi.stubGlobal("fetch", mockFetch);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("getQuote", () => {
    it("returns parsed StockQuote array from Sina response", async () => {
      const sinaResponse = [
        'var hq_str_sz000001="平安银行,10.75,10.72,10.85,10.90,10.70,10.84,10.85,12345678,134000000.00,extra";',
        'var hq_str_sh600519="贵州茅台,1880.00,1877.67,1888.00,1895.00,1875.00,1887.50,1888.00,3456789,6500000000.00,extra";',
      ].join("\n");

      mockFetch.mockResolvedValueOnce({
        ok: true,
        text: () => Promise.resolve(sinaResponse),
      });

      const result = await sinaStock.getQuote!({
        symbols: ["000001", "600519"],
      });

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data).toHaveLength(2);

        const pingAn = result.data.find((q) => q.symbol === "000001")!;
        expect(pingAn.name).toBe("平安银行");
        expect(pingAn.price).toBe(10.85);
        expect(pingAn.previousClose).toBe(10.72);
        expect(pingAn.open).toBe(10.75);

        const moutai = result.data.find((q) => q.symbol === "600519")!;
        expect(moutai.name).toBe("贵州茅台");
        expect(moutai.price).toBe(1888.00);
      }
    });

    it("returns error when no symbols provided", async () => {
      const result = await sinaStock.getQuote!({ symbols: [] });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.code).toBe("INVALID_PARAM");
      }
    });
  });
});
