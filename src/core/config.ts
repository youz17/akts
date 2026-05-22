import type { AktsConfig } from "../types/common.js";

interface InternalConfig {
  proxy?: string;
  timeout: number;
  retries: number;
  defaultSource: "eastmoney" | "sina" | "exchange" | "cninfo" | "jin10" | "auto";
  rateLimitDelay: number;
}

const DEFAULTS: InternalConfig = {
  timeout: 30000,
  retries: 3,
  defaultSource: "auto",
  rateLimitDelay: 0,
};

let current: AktsConfig = {};

export function configure(patch: Partial<AktsConfig>): void {
  current = { ...current, ...patch };
}

export function getConfig(): Readonly<InternalConfig> {
  return Object.freeze({ ...DEFAULTS, ...current });
}

export function resetConfig(): void {
  current = {};
}
