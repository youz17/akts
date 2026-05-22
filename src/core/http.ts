import type { Result } from "../types/common.js";
import { ok, err } from "./result.js";
import { getConfig } from "./config.js";

export interface HttpOptions {
  timeout?: number;
  retries?: number;
  retryDelay?: number;
  headers?: Record<string, string>;
  proxy?: string;
}

function mergeWithConfig(opts?: HttpOptions): Required<HttpOptions> {
  const cfg = getConfig();
  return {
    timeout: opts?.timeout ?? cfg.timeout,
    retries: opts?.retries ?? cfg.retries,
    retryDelay: opts?.retryDelay ?? 1000,
    headers: opts?.headers ?? {},
    proxy: opts?.proxy ?? cfg.proxy ?? "",
  };
}

export async function httpGet(
  url: string,
  opts?: HttpOptions
): Promise<Result<string>> {
  const merged = mergeWithConfig(opts);
  let lastError: unknown;

  for (let attempt = 0; attempt <= merged.retries; attempt++) {
    if (attempt > 0) {
      const delay =
        merged.retryDelay * Math.pow(2, attempt - 1) +
        Math.random() * 500;
      await new Promise((r) => setTimeout(r, delay));
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), merged.timeout);

      const response = await fetch(url, {
        headers: merged.headers,
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (!response.ok) {
        lastError = new Error(`HTTP ${response.status} ${response.statusText}`);
        continue;
      }

      const text = await response.text();
      return ok(text);
    } catch (e) {
      lastError = e;
    }
  }

  return err("NETWORK_ERROR", String(lastError), { cause: lastError });
}

export async function httpGetJson<T>(
  url: string,
  opts?: HttpOptions
): Promise<Result<T>> {
  const merged = mergeWithConfig(opts);
  let lastError: unknown;

  for (let attempt = 0; attempt <= merged.retries; attempt++) {
    if (attempt > 0) {
      const delay =
        merged.retryDelay * Math.pow(2, attempt - 1) +
        Math.random() * 500;
      await new Promise((r) => setTimeout(r, delay));
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), merged.timeout);

      const response = await fetch(url, {
        headers: merged.headers,
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (!response.ok) {
        lastError = new Error(`HTTP ${response.status} ${response.statusText}`);
        continue;
      }

      const data = (await response.json()) as T;
      return ok(data);
    } catch (e) {
      lastError = e;
    }
  }

  return err("NETWORK_ERROR", String(lastError), { cause: lastError });
}

export async function httpPost<T>(
  url: string,
  body: unknown,
  opts?: HttpOptions
): Promise<Result<T>> {
  const merged = mergeWithConfig(opts);
  let lastError: unknown;

  for (let attempt = 0; attempt <= merged.retries; attempt++) {
    if (attempt > 0) {
      const delay =
        merged.retryDelay * Math.pow(2, attempt - 1) +
        Math.random() * 500;
      await new Promise((r) => setTimeout(r, delay));
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), merged.timeout);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...merged.headers,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (!response.ok) {
        lastError = new Error(`HTTP ${response.status} ${response.statusText}`);
        continue;
      }

      const data = (await response.json()) as T;
      return ok(data);
    } catch (e) {
      lastError = e;
    }
  }

  return err("NETWORK_ERROR", String(lastError), { cause: lastError });
}
