---
status: complete
phase: 05-results-chart-readme-analysis
source: [05-VERIFICATION.md]
started: 2026-11-21T08:12:05Z
updated: 2026-12-02T10:35:29.958Z
---

## Current Test

[testing complete]

## Tests

### 1. Chạy theo README từ bản clone sạch
expected: |
  Làm theo README trên một clone dùng một lần có Docker. Xác nhận trang chủ tải được, /api/health trả HTTP 200 với mongo và redis đều true, và đợt sale mẫu xuất hiện.
  Ghi hệ điều hành và kết quả ba kiểm tra nhanh.
result: pass
source: automated
evidence: |
  Ngày 2026-12-02 trên Windows build 26300, PowerShell 5.1 và Node.js 24.22.1. Clone sạch develop tại 544c3a7.
  Docker Compose báo cả hai dịch vụ khỏe. npm ci chạy từ cache cho backend, frontend và loadtest. Typecheck cả ba package và build backend/frontend đều đạt.
  npm run seed tạo sale V2 giá 449.500 ₫ với tồn kho 100. Hai dev server dùng cổng 5000 và 5173 của README.
  Trang chủ trả HTTP 200. /api/health trả HTTP 200, mongo=true và redis=true. Vite proxy trả đúng cùng payload.
  Chrome headless xác nhận trang chủ hiển thị Giày sneaker trắng, giá 449.500 ₫, còn 100 sản phẩm và liên kết trỏ đến đúng sale vừa seed.
  Lượt chạy truyền cấu hình qua biến môi trường thay cho bước tạo backend/.env. MongoDB dùng database riêng và Redis dùng DB 15 đã xác nhận trống trước khi seed.
  Ảnh và JSON kiểm tra lưu cục bộ tại .dev/uat05-readme-544c3a7/evidence-8c11593bca55/. Đã dọn dữ liệu test và trả Compose về trạng thái ban đầu.

### 2. Diễn tập runbook Redis V2 trước khi mở sale
expected: |
  Trong môi trường diễn tập được phép, giữ sale V2 đóng và xác nhận lượt mua đang chạy đã kết thúc.
  Đi theo quy trình check, fix khi báo LỆCH, rồi check lại. Lưu before, fix và after ở hồ sơ vận hành.
  Điều kiện cho phép mở lại là lần check cuối trả mã 0 và có dòng KHỚP cho đúng sale V2.
result: pass
source: automated
evidence: |
  Ngày 2026-12-02 trên Windows và Docker Compose, dùng MongoDB riêng và Redis DB 15 đã xác nhận trống.
  Sale V2 giả lập có trạng thái ended và thời điểm kết thúc đã qua. Không khởi động API mua trong môi trường diễn tập nên không có lượt mua đang xử lý.
  before trả mã 2 và LỆCH cho đúng sale V2, với tồn kho Redis 97 thay vì 99, thiếu một buyer và thừa một buyer.
  fix trả mã 0, đưa tồn kho lên 99, khôi phục đúng buyer từ đơn thành công và ghi một biến động reconcile_fix.
  after trả mã 0 và KHỚP cho đúng sale V2. Đối chiếu MongoDB xác nhận sale vẫn đóng và đơn hàng giữ nguyên.
  Ba đầu ra CLI và verification.json lưu cục bộ tại .dev/uat05-readme-544c3a7/redis-recovery-b664812bb6ed/. Đã dọn dữ liệu diễn tập và trả Compose về trạng thái ban đầu.

## Summary

total: 2
passed: 2
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

[none yet]
