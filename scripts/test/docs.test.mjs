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
