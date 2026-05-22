import { describe, it, expect } from "vitest";
import { ok, err, isOk, isErr, unwrap } from "../../../src/core/result.js";

describe("Result utilities", () => {
  describe("ok()", () => {
    it("wraps a value in a success Result", () => {
      const result = ok(42);
      expect(result).toEqual({ ok: true, data: 42 });
    });

    it("works with arrays", () => {
      const result = ok([1, 2, 3]);
      expect(result).toEqual({ ok: true, data: [1, 2, 3] });
    });
  });

  describe("err()", () => {
    it("creates a failure Result with error code and message", () => {
      const result = err("NETWORK_ERROR", "Connection refused");
      expect(result).toEqual({
        ok: false,
        error: { code: "NETWORK_ERROR", message: "Connection refused" },
      });
    });

    it("includes optional source and cause", () => {
      const cause = new Error("timeout");
      const result = err("NETWORK_ERROR", "timeout", {
        source: "eastmoney",
        cause,
      });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.source).toBe("eastmoney");
        expect(result.error.cause).toBe(cause);
      }
    });
  });

  describe("isOk() / isErr()", () => {
    it("correctly identifies success", () => {
      expect(isOk(ok(1))).toBe(true);
      expect(isErr(ok(1))).toBe(false);
    });

    it("correctly identifies failure", () => {
      expect(isOk(err("PARSE_ERROR", "bad json"))).toBe(false);
      expect(isErr(err("PARSE_ERROR", "bad json"))).toBe(true);
    });
  });

  describe("unwrap()", () => {
    it("returns data from a success Result", () => {
      expect(unwrap(ok("hello"))).toBe("hello");
    });

    it("throws on a failure Result", () => {
      expect(() => unwrap(err("PARSE_ERROR", "fail"))).toThrow("fail");
    });
  });
});
