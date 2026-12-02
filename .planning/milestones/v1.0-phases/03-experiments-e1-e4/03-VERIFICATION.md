---
phase: 03-experiments-e1-e4
verified: 2026-12-02T09:16:25Z
status: passed
score: 51/51 must-haves verified
covered_files:
  - .gitattributes
  - .gitignore
  - .planning/phases/03-experiments-e1-e4/03-01-PLAN.md
  - .planning/phases/03-experiments-e1-e4/03-01-SUMMARY.md
  - .planning/phases/03-experiments-e1-e4/03-02-PLAN.md
  - .planning/phases/03-experiments-e1-e4/03-02-SUMMARY.md
  - .planning/phases/03-experiments-e1-e4/03-03-PLAN.md
  - .planning/phases/03-experiments-e1-e4/03-03-SUMMARY.md
  - .planning/phases/03-experiments-e1-e4/03-04-PLAN.md
  - .planning/phases/03-experiments-e1-e4/03-04-SUMMARY.md
  - .planning/phases/03-experiments-e1-e4/03-05-PLAN.md
  - .planning/phases/03-experiments-e1-e4/03-05-SUMMARY.md
  - .planning/phases/03-experiments-e1-e4/03-06-PLAN.md
  - .planning/phases/03-experiments-e1-e4/03-06-SUMMARY.md
  - backend/scripts/cli-args.ts
  - backend/scripts/reset.ts
  - backend/src/controllers/admin.controller.ts
  - backend/src/services/sale-admin.service.ts
  - backend/test/cli-args.test.ts
  - backend/test/integration/admin.test.ts
  - backend/test/integration/harness-support.test.ts
  - loadtest/README.md
  - loadtest/lib/admin.ts
  - loadtest/lib/autocannon-phase.ts
  - loadtest/lib/classify.ts
  - loadtest/lib/config.ts
  - loadtest/lib/csv.ts
  - loadtest/lib/docker.ts
  - loadtest/lib/env-info.ts
  - loadtest/lib/histogram.ts
  - loadtest/lib/http.ts
  - loadtest/lib/ids.ts
  - loadtest/lib/ports.ts
  - loadtest/lib/preflight.ts
  - loadtest/lib/reconcile.ts
  - loadtest/lib/session.ts
  - loadtest/lib/types.ts
  - loadtest/lib/verdict.ts
  - loadtest/package-lock.json
  - loadtest/package.json
  - loadtest/results/.gitkeep
  - loadtest/results/e1.csv
  - loadtest/results/e2.csv
  - loadtest/results/e3.csv
  - loadtest/results/e4.csv
  - loadtest/scenarios/e1-correctness.ts
  - loadtest/scenarios/e2-performance.ts
  - loadtest/scenarios/e3-duplicate.ts
  - loadtest/scenarios/e4-mongo-outage.ts
  - loadtest/test/checks.test.ts
  - loadtest/test/classify.test.ts
  - loadtest/test/config.test.ts
  - loadtest/test/csv.test.ts
  - loadtest/test/env-info.test.ts
  - loadtest/test/histogram.test.ts
  - loadtest/test/ids.test.ts
  - loadtest/test/ports.test.ts
  - loadtest/test/verdict.test.ts
  - loadtest/tsconfig.json
covered_digest: "v4:sha256:7e124a5406d6df4e0225be9d028143b226c0f43ab7e3812030e60949f6b81742"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 51/51
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 03: Experiments (E1–E4) — Báo cáo tái xác minh

**Mục tiêu phase:** Thí nghiệm lặp lại, tự kiểm tra phải cho thấy bằng số liệu V0 bán quá, V1/V2 không bán quá, mỗi người tối đa một đơn, và so sánh thông lượng/độ trễ V1 với V2.

**Xác minh:** 2026-12-02T09:16:25Z
**Trạng thái:** `passed`  
**Tái xác minh:** Có — báo cáo trước là `passed` (51/51), không có gap cần đóng.

## Goal Achievement

### Observable Truths

| # | Chân lý quan sát được (hợp đồng ROADMAP) | Trạng thái | Bằng chứng độc lập hiện tại |
| --- | --- | --- | --- |
| 1 | E1 thực hiện 5 lượt mỗi V0/V1/V2 với kho 100, 1.000 user khác nhau, reset qua admin API; preflight từ chối server/index/stats/user-count/401 không đáng tin. | ✓ VERIFIED | `e1-correctness.ts` gọi `openSession`, `resetAndCheck`, `burst`, `judgeE1Run`; `session.ts` nối health/login/index/stats/reset. `e1.csv` có 15 hàng PASS, 5 hàng mỗi mode; mỗi hàng dùng `users=1000`. |
| 2 | E1 chỉ PASS khi V0 oversell, V1/V2 đúng `totalQty`, và V2 reconcile sạch; CSV tóm tắt được commit. | ✓ VERIFIED | Phân tích lại CSV: V0 oversold 233/594/739/899/900; mọi V1/V2 có `orders=distinctUsers=100`, final stock 0; mọi V2 `reconcile=clean`. `git diff --quiet e07e0db -- e1.csv e2.csv e3.csv` thành công. |
| 3 | E3 gửi 10 request đồng thời từ một user cho V1/V2, đúng một đơn, không rò kho, và ghi CSV commit. | ✓ VERIFIED | `e3-duplicate.ts` gọi `burst` và `judgeE3Run`; `e3.csv` có 10 hàng PASS (5/mode), tất cả `s201=1`, `userOrders=1`, `stockLeak=false`; file giống byte với `e07e0db`. |
| 4 | E2 dùng autocannon tại 100/300/500 connections, ít nhất 5 lượt V1/V2 cùng cấu hình, user riêng mỗi request, hai pha; CSV có rps/p50/p95, 201/409/lỗi thật. | ✓ VERIFIED | `autocannon-phase.ts` dùng shared-counter `setupRequest` và event `response`; `histogram.ts` tự tính percentile. `e2.csv`: 60 hàng VALID = 2 mode × 3 mức × 2 pha × 5 lượt; 12 nhóm đủ 5 hàng, p50/p95/rps dương và p95 ≥ p50, `realErrors=0`; file giống byte với `e07e0db`. |
| 5 | E4 dừng MongoDB giữa V2, khôi phục, reconcile/`--fix`/re-check và ghi kết quả CSV; sau sửa Redis và orders khớp. | ✓ VERIFIED | `docker.ts` chỉ spawn `docker stop/start flashsale-mongo` không shell; scenario chờ in-flight trước start và gọi `runReconcile(..., { fix: true })` trong đường recovery. `e4.csv` giống byte với `8f08e3c`: PASS, drift 74 (undersell), `fixApplied=yes`, `reconcileAfterFix=clean`, không oversell. |

**Score:** 51/51 chân lý chi tiết của sáu PLAN đã xác minh (0 hiện diện nhưng chưa có bằng chứng hành vi).

Các chân lý chi tiết không chỉ được suy từ SUMMARY: công cụ GSD kiểm tra lại toàn bộ khai báo plan, và các đường quan trọng đã được đọc trực tiếp. Kết quả: `37/37` artefact substantive và `18/18` key link wired; không có artefact missing/stub/orphan.

### Required Artifacts

| PLAN | Artefact | Trạng thái | Kiểm tra L3/L4 đáng chú ý |
| --- | ---: | --- | --- |
| 03-01 | 5/5 | ✓ VERIFIED | Admin reset/CLI truyền `totalQty`; `Order.listIndexes()` nối stats với dữ liệu Mongo; chính sách CSV LF/ignored raw còn hiệu lực. |
| 03-02 | 8/8 | ✓ VERIFIED | IDs, CSV, config, classify và verdict có code/test thực, được scenario nhập và dùng. |
| 03-03 | 8/8 | ✓ VERIFIED | Session nối preflight/reset/stats; E1/E3 nối HTTP burst, verdict và reconcile shell-less. |
| 03-04 | 6/6 | ✓ VERIFIED | E2 nối autocannon response data với histogram, verdict và CSV hai pha. |
| 03-05 | 4/4 | ✓ VERIFIED | README và CSV E1/E2/E3 được Git theo dõi; raw vẫn bị ignore. |
| 03-06 | 6/6 | ✓ VERIFIED | E4 nối allow-list Docker, reconcile → `--fix` → re-check và CSV chính thức. |

### Key Link Verification

| From | To | Status | Evidence |
| --- | --- | --- | --- |
| Admin controller/CLI | `sale-admin.service` | ✓ WIRED | Controller gọi `resetSale`; `reset.ts` truyền `totalQty: args.qty`; service gọi `Order.listIndexes()`. |
| E1/E3 scenarios | Admin API, buy API, verdict, reconcile | ✓ WIRED | `openSession`/`resetAndCheck`, `burst`, `judgeE1Run`/`judgeE3Run`, `runReconcile` đều được gọi trên đường chạy. |
| E2 scenario | autocannon, histogram, verdict, CSV | ✓ WIRED | `setupRequest` cấp ID riêng, event response cấp latency, `summarize` và `judgeE2Run` tạo hai hàng pha. |
| E4 scenario | Docker allow-list và reconcile runbook | ✓ WIRED | `dockerMongo("stop"/"start")`, `finally`, `runReconcile`, `fix: true`, re-check đều tồn tại trong flow. |

### Data-Flow Trace (Level 4)

| Artifact | Giá trị đầu ra | Nguồn thực | Status |
| --- | --- | --- | --- |
| E1/E3 | response counts, stats, reconcile, CSV | HTTP API, Mongo/Redis stats, `backend/scripts/reconcile.ts` | ✓ FLOWING |
| E2 | rps, p50/p95, status/error counts, CSV | autocannon response event và status stats | ✓ FLOWING |
| E4 | orders, Redis state, drift, repair result | V2 API, Docker outage, stats, reconcile/fix/re-check | ✓ FLOWING |
| CSV chính thức | kết quả công bố | Git-tracked E1/E2/E3 ở `e07e0db`, E4 ở `8f08e3c` | ✓ FLOWING |

### Behavioral Spot-Checks

Không chạy lại thí nghiệm hay thay đổi database/container: D-33 quy định lượt đo chính thức do người dùng thực hiện. Các bằng chứng dưới đây là regression thực thi do orchestrator vừa chạy trên cùng source tree, cộng với kiểm tra CSV read-only của verifier.

| Behavior | Command/evidence | Result | Status |
| --- | --- | --- | --- |
| Type safety | `npm.cmd --prefix backend run typecheck`; `npm.cmd --prefix loadtest run typecheck` | exit 0 / exit 0 | ✓ PASS |
| Backend unit/build | `node scripts/test/run-backend-checks.mjs` | 172/172, 25 suites; build included; 0 fail/skip/todo | ✓ PASS |
| Backend integration/build | `node scripts/test/run-backend-checks.mjs --integration` | 200/200, 55 suites; build included; 0 fail/skip/todo | ✓ PASS |
| Harness contracts | `npm.cmd --prefix loadtest test` | 289/289, 33 suites; 0 fail/skip/todo | ✓ PASS |
| Official data | Read-only CSV parsing and Git byte comparisons | E1/E2/E3 match `e07e0db`; E4 matches `8f08e3c` | ✓ PASS |

### Probe Execution

SKIPPED — không có `scripts/**/probe-*.sh`, và PLAN/SUMMARY không khai báo probe thực thi.

### Requirements Coverage

| Requirement | Status | Evidence |
| --- | --- | --- |
| EXP-01 | ✓ SATISFIED | Shared session/admin/preflight/ID/CSV library, reset/stats support và regression hiện tại. |
| EXP-02 | ✓ SATISFIED | 15 E1 PASS: V0 oversell; V1/V2 đúng kho và user distinct. |
| EXP-03 | ✓ SATISFIED | `judgeE1Run`, reconcile V2 và CSV committed kiểm tra được. |
| EXP-04 | ✓ SATISFIED | 10 E3 PASS: một order/user, không stock leak. |
| EXP-05 | ✓ SATISFIED | E2 đủ 100/300/500, V1/V2, hai pha và năm lượt/nhóm. |
| EXP-06 | ✓ SATISFIED | E2 chứa rps/p50/p95 và counts 201/409/real errors, raw bị ignore. |
| EXP-07 | ✓ SATISFIED | `loadtest/README.md` mô tả đo bằng `start:test`, reset và quy trình. |
| EXP-08 | ✓ SATISFIED | E4 safety harness, official PASS row và reconcile clean sau `--fix`. |

Không có requirement orphan: EXP-01…EXP-08 đều do ít nhất một PLAN nhận và có bằng chứng implementation/runtime hoặc operator-artifact.

### Anti-Patterns Found

| Scope | Result | Impact |
| --- | --- | --- |
| Source, scenario, tests và README của Phase 03 | Không có `TBD`, `FIXME`, `XXX`, placeholder, hay implementation rỗng đi tới output. | Không blocker. |
| Requirement-linked tests | Không có test bị skip/todo; token `pending` duy nhất là biến promise, không phải disable test. | Không blocker. |
| Result-file policy | `git check-attr` trả `text` + `eol=lf` cho bốn CSV; raw bị `.gitignore` chặn. | Không regression. |
| Review/validation hiện có | Review 41 file: 0 critical/warning/info; Nyquist validated, 0 gap. | Không finding mở. |

### Re-verification Evidence

So với review base `445c209`, thay đổi Phase 03 còn liên quan chỉ là `.gitattributes` và `.gitignore`; backend/loadtest/spec/compose không đổi trong phạm vi này. `git diff --check` sạch. Các tài liệu Phase 5 xuất hiện trong diff tổng không thuộc implementation Phase 03 và không làm thay đổi evidence trên.

### Human Verification Required

Không còn mục cần xác minh thủ công. Checkpoint D-33 đã được người dùng hoàn tất: CSV E1/E2/E3 chính thức được commit ở `e07e0db`, E4 ở `8f08e3c`. UI review không áp dụng vì Phase 03 không có phạm vi UI.

### Gaps Summary

Không có gap chặn mục tiêu. Căn cứ cập nhật không chỉ là SUMMARY: mã wiring, artefact/key-link checks, regression thực thi mới, metadata Git và CSV chính thức đã được đối chiếu lại. Kết quả chỉ áp dụng trong điều kiện đo đã công bố (`start:test`, máy người dùng, pool 100); không suy diễn thành bảo đảm tuyệt đối ngoài các điều kiện đó.

---

_Verified: 2026-12-02T09:16:25Z_
_Verifier: the agent (gsd-verifier)_
