import type { AktsError, AktsErrorCode, Result } from "../types/common.js";

export function ok<T>(data: T): Result<T> {
  return { ok: true, data };
}

export function err<T = never>(
  code: AktsErrorCode,
  message: string,
  opts?: { source?: string; cause?: unknown }
): Result<T> {
  const error: AktsError = { code, message, ...opts };
  return { ok: false, error };
}

export function isOk<T>(result: Result<T>): result is { ok: true; data: T } {
  return result.ok;
}

export function isErr<T>(
  result: Result<T>
): result is { ok: false; error: AktsError } {
  return !result.ok;
}

export function unwrap<T>(result: Result<T>): T {
  if (result.ok) return result.data;
  throw new Error(result.error.message, { cause: result.error });
}
