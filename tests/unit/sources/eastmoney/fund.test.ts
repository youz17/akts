import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { eastmoneyFund } from "../../../../src/sources/eastmoney/fund.js";

describe("Eastmoney Fund Adapter", () => {
  let mockFetch: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockFetch = vi.fn();
    vi.stubGlobal("fetch", mockFetch);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("getNav", () => {
    it("returns parsed FundNav array", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            TotalCount: 2,
            Data: {
              LSJZList: [
                { FSRQ: "2024-01-02", DWJZ: "1.2340", LJJZ: "3.4560", JZZZL: "0.32" },
                { FSRQ: "2024-01-03", DWJZ: "1.2380", LJJZ: "3.4600", JZZZL: "0.32" },
              ],
            },
          }),
      });

      const result = await eastmoneyFund.getNav!({ code: "000001" });

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data).toHaveLength(2);
        expect(result.data[0].date).toBe("2024-01-02");
        expect(result.data[0].nav).toBe(1.234);
        expect(result.data[0].accumulatedNav).toBe(3.456);
        expect(result.data[0].dailyReturn).toBe(0.32);
      }
    });

    it("returns empty array when no data", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            TotalCount: 0,
            Data: { LSJZList: [] },
          }),
      });

      const result = await eastmoneyFund.getNav!({ code: "000001" });
      expect(result.ok).toBe(true);
      if (result.ok) expect(result.data).toEqual([]);
    });
  });

  describe("getList", () => {
    it("parses fund list JS response", async () => {
      const jsResponse =
        'var r = [["000001","HXCZ","华夏成长","混合型-偏股","HUAXIACHENGZHANG"],["110022","YJJX","易方达消费","股票型","YIFANGDAXIAOFEI"]]';

      mockFetch.mockResolvedValueOnce({
        ok: true,
        text: () => Promise.resolve(jsResponse),
      });

      const result = await eastmoneyFund.getList!({});

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data).toHaveLength(2);
        expect(result.data[0].code).toBe("000001");
        expect(result.data[0].name).toBe("华夏成长");
        expect(result.data[0].type).toBe("hybrid");
        expect(result.data[1].type).toBe("stock");
      }
    });

    it("filters by type", async () => {
      const jsResponse =
        'var r = [["000001","HXCZ","华夏成长","混合型-偏股","HUAXIACHENGZHANG"],["110022","YJJX","易方达消费","股票型","YIFANGDAXIAOFEI"]]';

      mockFetch.mockResolvedValueOnce({
        ok: true,
        text: () => Promise.resolve(jsResponse),
      });

      const result = await eastmoneyFund.getList!({ type: "stock" });

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data).toHaveLength(1);
        expect(result.data[0].code).toBe("110022");
      }
    });
  });
});
