import { describe, it, expect } from "vitest";
import { normalizeDate, formatDate, today } from "../../../src/utils/date.js";

describe("date utils", () => {
  describe("normalizeDate", () => {
    it("converts YYYYMMDD to YYYY-MM-DD", () => {
      expect(normalizeDate("20240101")).toBe("2024-01-01");
    });

    it("passes through YYYY-MM-DD unchanged", () => {
      expect(normalizeDate("2024-01-01")).toBe("2024-01-01");
    });
  });

  describe("formatDate", () => {
    it("converts YYYY-MM-DD to YYYYMMDD", () => {
      expect(formatDate("2024-01-01")).toBe("20240101");
    });

    it("passes through YYYYMMDD unchanged", () => {
      expect(formatDate("20240101")).toBe("20240101");
    });
  });

  describe("today", () => {
    it("returns today in YYYYMMDD format", () => {
      const t = today();
      expect(t).toMatch(/^\d{8}$/);
    });
  });
});
