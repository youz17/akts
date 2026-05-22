import { describe, it, expect } from "vitest";
import { toSinaSymbol, parseSinaQuoteLine } from "../../../../src/sources/sina/client.js";

describe("Sina client utils", () => {
  describe("toSinaSymbol", () => {
    it("maps Shanghai (6-prefix) to sh", () => {
      expect(toSinaSymbol("600519")).toBe("sh600519");
    });

    it("maps Shenzhen (0-prefix) to sz", () => {
      expect(toSinaSymbol("000001")).toBe("sz000001");
    });

    it("maps ChiNext (3-prefix) to sz", () => {
      expect(toSinaSymbol("300750")).toBe("sz300750");
    });

    it("maps Beijing (8-prefix) to bj", () => {
      expect(toSinaSymbol("833454")).toBe("bj833454");
    });
  });

  describe("parseSinaQuoteLine", () => {
    it("parses a valid Sina quote line", () => {
      const line = 'var hq_str_sh600519="贵州茅台,1850.00,1845.00,1855.00,1860.00,1848.00,1854.99,1855.00,1234567,2287654321.00,extra,fields";';
      const result = parseSinaQuoteLine(line);

      expect(result).not.toBeNull();
      expect(result!.symbol).toBe("600519");
      expect(result!.name).toBe("贵州茅台");
      expect(result!.open).toBe(1850.00);
      expect(result!.previousClose).toBe(1845.00);
      expect(result!.price).toBe(1855.00);
      expect(result!.high).toBe(1860.00);
      expect(result!.low).toBe(1848.00);
      expect(result!.volume).toBe(1234567);
      expect(result!.amount).toBe(2287654321.00);
    });

    it("returns null for invalid line", () => {
      expect(parseSinaQuoteLine("invalid line")).toBeNull();
    });

    it("returns null for empty quote", () => {
      expect(parseSinaQuoteLine('var hq_str_sh600519="";')).toBeNull();
    });
  });
});
