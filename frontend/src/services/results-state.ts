import { E2_CONNECTIONS, E2_MODES, E2_PHASES, isCompleteE2Aggregate, type E2Aggregate } from "../data/e2-results.ts";

const number = new Intl.NumberFormat("vi-VN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatResultNumber(value: number): string {
  return number.format(value);
}

export function hasCompleteResults(rows: readonly E2Aggregate[]): boolean {
  const expectedCount = E2_PHASES.length * E2_MODES.length * E2_CONNECTIONS.length;
  if (rows.length !== expectedCount) return false;

  const keys = new Set<string>();
  for (const row of rows) {
    if (!row || !E2_PHASES.includes(row.phase) || !E2_MODES.includes(row.mode) ||
      !E2_CONNECTIONS.includes(row.connections) || !isCompleteE2Aggregate(row) ||
      row.rps < 0 || row.p50Ms < 0 || row.p95Ms < 0) return false;

    const key = `${row.phase}/${row.mode}/${row.connections}`;
    if (keys.has(key)) return false;
    keys.add(key);
  }
  return true;
}

export function soldOutComparison(rows: readonly E2Aggregate[]): string {
  const comparison = rows.filter((row) => row.phase === "sold_out" && row.connections === 300);
  const v1 = comparison.find((row) => row.mode === "v1");
  const v2 = comparison.find((row) => row.mode === "v2");
  if (!v1 || !v2) return "";
  const summary = ({ rps, p50Ms, p95Ms }: E2Aggregate) =>
    `${formatResultNumber(rps)} req/s, p50 ${formatResultNumber(p50Ms)} ms và p95 ${formatResultNumber(p95Ms)} ms`;
  return `Ở giai đoạn hết hàng với 300 kết nối, V2 đạt ${summary(v2)}, còn V1 đạt ${summary(v1)}.`;
}
