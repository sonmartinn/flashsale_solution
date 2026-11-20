---
phase: "05"
slug: "results-chart-readme-analysis"
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-11-20"
---

# Phase 05 — Validation Strategy

Đối chiếu với `05-RESEARCH.md` và cập nhật mã task, wave và mã rủi ro khi duyệt `PLAN.md`.

## Test Infrastructure

| Hạng mục | Công cụ hoặc lệnh |
|---|---|
| Test frontend | Node test runner qua `tsx`, theo cấu hình hiện có trong `frontend/package.json` |
| Kiểm tra nhanh | `npm.cmd --prefix frontend test` |
| Kiểm tra đầy đủ | Chạy `npm.cmd --prefix frontend run typecheck`, `npm.cmd --prefix frontend test` và `npm.cmd --prefix frontend run build` |
| Kiểm tra backend | Chạy `npm.cmd --prefix backend run typecheck` và `npm.cmd --prefix backend run build` ở cổng cuối phase |
| Tài liệu và biểu đồ tĩnh | Đối chiếu với lệnh trong các `package.json`, CSV chính thức và tệp đích của liên kết |
| Mục tiêu phản hồi | Dưới 30 giây cho mỗi kiểm tra tập trung. Ghi thời gian thực khi thực thi. |

Dùng `npm` trong Bash. Trong PowerShell 5.1, chạy riêng từng lệnh và kiểm tra mã thoát. Các kiểm tra tự động dùng dữ liệu đã commit hoặc fixture và tránh truy cập `backend/.env`.

## Sampling Rate

- Sau mỗi task, chạy kiểm tra hẹp cho hành vi vừa thay đổi.
- Cuối mỗi wave, chạy tập kiểm tra của gói có thay đổi. Khi làm trang kết quả, kiểm tra cả route và gói nạp lười sau build.
- Trước `$gsd-verify-work`, kiểm tra toàn bộ lệnh typecheck, build và test nêu trên. Ghi bằng chứng kiểm tra tài liệu và giao diện.

## Per-Task Verification Map

| Task | Plan / Wave | Yêu cầu | Bằng chứng dự kiến | Trạng thái |
|---|---|---|---|---|
| Chờ PLAN | Chờ PLAN | DOC-01 | Đối chiếu lệnh, đích liên kết và trạng thái nghiệm thu macOS. Người dùng làm thử từ bản clone sạch. | Chờ |
| Chờ PLAN | Chờ PLAN | DOC-02 | Tái tính trung vị từng chỉ số cho 12 nhóm E2 và đối chiếu bảng, hình cùng số liệu E1, E3, E4. Kiểm tra phương pháp đo và chú thích hình. | Chờ |
| Chờ PLAN | Chờ PLAN | DOC-03, DOC-05 | Đối chiếu các đánh đổi và WR-01, WR-02, WR-04 với SPECS và mã hiện tại. Kiểm tra lập luận chọn mô hình dữ liệu. | Chờ |
| Chờ PLAN | Chờ PLAN | DOC-04 | So sánh lệnh, ví dụ đầu ra và mã thoát trong runbook với hợp đồng CLI. Xác minh điều kiện giữ sale đóng nếu còn lệch. | Chờ |
| Chờ PLAN | Chờ PLAN | WEB-08 | Kiểm tra tổng hợp E2, `npm.cmd --prefix frontend test`, typecheck và build. Kiểm tra trang thực tế từ liên kết chân trang. | Chờ |

## Wave 0 Requirements

- [ ] Chốt lệnh kiểm tra tổng hợp E2 và cách đối chiếu bảng, hình báo cáo với cùng CSV.
- [ ] Chốt kiểm tra nhanh cho tài liệu và danh sách kiểm tra trình duyệt trong các plan.

## Manual-Only Verifications

| Hành vi | Yêu cầu | Cách kiểm tra |
|---|---|---|
| Làm theo README từ bản clone sạch | DOC-01 | Người dùng đi qua các bước, mở trang chủ, kiểm tra `/api/health` và xác nhận sale mẫu. Ghi rõ bằng chứng theo hệ điều hành. |
| Đọc được hình báo cáo độc lập | DOC-02 | Mở hình từ tài liệu và kiểm tra nhãn giai đoạn, đơn vị, các mức kết nối và độ rõ khi đưa vào báo cáo. |
| Diễn tập trước khi mở lại sale V2 | DOC-04 | Trên môi trường diễn tập được phép, xác nhận sale đã đóng và lượt mua đang chạy đã kết thúc. Kiểm tra, sửa và kiểm tra lại theo runbook. |
| Tìm, đọc và thao tác với trang kết quả | WEB-08 | Đi qua liên kết chân trang, kiểm tra hai giai đoạn và nút «Xem số liệu» bằng bàn phím và trên màn hình hẹp. |

## Validation Sign-Off

- [ ] Mỗi task có lệnh `<automated>` hoặc xác định phụ thuộc Wave 0.
- [ ] Kiểm tra tập trung chạy ngoài chế độ watch.
- [ ] Ghi kết quả tự động và bằng chứng kiểm tra thủ công.
- [ ] Đặt `nyquist_compliant: true` sau khi đủ bằng chứng.

**Approval** pending
