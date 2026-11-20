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

const reportFile = new URL("../../docs/analysis.md", import.meta.url);
const report = await readFile(reportFile, "utf8");

async function officialRows(name) {
  return parseCsv(await readFile(new URL(`../../loadtest/results/${name}.csv`, import.meta.url), "utf8"));
}

test("báo cáo đối chiếu E1 và E3 với từng lượt chính thức", async () => {
  const [e1, e3] = await Promise.all([officialRows("e1"), officialRows("e3")]);
  assert.equal(e1.length, 15);
  assert.equal(e3.length, 10);
  assert.ok([...e1, ...e3].every((row) => row.status === "PASS" && !/smoke/i.test(row.note)));
  const v0 = e1.filter((row) => row.mode === "v0").sort((a, b) => Number(a.run) - Number(b.run));
  assert.equal(v0.length, 5);
  assert.ok(report.includes(v0.map((row) => row.oversold).join(", ")));
  assert.ok(e1.every((row) => row.totalQty === "100" && row.users === "1000"));
  for (const mode of ["v1", "v2"]) {
    const correctness = e1.filter((row) => row.mode === mode);
    const duplicate = e3.filter((row) => row.mode === mode);
    assert.equal(correctness.length, 5);
    assert.equal(duplicate.length, 5);
    assert.ok(correctness.every((row) => row.orders === "100" && row.distinctUsers === "100" && row.finalStock === "0" && row.oversold === "0"));
    assert.ok(duplicate.every((row) => row.requests === "10" && row.s201 === "1" && row.userOrders === "1" &&
      row.s409AlreadyBought === "9" && row.finalStock === "99" && row.expectedStock === "99" && row.stockLeak === "false"));
  }
  for (const claim of ["100 đơn của 100 người khác nhau", "**10 yêu cầu**", "**1** phản hồi thành công",
    "**9** từ chối mua trùng", "**1** đơn", "**99**", "`stockLeak=false`"]) assert.ok(report.includes(claim), claim);
});

test("câu dẫn và mức chênh lệch E2 khớp các trung vị đã sinh", () => {
  const { results } = aggregateOfficialE2(parseCsv(officialCsv));
  const [v1, v2] = results.filter(({ phase, connections }) => phase === "sold_out" && connections === 300);
  const claim = (row) => `**${row.rps.toFixed(2)} req/s**, p50 **${row.p50Ms.toFixed(2)} ms** và p95 **${row.p95Ms.toFixed(2)} ms**`;
  assert.ok(report.includes(`V2 đạt ${claim(v2)}, còn V1 đạt ${claim(v1)}`));
  const ratio = (v2.rps / v1.rps).toFixed(2).replace(".", ",");
  assert.ok(report.includes(`**${ratio} lần** V1`));
});

test("báo cáo khớp đơn, lỗi và lệch E4 trước và sau repair", async () => {
  const e4 = await officialRows("e4");
  assert.equal(e4.length, 1);
  const [run] = e4;
  assert.equal(run.session, "20261113T161142Z-94ab");
  assert.equal(run.status, "PASS");
  assert.equal(run.reconcile, "drift");
  assert.equal(run.fixApplied, "yes");
  assert.equal(run.reconcileAfterFix, "clean");
  assert.ok(report.includes(`**${run.ordersAfter} đơn** và **${run.s5xx} phản hồi 5xx**`));
  assert.ok(report.includes(`**${Number(run.redisBuyersAfter) - Number(run.ordersAfter)} buyer**`));
  assert.ok(report.includes(`**${run.driftUnits} đơn vị tồn kho**`));
  assert.match(report, /ngắt MongoDB .+ Redis vẫn hoạt động/);
});

test("báo cáo công bố phương pháp, giới hạn, rủi ro và lý do chọn NoSQL", async () => {
  const headings = [...report.matchAll(/^## (.+)$/gm)].map(([, heading]) => heading);
  assert.deepEqual(headings.map((heading) => heading.split(" — ")[0]), [
    "Phương pháp", "Câu hỏi 1", "Câu hỏi 2", "Câu hỏi 3", "Vì sao chọn Redis và MongoDB?", "Giới hạn kết luận",
  ]);
  const required = [
    "10.0.26300", "i7-11370H", "8 CPU logic", "15,70 GiB", "v24.22.1", "maxPoolSize=100",
    "bỏ qua xác minh JWT", "cùng một máy", "Docker Desktop", "so sánh tương đối", "WR-01", "WR-02", "WR-04",
    "hết hàng giả", "Node dừng sau Lua", "appendfsync everysec", "khoảng 1 giây", "ngoài E11000",
    "totalQty+1", "autoResendUnfulfilledCommands", "mọi lượt mua dùng đúng mode", "stock:<saleId>",
    "buyers:<saleId>", "document", "nguồn dữ liệu gốc", "attributes", "HTTP 5xx, lỗi kết nối và timeout",
  ];
  for (const needle of required) assert.ok(report.includes(needle), needle);
  for (const pattern of [/V2 luôn nhanh hơn/i, /chịu tải production/i, /an toàn trong mọi tình huống/i]) {
    assert.doesNotMatch(report, pattern);
  }
  const links = [...report.matchAll(/\]\(([^()]+)\)/g)].map(([, href]) => href);
  assert.deepEqual(links, [
    "../loadtest/results/e1.csv", "../loadtest/results/e2.csv", "../loadtest/results/e3.csv",
    "../loadtest/results/e4.csv", "images/e2-v1-v2.svg", "redis-recovery.md",
  ]);
  // Runbook thuộc plan 05-02. Các liên kết được kiểm tra tồn tại ở plan đó.
  for (const link of links.slice(0, -1)) await readFile(new URL(link, reportFile));
});
