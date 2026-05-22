import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fund } from "../../src/domains/fund/index.js";

describe("fund domain (integration)", () => {
  let mockFetch: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockFetch = vi.fn();
    vi.stubGlobal("fetch", mockFetch);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fund.getNav returns nav data", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          TotalCount: 1,
          Data: {
            LSJZList: [
              { FSRQ: "2024-01-02", DWJZ: "1.234", LJJZ: "3.456", JZZZL: "0.5" },
            ],
          },
        }),
    });

    const result = await fund.getNav({ code: "000001" });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toHaveLength(1);
      expect(result.data[0].nav).toBe(1.234);
    }
  });

  it("fund.getList returns fund list", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      text: () =>
        Promise.resolve(
          'var r = [["000001","HXCZ","华夏成长","混合型","HUAXIACHENGZHANG"]]'
        ),
    });

    const result = await fund.getList({});
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toHaveLength(1);
      expect(result.data[0].code).toBe("000001");
    }
  });
});
