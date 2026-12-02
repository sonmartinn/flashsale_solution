---
phase: 05-results-chart-readme-analysis
reviewed: 2026-11-21
depth: standard
files_reviewed: 18
files_reviewed_list:
  - .gitattributes
  - README.md
  - docs/analysis.md
  - docs/images/e2-v1-v2.svg
  - docs/redis-recovery.md
  - frontend/package.json
  - frontend/package-lock.json
  - frontend/src/App.tsx
  - frontend/src/components/Layout.tsx
  - frontend/src/data/e2-results.ts
  - frontend/src/pages/ResultsPage.tsx
  - frontend/src/services/results-state.ts
  - frontend/src/styles/app.css
  - frontend/test/results-page.test.ts
  - scripts/generate-e2-artifacts.mjs
  - scripts/test/docs.test.mjs
  - scripts/test/e2-artifacts.test.mjs
  - scripts/test/ui-browser/results-audit.mjs
findings:
  critical: 0
  warning: 2
  info: 0
  total: 2
status: issues_found
---

# Phase 05 — Rà soát mã và tài liệu

Rà soát theo thay đổi của Phase 05, tập trung vào luồng từ CSV đến tài liệu và giao diện, phiên bản package, điều hướng lazy, vùng cuộn bảng và cách dọn phiên Chrome.

### WR-01: README cần chỉ cách dừng server đã khởi động thủ công

Mục chạy thí nghiệm chỉ dẫn dùng `stop.ps1` hoặc `stop.sh`. Script chỉ quản lý tiến trình do script khởi động, nên server được mở trực tiếp bằng `npm run dev` có thể vẫn chiếm cổng khi chạy `start:test`.

Đã sửa ở `cf9105e`. README hướng dẫn Ctrl+C trong hai terminal nếu khởi động thủ công và giữ các lệnh dừng riêng cho đường khởi động nhanh. Kiểm tra tài liệu xác nhận cả hai đường dẫn xuất hiện trước `start:test`.

### WR-02: Chú giải SVG báo cáo nằm quá sát nhãn trục

Ở hình độc lập, chú giải nằm giữa hàng tick và nhãn “Kết nối”, khiến hai loại nhãn khó đọc khi nhìn từng ô. Commit `07a7a0f` dời chú giải xuống dưới nhãn trục. Kiểm tra Chromium xác nhận khoảng cách 7 px ở cả sáu ô và `--check` xác nhận hình khớp đầu ra bộ sinh.
