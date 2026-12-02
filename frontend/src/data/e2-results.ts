// Tệp được sinh bởi scripts/generate-e2-artifacts.mjs từ loadtest/results/e2.csv. Không sửa tay.

export type E2Mode = "v1" | "v2";
export type E2Phase = "in_stock" | "sold_out";

export interface E2Aggregate {
  readonly connections: 100 | 300 | 500;
  readonly phase: E2Phase;
  readonly mode: E2Mode;
  readonly sampleCount: 5;
  readonly rps: number;
  readonly p50Ms: number;
  readonly p95Ms: number;
}

export const E2_CONNECTIONS = [100, 300, 500] as const;
export const E2_PHASES = ["in_stock", "sold_out"] as const;
export const E2_MODES = ["v1", "v2"] as const;

export const E2_PROVENANCE = {
  "session": "20261109T150213Z-97ea",
  "gitCommit": "030d691",
  "nodeVersion": "v24.22.1",
  "os": "win32 10.0.26300",
  "cpuModel": "11th Gen Intel(R) Core(TM) i7-11370H @ 3.30GHz",
  "cpuCount": "8",
  "totalMemGB": "15.70",
  "maxPoolSize": "100",
  "source": "loadtest/results/e2.csv"
} as const;

export const E2_RESULTS: readonly E2Aggregate[] = [
  {
    connections: 100,
    phase: "in_stock",
    mode: "v1",
    sampleCount: 5,
    rps: 812.09,
    p50Ms: 119.84,
    p95Ms: 155.77,
  },
  {
    connections: 100,
    phase: "in_stock",
    mode: "v2",
    sampleCount: 5,
    rps: 1560.90,
    p50Ms: 60.09,
    p95Ms: 93.65,
  },
  {
    connections: 300,
    phase: "in_stock",
    mode: "v1",
    sampleCount: 5,
    rps: 607.59,
    p50Ms: 480.33,
    p95Ms: 608.43,
  },
  {
    connections: 300,
    phase: "in_stock",
    mode: "v2",
    sampleCount: 5,
    rps: 1342.21,
    p50Ms: 215.23,
    p95Ms: 267.51,
  },
  {
    connections: 500,
    phase: "in_stock",
    mode: "v1",
    sampleCount: 5,
    rps: 1067.70,
    p50Ms: 435.43,
    p95Ms: 606.70,
  },
  {
    connections: 500,
    phase: "in_stock",
    mode: "v2",
    sampleCount: 5,
    rps: 1853.37,
    p50Ms: 240.47,
    p95Ms: 321.42,
  },
  {
    connections: 100,
    phase: "sold_out",
    mode: "v1",
    sampleCount: 5,
    rps: 1555.69,
    p50Ms: 60.63,
    p95Ms: 92.17,
  },
  {
    connections: 100,
    phase: "sold_out",
    mode: "v2",
    sampleCount: 5,
    rps: 3718.69,
    p50Ms: 26.10,
    p95Ms: 43.30,
  },
  {
    connections: 300,
    phase: "sold_out",
    mode: "v1",
    sampleCount: 5,
    rps: 1740.42,
    p50Ms: 164.78,
    p95Ms: 222.79,
  },
  {
    connections: 300,
    phase: "sold_out",
    mode: "v2",
    sampleCount: 5,
    rps: 4044.73,
    p50Ms: 64.51,
    p95Ms: 113.36,
  },
  {
    connections: 500,
    phase: "sold_out",
    mode: "v1",
    sampleCount: 5,
    rps: 2425.33,
    p50Ms: 184.60,
    p95Ms: 274.79,
  },
  {
    connections: 500,
    phase: "sold_out",
    mode: "v2",
    sampleCount: 5,
    rps: 4302.70,
    p50Ms: 104.57,
    p95Ms: 218.44,
  },
] as const;

export function isCompleteE2Aggregate(value: E2Aggregate): boolean {
  return value.sampleCount === 5 && Number.isFinite(value.rps) && Number.isFinite(value.p50Ms) && Number.isFinite(value.p95Ms);
}
