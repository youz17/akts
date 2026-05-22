import { describe, it, expect, beforeEach } from "vitest";
import { configure, getConfig, resetConfig } from "../../../src/core/config.js";

describe("Config", () => {
  beforeEach(() => {
    resetConfig();
  });

  it("returns default config", () => {
    const cfg = getConfig();
    expect(cfg.timeout).toBe(30000);
    expect(cfg.retries).toBe(3);
    expect(cfg.defaultSource).toBe("auto");
    expect(cfg.proxy).toBeUndefined();
    expect(cfg.rateLimitDelay).toBe(0);
  });

  it("merges partial config", () => {
    configure({ proxy: "http://127.0.0.1:7890", timeout: 15000 });
    const cfg = getConfig();
    expect(cfg.proxy).toBe("http://127.0.0.1:7890");
    expect(cfg.timeout).toBe(15000);
    expect(cfg.retries).toBe(3);
  });

  it("returns a frozen object", () => {
    const cfg = getConfig();
    expect(() => {
      (cfg as any).timeout = 999;
    }).toThrow();
  });
});
