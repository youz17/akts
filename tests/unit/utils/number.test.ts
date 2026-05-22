import { describe, it, expect } from "vitest";
import { toNumber, parsePercent } from "../../../src/utils/number.js";

describe("number utils", () => {
  describe("toNumber", () => {
    it("converts string to number", () => {
      expect(toNumber("123.45")).toBe(123.45);
    });

    it("returns 0 for '-' (empty value from API)", () => {
      expect(toNumber("-")).toBe(0);
    });

    it("returns 0 for empty string", () => {
      expect(toNumber("")).toBe(0);
    });

    it("passes through numbers", () => {
      expect(toNumber(42)).toBe(42);
    });

    it("returns 0 for NaN values", () => {
      expect(toNumber("abc")).toBe(0);
    });
  });

  describe("parsePercent", () => {
    it("parses a percentage string like '5.23%'", () => {
      expect(parsePercent("5.23%")).toBeCloseTo(5.23);
    });

    it("handles plain numbers", () => {
      expect(parsePercent("5.23")).toBeCloseTo(5.23);
    });
  });
});
