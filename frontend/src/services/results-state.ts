import { E2_CONNECTIONS, E2_MODES, E2_PHASES, isCompleteE2Aggregate, type E2Aggregate, type E2Phase } from "../data/e2-results.ts";

const number = new Intl.NumberFormat("vi-VN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export type E2Metric = "rps" | "p50Ms" | "p95Ms";

export function selectPhaseRows(rows: readonly E2Aggregate[], phase: E2Phase): E2Aggregate[] {
  return rows.filter((row) => row.phase === phase)
    .sort((a, b) => a.connections - b.connections || E2_MODES.indexOf(a.mode) - E2_MODES.indexOf(b.mode));
}

export function selectChartPoints(rows: readonly E2Aggregate[], phase: E2Phase, metric: E2Metric) {
  const phaseRows = selectPhaseRows(rows, phase);
  return E2_CONNECTIONS.flatMap((connections) => {
    const v1 = phaseRows.find((row) => row.connections === connections && row.mode === "v1");
    const v2 = phaseRows.find((row) => row.connections === connections && row.mode === "v2");
    return v1 && v2 ? [{ connections, v1: v1[metric], v2: v2[metric] }] : [];
  });
}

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
  const comparison = selectPhaseRows(rows, "sold_out").filter((row) => row.connections === 300);
  const v1 = comparison.find((row) => row.mode === "v1");
  const v2 = comparison.find((row) => row.mode === "v2");
  if (!v1 || !v2) return "";
  const summary = ({ rps, p50Ms, p95Ms }: E2Aggregate) =>
    `${formatResultNumber(rps)} req/s, p50 ${formatResultNumber(p50Ms)} ms và p95 ${formatResultNumber(p95Ms)} ms`;
  return `Ở giai đoạn hết hàng với 300 kết nối, V2 đạt ${summary(v2)}, còn V1 đạt ${summary(v1)}.`;
}
