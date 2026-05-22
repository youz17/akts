import { describe, it, expect } from "vitest";
import { stock, configure, VERSION } from "../../src/index.js";

describe("akts public API", () => {
  it("exports VERSION", () => {
    expect(VERSION).toBe("0.1.0");
  });

  it("exports stock namespace with getHistory, getQuote, getList", () => {
    expect(typeof stock.getHistory).toBe("function");
    expect(typeof stock.getQuote).toBe("function");
    expect(typeof stock.getList).toBe("function");
  });

  it("exports configure function", () => {
    expect(typeof configure).toBe("function");
  });
});
