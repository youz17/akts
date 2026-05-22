export function toNumber(value: string | number | null | undefined): number {
  if (value == null || value === "" || value === "-") return 0;
  if (typeof value === "number") return isNaN(value) ? 0 : value;
  const n = Number(value);
  return isNaN(n) ? 0 : n;
}

export function parsePercent(value: string): number {
  const cleaned = value.replace(/%$/, "");
  return toNumber(cleaned);
}
