import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { aggregateOfficialE2, parseCsv, renderDataModule, renderFigure, renderMarkdownTable, runCli, validateOfficialE2 } from "../generate-e2-artifacts.mjs";

const officialCsv = await readFile(new URL("../../loadtest/results/e2.csv", import.meta.url), "utf8");

function rowsToCsv(rows) {
  const header = Object.keys(rows[0]);
  const quote = (value) => /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
  return `${header.join(",")}\r\n${rows.map((row) => header.map((column) => quote(row[column])).join(",")).join("\r\n")}\r\n`;
}

function copyRows() {
  return parseCsv(officialCsv).map((row) => ({ ...row }));
}

test("parseCsv hiểu CRLF, trường quoted và dấu nháy escaped", () => {
  const rows = parseCsv("a,b\r\n1,\"ghi \"\"chú\"\"\"\r\n");
  assert.deepEqual(rows, [{ a: "1", b: 'ghi "chú"' }]);
});

test("aggregate E2 khóa 12 nhóm, 5 mẫu và ba trung vị độc lập", () => {
  const aggregate = aggregateOfficialE2(parseCsv(officialCsv));
  assert.equal(aggregate.results.length, 12);
  assert.ok(aggregate.results.every((entry) => entry.sampleCount === 5));
  const anchor = aggregate.results.filter((entry) => entry.phase === "sold_out" && entry.connections === 300);
  assert.deepEqual(anchor.map(({ mode, rps, p50Ms, p95Ms }) => ({ mode, rps, p50Ms, p95Ms })), [
    { mode: "v1", rps: 1740.42, p50Ms: 164.78, p95Ms: 222.79 },
    { mode: "v2", rps: 4044.73, p50Ms: 64.51, p95Ms: 113.36 },
  ]);
  assert.match(renderDataModule(aggregate), /sampleCount: 5/);
  assert.equal((renderFigure(aggregate).match(/data-panel=/g) ?? []).length, 6);
  assert.match(renderMarkdownTable(aggregate), /\| Hết hàng \| 300 \| 1740\.42/);
  for (const result of aggregate.results) {
    const group = copyRows().filter(({ phase, mode, connections }) =>
      phase === result.phase && mode === result.mode && Number(connections) === result.connections);
    for (const metric of ["rps", "p50Ms", "p95Ms"]) {
      assert.equal(result[metric], group.map((row) => Number(row[metric])).sort((a, b) => a - b)[2]);
    }
  }
});

for (const [name, mutate] of [
  ["thiếu nhóm", (rows) => rows.filter((row) => !(row.connections === "100" && row.mode === "v1" && row.phase === "in_stock"))],
  ["nhóm bốn và sáu mẫu", (rows) => { rows[0].mode = "v2"; return rows; }],
  ["run lặp", (rows) => {
    const row = rows.find((entry) => entry.connections === "100" && entry.mode === "v1" && entry.phase === "in_stock" && entry.run === "1");
    row.run = "2";
    return rows;
  }],
  ["mode lạ", (rows) => { rows[0].mode = "v3"; return rows; }],
  ["phase lạ", (rows) => { rows[0].phase = "warm"; return rows; }],
  ["connections lạ", (rows) => { rows[0].connections = "200"; return rows; }],
  ["số không hữu hạn", (rows) => { rows[0].rps = "Infinity"; return rows; }],
  ["chỉ số rỗng", (rows) => { rows[0].p95Ms = ""; return rows; }],
  ["chỉ số âm", (rows) => { rows[0].p50Ms = "-1"; return rows; }],
  ["status không VALID", (rows) => { rows[0].status = "FAIL"; return rows; }],
  ["note smoke", (rows) => { rows[0].note = "smoke"; return rows; }],
  ["metadata lẫn", (rows) => { rows[0].gitCommit = "khác"; return rows; }],
  ["phiên khác nhưng đồng nhất", (rows) => rows.map((row) => ({ ...row, session: "khác" }))],
]) {
  test(`validateOfficialE2 từ chối fixture ${name}`, () => {
    assert.throws(() => validateOfficialE2(mutate(copyRows())));
  });
}

test("parseCsv từ chối dòng thiếu cột", () => {
  assert.throws(() => parseCsv("a,b\n1\n"));
  assert.throws(() => parseCsv('a,b\n1,"ghi chú"khác\n'));
});

test("quoted note trong fixture vẫn được kiểm tra", () => {
  const rows = copyRows();
  rows[0].note = 'ghi chú, có "dấu nháy"';
  assert.doesNotThrow(() => validateOfficialE2(parseCsv(rowsToCsv(rows))));
});

test("--check chỉ đọc; --write có thể chạy lại và giữ nguyên byte ngoài vùng E2", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "flashsale-e2-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await mkdir(join(directory, "loadtest", "results"), { recursive: true });
  await mkdir(join(directory, "docs"));
  await writeFile(join(directory, "loadtest", "results", "e2.csv"), officialCsv);
  const analysisFile = join(directory, "docs", "analysis.md");
  const before = "# Phân tích  \r\n\r\n";
  const after = "\r\n\r\nGiữ hai dấu cách  \n\n";
  await writeFile(analysisFile, `${before}<!-- E2_AGGREGATE_START -->\n<!-- E2_AGGREGATE_END -->${after}`);
  await runCli(["--write"], directory);
  const generated = await readFile(analysisFile, "utf8");
  assert.ok(generated.startsWith(before));
  assert.ok(generated.endsWith(after));
  const dataModule = join(directory, "frontend", "src", "data", "e2-results.ts");
  const original = await readFile(dataModule, "utf8");
  const drifted = `${original} `;
  await writeFile(dataModule, drifted);
  await assert.rejects(runCli(["--check"], directory), /stale/);
  assert.equal(await readFile(dataModule, "utf8"), drifted);
  await runCli(["--write"], directory);
  await runCli(["--write"], directory);
  await runCli(["--check"], directory);
  assert.equal(await readFile(dataModule, "utf8"), original);
  assert.equal(await readFile(analysisFile, "utf8"), generated);
});
