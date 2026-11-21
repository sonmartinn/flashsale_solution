import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { E2_CONNECTIONS, E2_PHASES, E2_RESULTS, isCompleteE2Aggregate } from "../src/data/e2-results.ts";
import { hasCompleteResults, selectChartPoints, selectPhaseRows, soldOutComparison } from "../src/services/results-state.ts";

const source = (file: string) => readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");

test("[results-page] Sáu biểu đồ và hai bảng dùng cùng các trung vị V1/V2", () => {
  for (const phase of E2_PHASES) {
    const table = selectPhaseRows(E2_RESULTS, phase);
    assert.equal(table.length, 6);
    for (const metric of ["rps", "p50Ms", "p95Ms"] as const) {
      const points = selectChartPoints(E2_RESULTS, phase, metric);
      assert.deepEqual(points.map((point) => point.connections), E2_CONNECTIONS);
      for (const [index, point] of points.entries()) {
        const [v1, v2] = table.slice(index * 2, index * 2 + 2);
        assert.equal(v1.mode, "v1");
        assert.equal(v2.mode, "v2");
        assert.equal(v1.connections, point.connections);
        assert.equal(v2.connections, point.connections);
        assert.equal(point.v1, v1[metric]);
        assert.equal(point.v2, v2[metric]);
      }
    }
  }
  const page = source("pages/ResultsPage.tsx");
  assert.match(page, /selectChartPoints\(rows, phase, metric\.field\)/);
  assert.match(page, /selectPhaseRows\(rows, phase\)/);
  assert.match(page, /soldOutComparison\(E2_RESULTS\)/);
  assert.match(page, /E2_PHASES\.map\([\s\S]*rows=\{E2_RESULTS\}/);
  assert.match(page, /metrics\.map\([\s\S]*<MetricChart/);
  assert.match(page, /formatResultNumber\(point\[item\.mode\]\)/);
  for (const metric of ["rps", "p50Ms", "p95Ms"]) {
    assert.ok(page.includes(`formatResultNumber(row.${metric})`));
  }
});

test("[results-page] App khai báo route công khai với lazy, fallback và boundary", () => {
  const app = source("App.tsx");
  assert.match(app, /lazy\(\(\) => import\("\.\/pages\/ResultsPage\.tsx"\)\)/, "Route kết quả phải tải lười");
  assert.match(app, /<Route path="\/ket-qua-thi-nghiem" element=\{<ResultsRoute \/>\}/);
  assert.match(app, /<ResultsRouteBoundary key=\{pathname\}>/);
  assert.match(app, /<Suspense fallback=/);
  assert.match(app, /role="status"[^>]*>Đang tải kết quả thí nghiệm…/);
  assert.match(app, /role="alert"[^>]*>[\s\S]*Không tải được trang kết quả thí nghiệm\.[\s\S]*Hãy tải lại trang hoặc về trang chủ\./);
  assert.doesNotMatch(app, /from ["'][^"']*ResultsPage/);
});

test("[results-page] Liên kết ở footer và đánh dấu trang hiện tại", () => {
  const layout = source("components/Layout.tsx");
  assert.doesNotMatch(layout.split("</header>")[0], /Kết quả thí nghiệm/);
  assert.match(layout, /to="\/ket-qua-thi-nghiem" aria-current=\{location\.pathname === "\/ket-qua-thi-nghiem" \? "page" : undefined\}>Kết quả thí nghiệm/);
});

test("[results-page] Chỉ hiển thị đủ 12 nhóm hợp lệ", () => {
  assert.equal(E2_RESULTS.length, 12);
  assert.ok(E2_RESULTS.every(isCompleteE2Aggregate));
  assert.ok(hasCompleteResults(E2_RESULTS));
  const [first, ...remaining] = E2_RESULTS;
  const invalid = [
    [], remaining, [...E2_RESULTS, first], [remaining[0], ...remaining],
    [{ ...first, rps: Number.NaN }, ...remaining],
    [{ ...first, p50Ms: Number.POSITIVE_INFINITY }, ...remaining],
    [{ ...first, p95Ms: -1 }, ...remaining],
    [{ ...first, sampleCount: 4 as 5 }, ...remaining],
    [{ ...first, mode: "v0" as "v1" }, ...remaining],
  ];
  for (const rows of invalid) assert.equal(hasCompleteResults(rows), false);
});

test("[results-page] Nhận xét lấy trung vị tại sold_out/300 và dùng định dạng vi-VN", () => {
  assert.equal(soldOutComparison(E2_RESULTS), "Ở giai đoạn hết hàng với 300 kết nối, V2 đạt 4.044,73 req/s, p50 64,51 ms và p95 113,36 ms, còn V1 đạt 1.740,42 req/s, p50 164,78 ms và p95 222,79 ms.");
  const changed = E2_RESULTS.map((row) => row.connections === 300 && row.phase === "sold_out" && row.mode === "v2" ? { ...row, rps: 42 } : row);
  assert.match(soldOutComparison(changed), /V2 đạt 42,00 req\/s/);
});

test("[results-page] Cấu trúc bảng, disclosure, trạng thái thiếu dữ liệu và nội dung phương pháp", () => {
  const page = source("pages/ResultsPage.tsx");
  for (const copy of [
    "Số liệu chính thức E2 · 5 lượt VALID mỗi nhóm · trung vị theo từng chỉ số.",
    "So sánh này chỉ áp dụng cho phiên đo đã ghi nhận.",
    "Chưa có số liệu E2 hợp lệ",
    "Không có đủ năm lượt VALID cho mỗi mode, mức kết nối và giai đoạn. Kiểm tra lại dữ liệu đã commit.",
    "Còn hàng: các yêu cầu thành công.", "Hết hàng: các yêu cầu bị từ chối SOLD_OUT.",
    "Kết nối", "Mode", "Thông lượng (req/s)", "p50 (ms)", "p95 (ms)", "Docker Desktop", "maxPoolSize", "JWT",
  ]) assert.ok(page.includes(copy), copy);
  assert.match(page, /useState\(false\)/);
  assert.match(page, /aria-expanded=\{expanded\} aria-controls=\{tableId\}/);
  assert.match(page, /\{expanded \? "Ẩn số liệu" : "Xem số liệu"\}/);
  assert.match(page, /<caption>Trung vị E2 giai đoạn \{title\}, n = 5 lượt VALID mỗi nhóm<\/caption>/);
  assert.match(page, /<th scope="col">/);
  assert.match(page, /hasCompleteResults\(E2_RESULTS\)/);
  assert.doesNotMatch(page, /fetch\(|api\/|setInterval\(/);
});
