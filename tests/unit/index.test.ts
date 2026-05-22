import { describe, it, expect } from "vitest";
import { stock, fund, bond, configure, VERSION } from "../../src/index.js";

describe("akts public API", () => {
  it("exports VERSION", () => {
    expect(VERSION).toBe("0.1.0");
  });

  it("exports stock namespace with getHistory, getQuote, getList", () => {
    expect(typeof stock.getHistory).toBe("function");
    expect(typeof stock.getQuote).toBe("function");
    expect(typeof stock.getList).toBe("function");
  });

  it("exports fund namespace with getNav, getList, getInfo, getHoldings", () => {
    expect(typeof fund.getNav).toBe("function");
    expect(typeof fund.getList).toBe("function");
    expect(typeof fund.getInfo).toBe("function");
    expect(typeof fund.getHoldings).toBe("function");
  });

  it("exports bond namespace with getConvertibleList, getYieldCurve, getTreasuryRate", () => {
    expect(typeof bond.getConvertibleList).toBe("function");
    expect(typeof bond.getYieldCurve).toBe("function");
    expect(typeof bond.getTreasuryRate).toBe("function");
  });

  it("exports configure function", () => {
    expect(typeof configure).toBe("function");
  });
});
