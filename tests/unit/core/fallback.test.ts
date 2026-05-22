import { describe, it, expect } from "vitest";
import { executeWithFallback } from "../../../src/core/fallback.js";
import { ok, err } from "../../../src/core/result.js";
import type { Result, Source } from "../../../src/types/common.js";

interface MockAdapter {
  source: Source;
  getData?(): Promise<Result<string>>;
}

describe("executeWithFallback", () => {
  it("calls the first adapter and returns its result", async () => {
    const adapters = [
      {
        adapter: {
          source: "eastmoney" as Source,
          getData: () => Promise.resolve(ok("from-eastmoney")),
        },
        priority: 1,
      },
    ];

    const result = await executeWithFallback<string, MockAdapter>(
      adapters,
      "getData",
      []
    );

    expect(result).toEqual({ ok: true, data: "from-eastmoney" });
  });

  it("falls back to the next adapter on failure", async () => {
    const adapters = [
      {
        adapter: {
          source: "eastmoney" as Source,
          getData: () =>
            Promise.resolve(err<string>("NETWORK_ERROR", "timeout")),
        },
        priority: 1,
      },
      {
        adapter: {
          source: "sina" as Source,
          getData: () => Promise.resolve(ok("from-sina")),
        },
        priority: 2,
      },
    ];

    const result = await executeWithFallback<string, MockAdapter>(
      adapters,
      "getData",
      []
    );

    expect(result).toEqual({ ok: true, data: "from-sina" });
  });

  it("skips adapters that do not implement the method", async () => {
    const adapters = [
      {
        adapter: { source: "eastmoney" as Source } as MockAdapter,
        priority: 1,
      },
      {
        adapter: {
          source: "sina" as Source,
          getData: () => Promise.resolve(ok("from-sina")),
        },
        priority: 2,
      },
    ];

    const result = await executeWithFallback<string, MockAdapter>(
      adapters,
      "getData",
      []
    );

    expect(result).toEqual({ ok: true, data: "from-sina" });
  });

  it("uses the preferred source when specified", async () => {
    const adapters = [
      {
        adapter: {
          source: "eastmoney" as Source,
          getData: () => Promise.resolve(ok("from-eastmoney")),
        },
        priority: 1,
      },
      {
        adapter: {
          source: "sina" as Source,
          getData: () => Promise.resolve(ok("from-sina")),
        },
        priority: 2,
      },
    ];

    const result = await executeWithFallback<string, MockAdapter>(
      adapters,
      "getData",
      [],
      "sina"
    );

    expect(result).toEqual({ ok: true, data: "from-sina" });
  });

  it("returns err when all adapters fail", async () => {
    const adapters = [
      {
        adapter: {
          source: "eastmoney" as Source,
          getData: () =>
            Promise.resolve(err<string>("NETWORK_ERROR", "timeout")),
        },
        priority: 1,
      },
      {
        adapter: {
          source: "sina" as Source,
          getData: () =>
            Promise.resolve(err<string>("PARSE_ERROR", "bad json")),
        },
        priority: 2,
      },
    ];

    const result = await executeWithFallback<string, MockAdapter>(
      adapters,
      "getData",
      []
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("SOURCE_UNAVAILABLE");
    }
  });

  it("returns err when preferred source does not exist", async () => {
    const adapters = [
      {
        adapter: {
          source: "eastmoney" as Source,
          getData: () => Promise.resolve(ok("from-eastmoney")),
        },
        priority: 1,
      },
    ];

    const result = await executeWithFallback<string, MockAdapter>(
      adapters,
      "getData",
      [],
      "jin10"
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("SOURCE_UNAVAILABLE");
    }
  });

  it("passes arguments to adapter methods", async () => {
    const adapters = [
      {
        adapter: {
          source: "eastmoney" as Source,
          getData: (x: number) => Promise.resolve(ok(`value-${x}`)),
        },
        priority: 1,
      },
    ];

    const result = await executeWithFallback<string, any>(
      adapters,
      "getData",
      [42]
    );

    expect(result).toEqual({ ok: true, data: "value-42" });
  });
});
