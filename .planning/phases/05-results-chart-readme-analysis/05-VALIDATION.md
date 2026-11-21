---
phase: "05"
slug: "results-chart-readme-analysis"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-20"
---

# Phase 05 — Validation Strategy

Chiến lược kiểm tra cho bốn wave trong `05-01-PLAN.md` đến `05-04-PLAN.md`. Kết quả kiểm tra và bằng chứng nghiệm thu được ghi khi thực thi.

## Test Infrastructure

| Hạng mục | Công cụ hoặc lệnh |
|---|---|
| Test frontend | Node test runner qua `tsx`, theo cấu hình hiện có trong `frontend/package.json` |
| Kiểm tra nhanh | `npm.cmd --prefix frontend test` |
| Kiểm tra đầy đủ | Chạy `npm.cmd --prefix frontend run typecheck`, `npm.cmd --prefix frontend test` và `npm.cmd --prefix frontend run build` |
| Kiểm tra backend | Chạy `npm.cmd --prefix backend run typecheck` và `npm.cmd --prefix backend run build` ở cổng cuối phase |
| Tài liệu và biểu đồ tĩnh | `node --test scripts/test/e2-artifacts.test.mjs`, `node scripts/generate-e2-artifacts.mjs --check` và `node --test scripts/test/docs.test.mjs` |
| Trình duyệt | `node scripts/test/ui-browser/results-audit.mjs` kiểm tra bản build trên Chrome đã có sẵn |
| Mục tiêu phản hồi | Dưới 30 giây cho mỗi kiểm tra tập trung. Ghi thời gian thực khi thực thi. |

Dùng `npm` trong Bash. Trong PowerShell 5.1, chạy riêng từng lệnh và kiểm tra mã thoát. Các kiểm tra tự động dùng dữ liệu đã commit hoặc fixture và tránh truy cập `backend/.env`.

## Sampling Rate

- Sau mỗi task, chạy kiểm tra hẹp cho hành vi vừa thay đổi.
- Cuối mỗi wave, chạy tập kiểm tra của gói có thay đổi. Khi làm trang kết quả, kiểm tra cả route và gói nạp lười sau build.
- Trước `$gsd-verify-work`, kiểm tra toàn bộ lệnh typecheck, build và test nêu trên. Ghi bằng chứng kiểm tra tài liệu và giao diện.

## Per-Task Verification Map

| Task | Wave | Yêu cầu | Mã rủi ro | Bằng chứng dự kiến | Trạng thái |
|---|---|---|---|---|---|
| 05-01-01 | 1 | DOC-02 | T-05-01 | Test và `--check` xác nhận trung vị từng chỉ số, đủ 12 nhóm và cùng dữ liệu cho bảng, SVG và aggregate frontend. | Đạt |
| 05-01-02 | 1 | DOC-02, DOC-03, DOC-05 | T-05-02, T-05-03 | Đối chiếu số liệu E1–E4, phương pháp đo, WR-01/02/04 và lựa chọn mô hình. Typecheck và build frontend. | Đạt |
| 05-02-01 | 2 | DOC-04 | T-05-04, T-05-05 | Test tài liệu đối chiếu lệnh, ví dụ đầu ra, mã thoát, trình tự kiểm tra–sửa–kiểm tra lại và điều kiện mở bán. | Đạt tự động, chờ UAT runbook |
| 05-02-02 | 2 | DOC-01 | T-05-06 | Test tài liệu đối chiếu lệnh, đích liên kết và bằng chứng Windows/macOS. | Đạt tự động, chờ UAT clone sạch |
| 05-03-01 | 3 | WEB-08 | T-05-07, T-05-08, T-05-09 | Suite frontend chạy ca về aggregate và hợp đồng trang. Typecheck, build và kiểm tra chunk nạp lười. | Đạt |
| 05-03-02 | 3 | WEB-08 | T-05-SC | Kiểm tra danh tính gói, metadata đúng phiên bản và diff manifest. Chủ dự án phê duyệt trước khi cài. | Đạt, đã duyệt |
| 05-04-01 | 4 | WEB-08 | T-05-10, T-05-SC | Kiểm tra phê duyệt, phiên bản đã cài, pin trong manifest và lockfile. Smoke Chrome xác nhận biểu đồ đầu tiên và đường nạp lười. | Đạt |
| 05-04-02 | 4 | WEB-08 | T-05-11, T-05-12 | Audit Chrome kiểm tra sáu biểu đồ, sáu kích thước, bàn phím, trạng thái tải/lỗi và cuộn ngang. Chạy bộ kiểm tra hồi quy và typecheck/build. | Đạt |

## Wave 0 Requirements

- [x] Giao task 05-01-01 tạo kiểm tra aggregate E2, bảng và SVG trước khi chạy các lệnh đối chiếu.
- [x] Giao task 05-02-01 tạo test tài liệu, 05-03-01 tạo test frontend và 05-04-01 tạo script audit Chrome trước những bước dùng các tệp này.
- [x] Thực thi các task trên và ghi nhận kết quả kiểm tra.

## Manual-Only Verifications

| Hành vi | Yêu cầu | Cách kiểm tra |
|---|---|---|
| Làm theo README từ bản clone sạch | DOC-01 | Người dùng đi qua các bước, mở trang chủ, kiểm tra `/api/health` và xác nhận sale mẫu. Ghi rõ bằng chứng theo hệ điều hành. |
| Diễn tập trước khi mở lại sale V2 | DOC-04 | Trên môi trường diễn tập được phép, xác nhận sale đã đóng và lượt mua đang chạy đã kết thúc. Kiểm tra, sửa và kiểm tra lại theo runbook. |

Chủ dự án chọn audit Chrome làm cổng WEB-08 ngày 2026-11-21. Ca liên kết chân trang, hai giai đoạn và bảng trên màn hình hẹp đã đạt ở cổng này.

Hình báo cáo độc lập đã được mở trong Chromium và kiểm tra trực quan. Sáu ô hiển thị nhãn giai đoạn, đơn vị và cả ba mức kết nối. Chú giải cách nhãn trục 7 px ở mỗi ô. Bằng chứng tại `.taste-skill/results-audit/report-svg.png`.

## Validation Sign-Off

- [x] Mỗi task có lệnh `<automated>` và điều kiện thất bại quan sát được.
- [x] Kiểm tra tập trung chạy ngoài chế độ watch.
- [x] Ghi kết quả tự động và tách các bước cần xác nhận UAT.
- [x] Đối chiếu toàn bộ cổng tự động với bằng chứng thực thi.

**Kết quả tự động** Đạt ngày 2026-11-21. Hai ca UAT vẫn chờ xác nhận.

## Validation Audit 2026-11-21

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
