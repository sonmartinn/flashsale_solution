import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const read = (path) => readFileSync(resolve(repositoryRoot, path), "utf8");

export function assertInOrder(source, tokens, label) {
  let previous = -1;
  for (const token of tokens) {
    const index = source.indexOf(token, previous + 1);
    assert.ok(index > previous, `${label}: thiếu hoặc sai thứ tự “${token}”`);
    previous = index;
  }
}

export function assertLocalLinks(path) {
  const source = read(path);
  const links = [...source.matchAll(/\[[^\]]+\]\(([^)#]+)(?:#[^)]+)?\)/g)].map((match) => match[1]);
  for (const link of links) {
    if (/^(?:https?:|mailto:)/u.test(link)) continue;
    assert.ok(existsSync(resolve(repositoryRoot, dirname(path), link)), `${path}: liên kết cục bộ không tồn tại: ${link}`);
  }
}

export function assertPackageScript(packagePath, script) {
  const manifest = JSON.parse(read(packagePath));
  assert.equal(typeof manifest.scripts?.[script], "string", `${packagePath}: thiếu script ${script}`);
}

export function assertRecoveryContract(runbook, reconcileSource) {
  assertInOrder(runbook, [
    "## Checklist quyết định trước khi mở lại",
    "npm run reconcile -- --sale <saleId>",
    "npm run reconcile -- --sale <saleId> --fix",
    "## Dạng đầu ra cần nhận biết",
  ], "runbook");
  for (const token of ["KHỚP", "LỆCH", "VẪN LỆCH", "Đã sửa đợt sale"]) {
    assert.ok(reconcileSource.includes(token), `reconcile.ts phải là nguồn của thông báo ${token}`);
    assert.ok(runbook.includes(token), `runbook thiếu thông báo ${token}`);
  }
  for (const code of ["Mã thoát `0`", "Mã thoát `2`", "Mã thoát `1`"]) {
    assert.ok(runbook.includes(code), `runbook thiếu hợp đồng ${code}`);
  }
  assert.match(runbook, /reconcile_fix/u);
  assert.match(runbook, /không tạo\/sửa `orders` hoặc dữ liệu `flash_sales`/u);
  assert.match(runbook, /dòng `KHỚP` cuối cùng cho đúng `<saleId>`/u);
  assert.match(runbook, /\[đã che\]/u);
  assert.doesNotMatch(runbook, /npm run (?:close|reopen|reset)\b/u);
  assert.doesNotMatch(runbook, /(?:mongosh|docker exec|redis-cli|db\.)/u);
}

test("liên kết tài liệu cục bộ đều tồn tại", () => {
  for (const path of ["README.md", "docs/analysis.md", "docs/redis-recovery.md"]) assertLocalLinks(path);
});

test("runbook Redis giữ sale đóng cho tới lần kiểm tra sạch", () => {
  const runbook = read("docs/redis-recovery.md");
  const reconcileSource = read("backend/scripts/reconcile.ts");
  assertRecoveryContract(runbook, reconcileSource);
  assert.match(read("README.md"), /docs\/redis-recovery\.md/u);
  assert.match(read("docs/analysis.md"), /\(redis-recovery\.md\)/u);
});

test("README có lệnh thật, trạng thái nền tảng và ba smoke check", () => {
  const readme = read("README.md");
  assertInOrder(readme, [
    "## Khởi động nhanh",
    "## Cài đặt và chạy thủ công từ bản clone sạch",
    "### Kiểm tra nhanh sau khi khởi động",
    "## Chạy thí nghiệm",
    "## Kết quả và tài liệu",
    "## Xử lý nhanh",
  ], "README");
  for (const value of [
    "powershell -ExecutionPolicy Bypass -File scripts\\start.ps1",
    "./scripts/start.sh",
    "127.0.0.1:27018",
    "chưa chạy thử runtime trên macOS",
    "http://localhost:5173",
    "http://localhost:5000/api/health",
    "sale mẫu xuất hiện",
    "npm run start:test",
    "npm run e1",
    "npm run e2",
    "npm run e3",
    "npm run e4",
    "Không đo trên `npm run dev`",
  ]) assert.ok(readme.includes(value), `README thiếu “${value}”`);
  assertInOrder(readme, ["### Kiểm tra nhanh sau khi khởi động", "http://localhost:5173",
    "http://localhost:5000/api/health", "HTTP 200", '"mongo": true', '"redis": true', "sale mẫu xuất hiện"], "ba bước xác nhận");
  assertInOrder(readme, ["## Chạy thí nghiệm", "khởi động thủ công, nhấn Ctrl+C", "Nếu dùng script khởi động nhanh",
    "scripts\\stop.ps1 -KeepDb", "npm run start:test"], "dừng đúng cách khởi động trước khi đo");
  for (const workspace of ["backend", "frontend", "loadtest"]) {
    assert.ok(readme.includes(`npm ci --prefix ${workspace}`));
  }
  assert.match(readme, /5000 hoặc 5173 bận: không tự kill/u);
  assert.match(readme, /27018 hoặc 6379 xung đột/u);
});

test("mọi script được nêu trong README đều có trong manifest", () => {
  for (const script of ["dev", "start:test", "seed", "reconcile"]) assertPackageScript("backend/package.json", script);
  assertPackageScript("frontend/package.json", "dev");
  for (const script of ["e1", "e2", "e3", "e4"]) assertPackageScript("loadtest/package.json", script);
  for (const path of ["scripts/start.ps1", "scripts/stop.ps1", "scripts/start.sh", "scripts/stop.sh"]) {
    assert.ok(existsSync(resolve(repositoryRoot, path)), `thiếu ${path}`);
  }
});
