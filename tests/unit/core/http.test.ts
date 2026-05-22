import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { httpGetJson } from "../../../src/core/http.js";

describe("httpGetJson", () => {
  let mockFetch: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockFetch = vi.fn();
    vi.stubGlobal("fetch", mockFetch);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns ok result on success", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ value: 42 }),
    });

    const result = await httpGetJson<{ value: number }>(
      "https://example.com/api"
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toEqual({ value: 42 });
    }
  });

  it("returns err result on HTTP error", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
    });

    const result = await httpGetJson("https://example.com/api", {
      retries: 0,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("NETWORK_ERROR");
    }
  });

  it("retries on failure then succeeds", async () => {
    mockFetch
      .mockRejectedValueOnce(new Error("ECONNREFUSED"))
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ retried: true }),
      });

    const result = await httpGetJson<{ retried: boolean }>(
      "https://example.com/api",
      { retries: 1, retryDelay: 10 }
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toEqual({ retried: true });
    }
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("returns err after all retries exhausted", async () => {
    mockFetch.mockRejectedValue(new Error("ECONNREFUSED"));

    const result = await httpGetJson("https://example.com/api", {
      retries: 2,
      retryDelay: 10,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("NETWORK_ERROR");
    }
    expect(mockFetch).toHaveBeenCalledTimes(3);
  });
});
