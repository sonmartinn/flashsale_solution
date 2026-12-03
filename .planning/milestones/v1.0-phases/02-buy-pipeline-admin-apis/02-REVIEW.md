---
phase: 02-buy-pipeline-admin-apis
reviewed: 2026-12-03T10:48:59Z
depth: standard
files_reviewed: 10
files_reviewed_list:
  - README.md
  - backend/scripts/reset.ts
  - backend/src/controllers/sale.controller.ts
  - backend/src/routes/index.ts
  - backend/src/services/purchase.service.ts
  - backend/src/services/sale-admin.service.ts
  - backend/src/services/sale-operation-gate.ts
  - backend/src/utils/http-error.ts
  - backend/test/sale-reset-race.test.ts
  - backend/test/integration/admin.test.ts
findings:
  critical: 0
  warning: 2
  info: 0
  total: 2
  necessity: 0
status: issues_found
---

# Phase 02: Code Review Report

**Reviewed:** 2026-12-03T10:48:59Z

**Depth:** standard

**Files Reviewed:** 10

**Status:** issues_found

## Summary

Rà soát lại Phase 02 sau PR #3, trên phần mã và hướng dẫn reset thay đổi giữa `origin/main` (`7461920`) và `HEAD` (`ccc155c`), bao gồm cập nhật chưa commit ở `backend/test/integration/admin.test.ts`. Có 0 BLOCKER và 2 WARNING, gồm WR-06 còn mở và WR-08 mới. WR-07 về giới hạn cổng E1 nằm ngoài lần rà soát này. Ba rủi ro WR-01, WR-02 và WR-04 đã được chấp nhận trong UAT. Đã đọc rubric necessity và ghi nhận 0 phát hiện thuộc nhóm này.

WR-03 đã được khắc phục trong phạm vi một backend dùng một phiên bản ứng dụng API. Router truyền cùng một cổng điều phối cho hai service (`backend/src/routes/index.ts:21-26`). Endpoint mua và service reset chuẩn hóa ObjectId trước khi vào cổng (`backend/src/controllers/sale.controller.ts:66-69`, `backend/src/services/sale-admin.service.ts:84-98`). Cổng chặn lượt mua mới và reset trùng trước khi chờ các lượt mua đang xử lý (`backend/src/services/sale-operation-gate.ts:18-51`). Lượt mua giữ chỗ từ bước đọc cache đến khi ghi đơn, bù kho và ghi nhật ký kết thúc (`backend/src/services/purchase.service.ts:163-189,227-246`). Reset thành công xóa cache trước khi cổng mở lại. Khi dùng CLI, README và thông báo lệnh yêu cầu dừng backend (`README.md:61-65`, `backend/scripts/reset.ts:13-16,52-59`).

Kết quả do tiến trình điều phối cung cấp gồm 179/179 kiểm thử đơn vị, 205/205 kiểm thử tích hợp, typecheck cả ba gói và build backend/frontend đạt. Năm ca tích hợp WR-03 trên MongoDB và Redis thật giữ lượt mua tại bước ghi đơn ở cả ba mode, hoặc giữ nhánh E11000 khi ghi nhật ký hoàn kho ở V1/V2 (`backend/test/integration/admin.test.ts:370-480`).

## Narrative Findings (AI reviewer)

## Warnings

### WR-06: Reset lỗi ở bước cuối để cache giữ trạng thái cũ dù dữ liệu đợt sale đã đổi

**Classification:** WARNING

**File:** `C:/Dữ liệu của ổ D/Vo Chep Bai/CSDL phi quan he/flashsale/backend/src/services/sale-admin.service.ts:112-140`

**Issue:** Reset vẫn chỉ gọi `onSaleReset` sau khi tất cả bước ghi thành công. Nếu một đợt `ended` đã có trong cache và lần ghi nhật ký lỗi sau khi đổi trạng thái MongoDB và nạp lại Redis, API trả 500 rồi cổng mở lại. Đường mua tiếp tục thấy `ended` trong cache không TTL dù API stats đọc trạng thái `active` từ MongoDB. Ca reset lỗi hiện dùng đợt đang active nên kiểm tra được cổng mở lại nhưng chưa phân biệt được hai trạng thái (`backend/test/sale-reset-race.test.ts:283-295`).

**Fix:** Đặt invalidate vào `finally` bao quanh phần ghi reset, ngay sau bước đọc và kiểm tra đợt sale. Giữ lỗi gốc và xóa cache trước khi nhả cổng. Kiểm thử với đợt `ended` đã được cache và lỗi tại bước ghi nhật ký reset.

### WR-08: Reset vẫn có thể chạy sau khi yêu cầu hết hạn trong lúc chờ lượt mua cũ

**Classification:** WARNING

**File:** `C:/Dữ liệu của ổ D/Vo Chep Bai/CSDL phi quan he/flashsale/backend/src/services/sale-operation-gate.ts:41-51`, `backend/src/controllers/admin.controller.ts:73-78`

**Issue:** Cổng chờ các lượt mua cũ mà thiếu hạn chờ và tín hiệu đóng kết nối HTTP. Bộ đo tự hủy yêu cầu sau 10 giây (`loadtest/lib/admin.ts:9,127-136`). Nếu một lượt mua vẫn đang đợi MongoDB hoặc Redis khi hết hạn đó, yêu cầu khôi phục cấu hình gốc trong `closeSession` nhận 409 trong lúc reset đầu còn giữ cổng. Khi lượt mua kết thúc, reset đầu vẫn chạy và có thể xóa đơn, đặt mode hoặc tổng kho thí nghiệm sau khi phiên đã báo lỗi (`loadtest/lib/session.ts:80-86,92-103`). Trong trường hợp Redis đã kết nối nhưng ngừng trả lời, cấu hình `connectTimeout` và `maxRetriesPerRequest` không giới hạn thời gian chờ phản hồi trên socket đang mở (`backend/src/config/redis.ts:13-18,41-44`). Cả reset trùng lẫn lượt mua mới có thể tiếp tục gặp 409 trong thời gian đó.

**Fix:** Đặt hạn riêng cho giai đoạn chờ trước khi ghi, ngắn hơn hạn của bộ đo, và hủy lần chờ khi phản hồi HTTP đóng. Nếu hết hạn hoặc bị hủy ở giai đoạn này, bỏ trạng thái reset và giữ bộ đếm của các lượt mua còn chạy để lần reset tiếp theo vẫn chờ đủ. Kiểm tra tín hiệu lần cuối trước bước ghi đầu tiên. Sau khi đã bắt đầu ghi, giữ cổng tới khi các thao tác reset kết thúc. Kiểm thử bằng cách giữ một lượt mua, cho yêu cầu reset hết hạn trong lúc chờ, rồi xác nhận yêu cầu cũ không ghi gì khi lượt mua được nhả.

## Lịch sử rà soát ngày 12-11-2026

**Reviewed:** 2026-11-12T04:13:18Z

**Depth:** standard

**Files Reviewed:** 39

**Status:** issues_found

### Tóm tắt đợt rà soát trước

Rà soát nguồn theo `docs/SPECS.md`, đối chiếu PLAN/SUMMARY/CONTEXT, review và disposition cũ, UAT, PROJECT và STATE. Có ba WARNING: một vấn đề cũ WR-03 và hai vấn đề lần đầu được ghi trong báo cáo Phase 02 là WR-06/WR-07. Hai vấn đề sau đã được phát hiện trong review Phase 01 tại commit `e382cbb`; lần này kiểm tra lại các dòng nguồn liên quan, không coi chúng là hai regression mới.

**Phạm vi dự phòng:** các SUMMARY Phase 02 không đổi từ commit review trước `3eed0d6024c3df89dfc84daa1775f95cea2e62f6`. Lệnh chuẩn `node .claude/gsd-core/bin/gsd-tools.cjs check evaluation-scope --phase 02 --since 3eed0d6024c3df89dfc84daa1775f95cea2e62f6 --raw` trả `status: degraded`, `reason: no-task-commits-since`, `source: phase-range`, gồm 45 đường dẫn có cả harness Phase 03. Loại lockfile, README thuần tài liệu và bốn file trong results, còn 39 file trên; không tự chọn khoảng commit khác. Không có file bị gitignore; không có structural pre-pass hoặc external reviewer lane.

Review Phase 01 tại `e382cbb` đã đọc tập 66 file bao trùm phạm vi hiện tại; nguồn trong phạm vi không đổi từ commit đó. Dùng kết quả này làm bằng chứng bổ trợ và đọc lại mã hiện tại, nhất là admin reset, cache, compensation và các điểm gọi harness. Kết quả backend typecheck/build đạt, unit 172/172 và integration 200/200 do orchestrator cung cấp chỉ là ngữ cảnh; lần review này không chạy lại test, dịch vụ hay phép đo. Không sửa nguồn, không đọc file env bí mật hoặc worktree cũ.

**Rủi ro đã chấp nhận:** `02-UAT.md` hoàn tất, tests 1–3 đều pass; PROJECT và STATE xác nhận giữ WR-01 (ghi đơn mơ hồ), WR-02 (ioredis gửi lại lệnh không idempotent) và WR-04 (trộn mode qua hai kho). Không mở lại hay tính ba mục đó thành lỗi mới; Phase 05 vẫn phải ghi giới hạn này, gồm điều kiện mọi lượt mua dùng đúng mode của đợt sale và cân nhắc WR-02 trước E4. V0 bán quá, V0 không bù kho và việc không dùng transaction là thiết kế chủ ý.

Đã đọc rubric necessity; không có phát hiện necessity được giữ lại.

### Các cảnh báo đã ghi nhận

#### WR-03: Reset and refunds are not fenced against in-flight buys, so a reset can start the next run already oversold

**Classification:** WARNING

**File:** `C:/Dữ liệu của ổ D/Vo Chep Bai/CSDL phi quan he/flashsale/backend/src/services/sale-admin.service.ts:102-130`; bù kho ở `backend/src/services/purchase.service.ts:104-118`.

**Issue:** Vấn đề cũ còn tồn tại, khác ba rủi ro đã được UAT chấp nhận. Reset lần lượt đặt kho MongoDB, xóa đơn và đặt lại Redis, không chặn lượt mua đang xử lý. Một lượt V2 đã chạy Lua nhưng ghi đơn sau `Order.deleteMany` để lại đơn ngoài số kho vừa nạp; hoàn kho V1/V2 đến sau reset có thể nâng kho mới lên `totalQty + 1`. Hoàn tất request ở client không chứng minh server đã xử lý xong khi client timeout. Harness hiện kiểm tra stats sau reset (`loadtest/lib/session.ts:85-91`), nhưng snapshot đó không chặn thao tác cũ đến muộn; kết thúc phiên còn gọi reset (`:97-101`).

**Fix:** Đồng bộ reset với đường mua theo từng sale: khi reset bắt đầu, ngăn lượt mua mới và từ chối hoặc đợi các lượt đang xử lý kết thúc trước khi ghi dữ liệu; giải phóng trạng thái trong `finally`. Nếu giữ giới hạn vận hành chỉ reset khi không có lượt mua, phải có cách xác nhận server đã hết lượt đang xử lý, đặc biệt sau timeout. Kiểm tra bằng lượt mua được giữ tại bước ghi đơn/bù kho rồi gọi reset; không cần chạy phép đo tải.

#### WR-06: Reset lỗi ở bước cuối để cache giữ trạng thái cũ dù dữ liệu đợt sale đã đổi

**Classification:** WARNING

**File:** `C:/Dữ liệu của ổ D/Vo Chep Bai/CSDL phi quan he/flashsale/backend/src/services/sale-admin.service.ts:102-130`; cache ở `backend/src/services/sale-cache.ts:25-36`, wiring ở `backend/src/routes/index.ts:21-24`.

**Issue:** Sau khi FlashSale đã đổi, bất kỳ lỗi nào ở xóa đơn, Redis hoặc ghi StockMovement đều thoát trước `onSaleReset` dòng 130. Ví dụ một sale ended đã được cache: reset đặt MongoDB thành active và nạp kho xong, nhưng ghi nhật ký reset thất bại; API trả 500, các API đọc mới thấy active, còn đường mua tiếp tục từ chối vì cache ended. Cache không TTL nên sai lệch không tự hết. Không cần có lượt mua đồng thời để tái hiện; đây là nhánh lỗi riêng với WR-03. Tương ứng Phase 01 WR-05.

**Fix:** Bảo đảm invalidate sau khi đã bắt đầu thao tác có thể thay đổi FlashSale, kể cả khi bước ghi hoặc bước sau báo lỗi; có thể dùng `try/finally` bao quanh các bước ghi. Giữ nguyên việc trả lỗi reset cho caller và yêu cầu reset khi server không còn lượt mua. Thêm ca làm `StockMovement.create` thất bại sau cập nhật, rồi xác nhận lần mua tiếp theo đọc lại sale hiện tại.

#### WR-07: E1 nhận số user lớn hơn ngân sách cổng nên luôn chờ rồi INVALID trước khi bắn

**Classification:** WARNING

**File:** `C:/Dữ liệu của ổ D/Vo Chep Bai/CSDL phi quan he/flashsale/loadtest/lib/config.ts:81-84,179-184`; guard ở `loadtest/lib/ports.ts:14-16,90-98`; caller ở `loadtest/scenarios/e1-correctness.ts:114-120,240-254`.

**Issue:** Parser nhận tới 100000 user, trong khi E1 truyền toàn bộ `cfg.users` vào guard có ngân sách cố định 10000. Với `--users 10001 --stock 100`, nếu netstat hoạt động thì ngay cả TIME_WAIT bằng 0, điều kiện cho phép chạy vẫn không thể thỏa. Harness chờ 180 giây rồi INVALID mà không gửi request. Lúc này phiên đã mở và CSV cũ đã bị ghi đè (`loadtest/lib/session.ts:63-64`); `finally` còn reset sale. Đầu vào không thể chạy đáng lẽ phải bị từ chối trước các tác động đó. Tương ứng Phase 01 WR-06; nằm trong báo cáo này vì phạm vi dự phòng chứa harness Phase 03.

**Fix:** Dùng chung giới hạn ngân sách cho parser E1 và từ chối `users > PORT_BUDGET` trước `openSession`; guard cũng nên báo ngay khi `planned > budget`. Nếu cần hỗ trợ mức lớn hơn, cho phép ngân sách cấu hình nhất quán thay vì chờ một điều kiện không thể đạt. Kiểm tra biên 10000/10001 và guard bằng đồng hồ giả, không bắn tải.

### Dấu vết các phát hiện trước

Giữ nguyên ID/tiêu đề WR-03; dành WR-01/WR-02/WR-04 cho các rủi ro đã chấp nhận. Không sửa `02-REVIEW-DISPOSITION.md` trong lần review này; các dòng `open` cũ của file đó cần được đọc cùng UAT/PROJECT/STATE mới hơn.

WR-05 cũ không được tính lại: ví dụ trước cần dữ liệu sale bị sửa hỏng ngoài các writer hiện có để gây CastError/ValidationError ở Order.create; chưa chứng minh được trigger trong luồng đầu vào được hỗ trợ. Điều này không xác nhận mã đã sửa. IN-01..IN-06 cũ cũng không được tính lại: không chứng minh tác động hiện tại đủ để giữ thành phát hiện; riêng singleton HttpError (IN-03) là quyết định đã ghi trong PROJECT, và perUserLimit bằng 1 (IN-05) là yêu cầu SPECS. Không dùng giả định về middleware tương lai hoặc consumer quên bước khởi tạo bắt buộc để bổ sung lỗi mới.

---

_Reviewed: 2026-11-12T04:13:18Z_

_Reviewer: Codex (gsd-code-reviewer)_

_Depth: standard_
