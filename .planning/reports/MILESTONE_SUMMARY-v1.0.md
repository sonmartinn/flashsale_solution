# Milestone v1.0 — Tổng kết dự án

**Ngày tạo:** 2026-12-19
**Mục đích:** Giúp thành viên mới nắm dự án và chuẩn bị báo cáo, demo

---

## 1. Tổng quan dự án

Đồ án môn Cơ sở dữ liệu phi quan hệ: **Nghiên cứu Redis và MongoDB trong xây dựng hệ thống flash sale chống bán quá số lượng, ứng dụng cho shop thời trang**. Sản phẩm gồm web flash sale (Express 5 + React 19) và bộ thí nghiệm tải.

API mua có ba cách xử lý tồn kho:

- **V0 ngây thơ:** đọc `remainingQty` rồi `$inc`. Dưới tải đồng thời sẽ bán quá.
- **V1 MongoDB nguyên tử:** `findOneAndUpdate({ remainingQty: { $gte: qty } }, { $inc })`. Có hoàn kho khi tạo đơn lỗi.
- **V2 Redis + Lua:** Lua kiểm tra kho và người mua rồi giữ kho trong một lần chạy nguyên tử. MongoDB vẫn là nguồn dữ liệu gốc.

**Giá trị cốt lõi:** dưới tải đồng thời, V1 và V2 luôn cho đúng `totalQty` đơn, mỗi người tối đa 1 đơn, còn V0 bán quá. Thí nghiệm E1 đã chứng minh điều này với số liệu chính thức.

**Người dùng:** nhóm sinh viên (demo, báo cáo) và giảng viên chấm. Nguồn yêu cầu duy nhất là `docs/SPECS.md`.

**Trạng thái:** v1.0 hoàn tất ngày 2026-12-02. Audit đạt 58/58 yêu cầu, 5/5 phase, 10/10 kết nối tích hợp, 7/7 luồng đầu cuối. Trạng thái audit là `tech_debt` (xem mục 6). Mã nguồn đóng băng ngày 6/12/2026. Báo cáo dự kiến 21–27/12/2026.

## 2. Kiến trúc và lựa chọn kỹ thuật

- **Hai loại NoSQL, hai vai trò:** Redis (key-value) giữ `stock:<saleId>` và tập `buyers:<saleId>` để xử lý nhanh. MongoDB (document) là nguồn gốc, lưu `attributes` linh hoạt theo loại hàng.
  - **Lý do:** đề tài cần thể hiện cả hai loại NoSQL. Khi Redis lệch thì sửa theo MongoDB (`reconcile --fix`).
- **Hạ tầng:** Docker Compose chỉ chạy MongoDB 7 (`127.0.0.1:27018`) và Redis 7.4 bật AOF `everysec` (`127.0.0.1:6379`).
  - **Lý do:** cổng 27017 là dịch vụ MongoDB có sẵn của Windows. Nối nhầm vẫn chạy nhưng sai dữ liệu. Không có mật khẩu nên chỉ bind 127.0.0.1. — Phase 1
- **Backend:** TypeScript 7 strict, ESM NodeNext, Express 5, Mongoose 9, ioredis 6. Lỗi nghiệp vụ ném `HttpError(status, message, code)` và JSON lỗi có `code` máy đọc được (`SOLD_OUT`, `ALREADY_BOUGHT`…). — Phase 1, 2
- **Server thoát sớm khi cấu hình sai:** thiếu `JWT_SECRET`, không nối được Mongo hoặc Redis, cổng bị chiếm đều in đúng một dòng `[LỖI]` tiếng Việt. — Phase 1
- **Chế độ test:** chỉ khi `NODE_ENV === "test"` (so sánh thô) mới nhận header `x-test-user`. `/api/health` trả `testMode` để script tải kiểm tra trước khi đo. `start:test` dùng `dotenv run -q --override -f .env.test`. — Phase 1
- **Một đường mua chung:** kiểm tra chung → `buyHandlers[mode]` → một hàm `createOrder`. Cache phần tĩnh của sale dùng chung cho V0/V1/V2, không bao giờ cache `remainingQty`, xóa khi reset.
  - **Lý do:** so sánh hiệu năng công bằng giữa các mode. — Phase 2
- **Không ghi log và không ghi `stock_movements` trong đường mua thành công.** Chỉ ghi khi bù trừ và reset. — Phase 2
- **Không dùng transaction ở V1:** MongoDB chạy standalone. Hoàn kho bằng `$inc` khi tạo đơn lỗi. — Phase 2
- **E1 và E3 dùng script Node riêng (`fetch` + `Promise.all`), E2 dùng autocannon với `setupRequest`.**
  - **Lý do:** autocannon `requests` phân phối user sai và unique index sẽ che lỗi của V0. — Phase 3
- **Frontend:** React 19, `react-router@^7` (v8 cần Node ≥22.22), Vite 8 có proxy `/api`, Recharts nạp lười. — Phase 4, 5

## 3. Các phase đã bàn giao

| Phase | Tên | Trạng thái | Tóm tắt |
|---|---|---|---|
| 01 | Nền tảng: hạ tầng, dữ liệu, xác thực | Hoàn tất (10 plan) | Docker Mongo/Redis, backend thoát sớm khi cấu hình sai, 5 model đủ index, seed/reset dùng chung, JWT và `x-test-user` |
| 02 | Luồng mua và API quản trị | Hoàn tất (5 plan) | `POST /sales/:id/buy?mode=v0\|v1\|v2`, hoàn kho V1/V2, API đọc theo mode, admin reset/stats, script `reconcile` |
| 03 | Thí nghiệm E1–E4 | Hoàn tất (6 plan) | Thư viện tải tự kiểm tra; CSV chính thức E1/E3 PASS, E2 60 dòng VALID, E4 PASS |
| 04 | Web app và script dev | Hoàn tất (9 plan) | Trang chủ, sale có đếm ngược và polling 2 giây, đăng nhập, đơn của tôi, admin; script start/stop PowerShell và Bash |
| 05 | Biểu đồ kết quả, README, phân tích | Hoàn tất (4 plan) | Trang `/ket-qua-thi-nghiem` có sáu biểu đồ, `docs/analysis.md`, runbook `docs/redis-recovery.md`, README cho bản clone sạch |

### Kết quả thí nghiệm chính (từ `docs/analysis.md`)

- **E1** (1.000 người, kho 100, 5 lượt mỗi mode): V0 vượt kho **899, 900, 594, 233, 739** đơn. V1 và V2 lượt nào cũng **100 đơn của 100 người**, tồn cuối 0.
- **E3** (một người gửi 10 yêu cầu đồng thời): V1 và V2 đều 1 thành công, 9 từ chối trùng, tồn cuối 99, không rò kho.
- **E2** (trung vị 5 lượt, V1 → V2):

| Giai đoạn | Kết nối | V1 req/s | V1 p50/p95 (ms) | V2 req/s | V2 p50/p95 (ms) |
|---|---:|---:|---:|---:|---:|
| Còn hàng | 100 | 812 | 120 / 156 | 1.561 | 60 / 94 |
| Còn hàng | 300 | 608 | 480 / 608 | 1.342 | 215 / 268 |
| Còn hàng | 500 | 1.068 | 435 / 607 | 1.853 | 240 / 321 |
| Hết hàng | 100 | 1.556 | 61 / 92 | 3.719 | 26 / 43 |
| Hết hàng | 300 | 1.740 | 165 / 223 | 4.045 | 65 / 113 |
| Hết hàng | 500 | 2.425 | 185 / 275 | 4.303 | 105 / 218 |

- **E4** (ngắt MongoDB khi đang bán V2): 408 đơn trên kho 1.000, Redis lệch 74 đơn vị theo hướng **bán thiếu** (không bán quá), `reconcile --fix` xong thì kiểm tra lại sạch.

Máy đo: Windows, i7-11370H, 8 CPU logic, 15,7 GiB RAM, Node 24.22.1, `maxPoolSize=100`. Tải và server chạy chung máy, nên số liệu chỉ để so sánh tương đối.

## 4. Mức bao phủ yêu cầu

Audit v1.0: **58/58 đạt**, Nyquist compliant cả 5 phase.

- ✅ **INFRA-01…06** — Compose, backend strict, thoát sớm, health, middleware lỗi, `maxPoolSize` tường minh
- ✅ **DATA-01…05** — 5 model và index, seed 1.000 user + admin + 6 sản phẩm, service reset dùng chung
- ✅ **AUTH-01…05** — đăng ký, JWT 7 ngày, `requireAuth`/`requireAdmin`, `x-test-user` ở chế độ test
- ✅ **READ-01…04** — sản phẩm, sale đang mở, `remaining` theo `sale.mode`, `/orders/me`
- ✅ **BUY-01…09** — đường mua chung, mã trả về thống nhất, V0/V1/V2, hoàn kho, smoke test Lua
- ✅ **ADMIN-01…03** — reset có `{ mode }`, stats, reconcile `--fix`
- ✅ **EXP-01…08** — thư viện tải, E1, E2, E3, E4
- ✅ **WEB-01…08** — toàn bộ giao diện, cả bốn mục "có thể cắt" đều đã làm
- ✅ **DEV-01…05** — start/stop PowerShell và Bash, `.gitattributes`, 10/10 ca Windows
- ✅ **DOC-01…05** — README, phân tích, đánh đổi và rủi ro, runbook Redis, lý do chọn hai NoSQL

## 5. Nhật ký quyết định chính

| ID / nguồn | Quyết định | Phase | Lý do |
|---|---|---|---|
| D-03 | `?mode=` lấy từ query, không chặn khi khác `sale.mode` | 02 | Script tải cần chọn mode độc lập. Đảm bảo đúng chỉ khi mọi lượt mua dùng đúng mode (WR-04, cần nêu trong báo cáo) |
| D-10 | Lỗi tạo đơn không phải E11000 thì kiểm tra `Order.exists` trước khi hoàn kho | 02 | Tránh hoàn dư khi ghi đơn mơ hồ; luôn nghiêng về bán thiếu |
| — | Đổi `sale.mode` qua reset (`POST /admin/sales/:id/reset { mode }`, CLI `--mode`) | 02 | SPECS không có cách đổi mode; cần cho demo |
| — | Script tải luôn reset qua API admin | 03 | Cache sale nằm trong tiến trình server, CLI không xóa được |
| — | E2 tự tính p95 nearest-rank từ `responseTime` | 03 | autocannon không có p95 |
| D-25 (sửa đổi) | E2 kết luận theo tính đúng, không theo tốc độ | 03 | Không dùng hiệu năng làm điều kiện PASS |
| D-29 (sửa đổi) | E4 chỉ chấp nhận lệch theo hướng bán thiếu, phải `reconcile --fix` và kiểm tra lại sạch | 03 | MongoDB là nguồn gốc |
| D-33 | Lượt đo chính thức do người dùng chạy và commit; smoke của agent không thay thế | 03 | Giữ nguồn gốc số liệu (E1–E3 ở `e07e0db`, E4 ở `8f08e3c`) |
| — | Giữ `autoResendUnfulfilledCommands: true` của ioredis | 02 | Chấp nhận ở UAT (WR-02), giới hạn ghi trong `docs/analysis.md` |
| — | Ghim `react-router@^7` | 04 | v8 phá `engines` của SPECS |
| — | Audit Chrome sáu kích thước cho trang kết quả | 05 | Nghiệm thu WEB-08 theo UI-SPEC |

## 6. Nợ kỹ thuật và mục để lại

**Rủi ro đã chấp nhận (đã ghi trong `docs/analysis.md`):**
- WR-01: ghi đơn MongoDB mơ hồ (timeout nhưng đã ghi) có thể làm hoàn kho sai lệch theo hướng bán thiếu.
- WR-02: ioredis có thể gửi lại `INCRBY`/`EVALSHA` sau khi kết nối lại.
- WR-04: trộn mode giữa hai kho làm mất bảo đảm đúng. Báo cáo phải nêu điều kiện "mọi lượt mua dùng đúng mode của đợt sale".

**Cảnh báo còn mở theo audit:**
- ~~WR-03: reset chồng với lượt mua đang chạy.~~ **Đã sửa sau khi đóng milestone** (PR #3, commit `6d8882e`, test `61541e6`).
- WR-06: reset lỗi sau khi đã đổi dữ liệu có thể để lại cache cũ.
- WR-07: E1 nhận số user vượt ngân sách cổng. Cấu hình chính thức 1.000 user không bị ảnh hưởng.
- Phase 01: test server lắng nghe trên mọi giao diện mạng, cảnh báo JWT ngắn, đợi tiến trình khi `taskkill` lỗi.
- Phase 04: ca Windows bổ sung W12 còn mở. Chưa chạy runtime trên macOS (chỉ có `bash -n` và WSL). Ảnh nguồn lớn, vài phát hiện bố cục.

**Bài học (RETROSPECTIVE):**
1. Kiểm tra `health.testMode` và dùng bản biên dịch khi đo; lưu bằng chứng reset trước mỗi lượt.
2. Ghi bằng chứng riêng theo nền tảng.
3. Giữ cảnh báo vận hành cùng mốc bàn giao để người trình diễn biết điều kiện áp dụng.

**Ngoài phạm vi:** thanh toán, giữ chỗ có hạn (V3), WebSocket, Redis Cluster, hàng đợi, nhiều sale song song, đóng gói app vào Docker, MongoDB transaction.

## 7. Bắt đầu

- **Chạy dự án:** làm theo `README.md`. Nhanh nhất là `scripts/start.ps1 -Seed` (Windows) hoặc `scripts/start.sh --seed`, dừng bằng `stop.ps1` / `stop.sh`. Cần Docker Desktop và Node ≥20.19 (đã thử trên Node 24).
- **Thư mục chính:**
  - `backend/src/` — server Express; `services/` (đường mua, reset), `lua/buy.lua`, `routes/`
  - `backend/scripts/` — `seed`, `reset`, `reconcile`
  - `frontend/src/` — trang React (`pages/SalePage.tsx`, trang admin, trang kết quả)
  - `loadtest/` — E1–E4, kết quả chính thức ở `loadtest/results/*.csv`
  - `docs/` — `SPECS.md`, `analysis.md`, `redis-recovery.md`, hình SVG
  - `scripts/` — start/stop
- **Kiểm tra:** `npm run typecheck`, `npm run build` và `npm test` trong `backend/` và `frontend/`. Một việc chỉ coi là xong khi `typecheck` đạt.
- **Đo lại thí nghiệm:** `npm run start:test` ở backend, rồi `npm run e1|e2|e3|e4` trong `loadtest/`. Không đo trên `dev`.
- **Đọc trước:** `docs/SPECS.md` → `docs/analysis.md` → `backend/src/lua/buy.lua` → `backend/src/services/purchase.service.ts` và `stock.service.ts`.

---

## Thống kê

- **Thời gian:** 2026-11-03 → 2026-12-02 (khoảng 1 tháng)
- **Phase:** 5/5 hoàn tất, 34/34 plan
- **Commit:** 301 commit trong `0b05dec..5900b73`; thêm 7 commit sau khi đóng milestone (lưu trữ, retrospective, sửa WR-03)
- **File thay đổi:** 367 file; mã ứng dụng và thí nghiệm khoảng 8.167 dòng trong 92 file TS/TSX/Lua
- **Người đóng góp:** Le Trung Son
