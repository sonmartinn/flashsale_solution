---
status: testing
phase: 05-results-chart-readme-analysis
source: [05-VERIFICATION.md]
started: 2026-11-21T08:12:05Z
updated: 2026-11-21T08:12:05Z
---

## Current Test

number: 1
name: Chạy theo README từ bản clone sạch
expected: |
  Trên một bản clone dùng một lần có Docker, đi theo README đến ba kiểm tra nhanh.
  Trang chủ tải được, /api/health trả HTTP 200 với mongo và redis đều true, và đợt sale mẫu xuất hiện.
  Ghi hệ điều hành và bước cụ thể nếu có lỗi. Các bước smoke dùng để kiểm tra hướng dẫn, theo chính sách D-33 của dự án.
awaiting: user response

## Tests

### 1. Chạy theo README từ bản clone sạch
expected: |
  Làm theo README trên một clone dùng một lần có Docker. Xác nhận trang chủ tải được, /api/health trả HTTP 200 với mongo và redis đều true, và đợt sale mẫu xuất hiện.
  Ghi hệ điều hành và kết quả ba kiểm tra nhanh.
result: [pending]

### 2. Diễn tập runbook Redis V2 trước khi mở sale
expected: |
  Trong môi trường diễn tập được phép, giữ sale V2 đóng và xác nhận lượt mua đang chạy đã kết thúc.
  Đi theo quy trình check, fix khi báo LỆCH, rồi check lại. Lưu before, fix và after ở hồ sơ vận hành.
  Điều kiện cho phép mở lại là lần check cuối trả mã 0 và có dòng KHỚP cho đúng sale V2.
result: [pending]

## Summary

total: 2
passed: 0
issues: 0
pending: 2
skipped: 0
blocked: 0

## Gaps

[none yet]
