import { describe, it, expect } from "vitest";
import {
  toSecId,
  PERIOD_MAP,
  ADJUST_MAP,
  parseKLines,
} from "../../../../src/sources/eastmoney/client.js";

describe("Eastmoney client utils", () => {
  describe("toSecId", () => {
    it("maps Shanghai stocks (6-prefix) to market 1", () => {
      expect(toSecId("600519")).toBe("1.600519");
    });

    it("maps Shenzhen stocks (0-prefix) to market 0", () => {
      expect(toSecId("000001")).toBe("0.000001");
    });

    it("maps ChiNext stocks (3-prefix) to market 0", () => {
      expect(toSecId("300750")).toBe("0.300750");
    });

    it("maps Beijing stocks (8-prefix) to market 0", () => {
      expect(toSecId("833454")).toBe("0.833454");
    });
  });

  describe("PERIOD_MAP", () => {
    it("maps daily to 101", () => {
      expect(PERIOD_MAP.daily).toBe("101");
    });

    it("maps weekly to 102", () => {
      expect(PERIOD_MAP.weekly).toBe("102");
    });

    it("maps monthly to 103", () => {
      expect(PERIOD_MAP.monthly).toBe("103");
    });
  });

  describe("ADJUST_MAP", () => {
    it("maps none to 0", () => {
      expect(ADJUST_MAP.none).toBe("0");
    });

    it("maps qfq to 1", () => {
      expect(ADJUST_MAP.qfq).toBe("1");
    });

    it("maps hfq to 2", () => {
      expect(ADJUST_MAP.hfq).toBe("2");
    });
  });

  describe("parseKLines", () => {
    it("parses a kline CSV string into StockKLine", () => {
      const raw =
        "2025-03-04,1680.00,1695.00,1702.00,1675.00,1234567,2100000000.00,1.60,0.89,15.00,0.35";

      const result = parseKLines([raw]);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        date: "2025-03-04",
        open: 1680.0,
        close: 1695.0,
        high: 1702.0,
        low: 1675.0,
        volume: 1234567,
        amount: 2100000000.0,
        amplitude: 1.6,
        changePercent: 0.89,
        changeAmount: 15.0,
        turnover: 0.35,
      });
    });

    it("handles empty array", () => {
      expect(parseKLines([])).toEqual([]);
    });
  });
});
