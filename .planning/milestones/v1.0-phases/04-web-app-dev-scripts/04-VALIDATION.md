---
phase: "04"
slug: "web-app-dev-scripts"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-16"
---

# Phase 04 — Validation Strategy

Ma trận kế hoạch và bằng chứng thực thi Phase 04. Kết quả của cổng thiết kế và giới hạn kiểm tra bằng trình duyệt được ghi trong [04-UI-UAT.md](04-UI-UAT.md).

## Test Infrastructure

| Property | Value |
|---|---|
| Framework | Native node:test and node:assert/strict; tsx for frontend TypeScript tests |
| Existing pattern | backend/test/build.test.ts; loadtest/test/config.test.ts |
| Frontend configuration | New frontend/package.json and app/node tsconfigs in 04-01; node project includes pure test files |
| Quick frontend command | npm.cmd --prefix frontend test |
| Quick script command | node --test scripts/test/dev-scripts.test.mjs |
| Focused TypeScript command | From frontend: node --import tsx --test test/sale-state.test.ts (substitute owning file) |
| Full gate | Frontend tests/typecheck/build; script fixture suite; backend typecheck/build plus tests through scripts/test/run-backend-checks.mjs (disposable DOTENV_CONFIG_PATH); integration when warranted |
| Browser | agent-browser skill plus the selected design skill's own audit scripts; real dev /api proxy |
| Feedback target | Focused tests under 30 seconds; measure during implementation |

On Windows use npm.cmd; equivalent npm commands work in bash. Invoke checks separately in PowerShell 5.1 and inspect exit codes. Never run the actual start script as the agent in this workspace: it can create/read the prohibited backend/.env. Disposable fixtures may use fake configuration. A real-service UAT checkpoint is explicitly assigned to 04-07. Browser smoke uses the real isolated API launcher from 04-01, which sets disposable cwd/config before importing backend modules.

## Sampling Rate

- After each code task: focused tests and relevant typecheck. Styling/assets: rendered page checks instead of mirrored unit tests.
- At each wave: owning package build and behavior suites; repeat browser scenarios when the changed route/lifecycle warrants them.
- Before verify-work: all required gates green and real Windows UAT evidence recorded. macOS runtime may be explicitly UNTESTED under DEV-05, never silently passed.
- No three consecutive implementation tasks lack automated verification. Checkpoints use the completed preceding automated evidence; they never create fake passes.

## Per-Task Verification Map

| Task ID | Wave | Requirements | Threat Ref | Secure behavior | Automated verification | Additional evidence |
|---|---|---|---|---|---|---|
| 04-01-01 | 1 | WEB-01 | T-04-01 | Official package identity before install | GSD package-legitimacy query | Human verifies SUS package versions/repositories before install |
| 04-01-02 | 1 | WEB-01, WEB-03 | T-04-01 | Relative /api; isolated API configuration | Frontend typecheck/build | Real proxy/home tracer; gate/deals before first page |
| 04-02-01 | 2 | WEB-01, WEB-03 | T-04-09 | Local licensed six photos/fonts | Asset tests/typecheck/build | Actual served URLs/glyphs |
| 04-02-02 | 2 | WEB-01, WEB-03 | T-04-09 | Honest stand-ins; no runtime CDN | Asset tests/typecheck/build | Offline browser/perf evidence |
| 04-03-01 | 3 | WEB-01, WEB-03 | T-04-10 | Safe typed catalog and text | api.test.ts/typecheck/build | Complete home/catalog/mobile navigation |
| 04-03-02 | 3 | WEB-01, WEB-03 | T-04-10 | Real responsive/read-state evidence | Native suite/typecheck/build | Skill checker/layout/screenshots/perf/gate |
| 04-04-01 | 4 | WEB-02, WEB-04 | T-04-02 | Current-session Bearer, internal return path | auth.test.ts + sale-state.test.ts | Real login -> one mode-correct buy |
| 04-04-02 | 4 | WEB-02, WEB-04 | T-04-02 | Storage/session/clock boundaries | Native suite/typecheck/build | Reload, bad storage and guest/login return |
| 04-05-01 | 5 | WEB-04, WEB-06 | T-04-03 | No automatic retry; current-account orders | sale-state.test.ts + api.test.ts | Business codes, uncertain result, own orders |
| 04-05-02 | 5 | WEB-02, WEB-04, WEB-06 | T-04-03 | Late old-session replies discarded | Native suite/typecheck/build | Customer route/role/clock/browser audit |
| 04-06-01 | 4 | DEV-01, DEV-02 | T-04-04 | Exclusive lifecycle and owned tree | Script fixture suite | Accented repo start -> stop -> restart, concurrent starts |
| 04-06-02 | 4 | DEV-01, DEV-02, DEV-04 | T-04-05 | Proven empty DB; no secret output | Script suite + PS5.1 AST/encoding | Docker/count/npm/health failure, reused/missing PID |
| 04-07-01 | 6 | DEV-03, DEV-04 | T-04-06 | Isolated PGID, never caller/foreign group | Script suite + individual bash -n per file | macOS runtime UNTESTED unless observed |
| 04-07-02 | 6 | DEV-05 | T-04-06 | Accurate report/git modes | Script suite + mode/attribute checks | Every SPECS real-case row prepared |
| 04-07-03 | 6 | DEV-05 | T-04-04 | Agent never touches real secret | Green fixture prerequisite | User real Windows checklist/terminal close |
| 04-08-01 | 7 | WEB-05 | T-04-07 | No overlapping reads or late updates | polling.test.ts + typecheck | Browser delayed/hide/route/account lifecycle |
| 04-08-02 | 7 | WEB-05 | T-04-07 | Stale stock remains honest | Native suite/typecheck/build | Negative/missing stock and manual refresh |
| 04-09-01 | 8 | WEB-07 | T-04-08 | Server-backed admin; honest nullable stats | admin-state.test.ts + typecheck | Roles, pause and nullable badge |
| 04-09-02 | 8 | WEB-07 | T-04-08 | Confirmed single reset; no stale read | Native suite/build | Cancel/send/fail reset and pause race |
| 04-09-03 | 8 | WEB-01..07, DEV-05 | all | Full regression; no actual env read | Frontend/backend typecheck/build; protected backend runner; fixture suite | Five-route skill/UI-UAT and real Windows evidence |

## Wave 0 Requirements

- [x] 04-01 tạo manifest, cấu hình strict và API fixture riêng. Kiểm tra typecheck, build và tracer trình duyệt.
- [x] 04-02 và 04-03 thêm `frontend/test/assets.test.ts` và `api.test.ts`.
- [x] 04-04 thêm `frontend/test/auth.test.ts` và `sale-state.test.ts`.
- [x] 04-06 thêm `scripts/test/dev-scripts.test.mjs` và fixture riêng.
- [x] 04-08 kiểm tra bộ lập lịch production bằng `frontend/test/polling.test.ts`.
- [x] 04-09 thêm `admin-state.test.ts` và `scripts/test/run-backend-checks.mjs` với cấu hình trống dùng một lần.
- [x] Trình duyệt kiểm tra các component render thật và lưu quan sát request.

Each harness is created and run with its owning slice. Existing backend tests are reused rather than copied into a different framework.

## Manual-Only Verifications

| Behavior | Requirement | Why manual | Instructions |
|---|---|---|---|
| First real start with missing .env/modules/empty DB | DEV-01, DEV-05 | Agent cannot create/read backend/.env or silently destroy current data | User performs in a disposable clone at an accented path after fixture checks; never delete current data to manufacture this condition |
| Docker Desktop off, terminal closed, real tree cleanup | DEV-02, DEV-05 | Desktop/session boundary and real background lifetime | User exercises SPECS §12 checklist, captures exit codes, ports, container status and logs without secrets |
| Existing repo with real data stays intact | DEV-01, DEV-05 | Real config/service mutation | User starts/stops here after preserving data; no automatic reseed; -Seed tested only on disposable data |
| macOS launch and stop | DEV-03, DEV-05 | No macOS host | bash -n and compatibility review here; README explicitly says runtime not tested unless user supplies evidence |
| Visual final assessment | WEB-01..07 | Images, glyphs, interaction and task-screen waiver review | Render all routes at skill widths 1440/1024/820/768/390/320; keyboard/reduced motion; report PASS/OPEN/ERROR honestly |

## Validation Sign-Off

- [x] Mỗi task có lệnh kiểm tra hoặc sử dụng bộ kiểm tra đã nêu trong ma trận.
- [x] Test bao phủ hành vi ở cấp dữ liệu, trình duyệt và script vòng đời.
- [x] Cả 10 ca Windows bắt buộc có bằng chứng đạt.
- [x] Typecheck và build đạt cho backend và frontend.
- [x] Báo cáo ghi đúng `OPEN`, `ERROR` và giới hạn runtime macOS.

## Validation Audit

| Ngày | Bằng chứng |
|---|---|
| 2026-11-19 | 58 frontend, 172 backend, 200 integration, 289 loadtest và 20 fixture script đạt. Trình duyệt kiểm chứng polling, quyền admin và năm route. Khoảng trống đánh giá thiết kế được giữ cho UAT cuối. |
| 2026-12-02 | 64 frontend, 172 backend, 200 integration, 289 loadtest, 26 test tài liệu/dữ liệu E2 và 8 ca đích script dev đạt. Chrome trên bản build và API thử riêng đạt 23/23 kiểm tra mua/đơn, 63/63 kiểm tra khách hàng, cùng luồng xem số liệu và reset admin. Bằng chứng Windows và WSL trước đó áp dụng cho các script phát hành hiện tại. |

Nghiệm thu Windows và kết quả từng route. [04-DEV-UAT.md](04-DEV-UAT.md) · [04-UI-UAT.md](04-UI-UAT.md)

## Validation Audit 2026-11-19

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
