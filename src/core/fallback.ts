import type { Result, Source } from "../types/common.js";
import { err } from "./result.js";

interface AdapterEntry<A> {
  adapter: A;
  priority: number;
}

export async function executeWithFallback<T, A extends { source: Source }>(
  adapters: AdapterEntry<A>[],
  method: string,
  args: unknown[],
  preferredSource?: Source
): Promise<Result<T>> {
  const sorted = [...adapters].sort((a, b) => a.priority - b.priority);
  const errors: Array<{ source: string; message: string }> = [];

  if (preferredSource && preferredSource !== "auto") {
    const entry = sorted.find((e) => e.adapter.source === preferredSource);
    if (!entry) {
      return err(
        "SOURCE_UNAVAILABLE",
        `Source "${preferredSource}" is not registered`
      );
    }

    const fn = (entry.adapter as any)[method];
    if (typeof fn !== "function") {
      return err(
        "SOURCE_UNAVAILABLE",
        `Source "${preferredSource}" does not support "${method}"`
      );
    }

    return fn.call(entry.adapter, ...args);
  }

  for (const { adapter } of sorted) {
    const fn = (adapter as any)[method];
    if (typeof fn !== "function") continue;

    const result: Result<T> = await fn.call(adapter, ...args);
    if (result.ok) return result;

    errors.push({
      source: adapter.source,
      message: result.error.message,
    });
  }

  const detail = errors
    .map((e) => `[${e.source}] ${e.message}`)
    .join("; ");

  return err(
    "SOURCE_UNAVAILABLE",
    errors.length > 0
      ? `All sources failed: ${detail}`
      : `No adapter supports "${method}"`
  );
}
