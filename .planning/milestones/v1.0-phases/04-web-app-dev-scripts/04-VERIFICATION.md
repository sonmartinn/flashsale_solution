---
phase: 04-web-app-dev-scripts
verified: 2026-12-02T09:40:00Z
status: passed
score: 6/6 verification groups verified
behavior_unverified: 0
overrides_applied: 0
covered_files:
  - .gitattributes
  - .gitignore
  - .planning/phases/04-web-app-dev-scripts/04-01-PLAN.md
  - .planning/phases/04-web-app-dev-scripts/04-01-SUMMARY.md
  - .planning/phases/04-web-app-dev-scripts/04-02-PLAN.md
  - .planning/phases/04-web-app-dev-scripts/04-02-SUMMARY.md
  - .planning/phases/04-web-app-dev-scripts/04-03-PLAN.md
  - .planning/phases/04-web-app-dev-scripts/04-03-SUMMARY.md
  - .planning/phases/04-web-app-dev-scripts/04-04-PLAN.md
  - .planning/phases/04-web-app-dev-scripts/04-04-SUMMARY.md
  - .planning/phases/04-web-app-dev-scripts/04-05-PLAN.md
  - .planning/phases/04-web-app-dev-scripts/04-05-SUMMARY.md
  - .planning/phases/04-web-app-dev-scripts/04-06-PLAN.md
  - .planning/phases/04-web-app-dev-scripts/04-06-SUMMARY.md
  - .planning/phases/04-web-app-dev-scripts/04-07-PLAN.md
  - .planning/phases/04-web-app-dev-scripts/04-07-SUMMARY.md
  - .planning/phases/04-web-app-dev-scripts/04-08-PLAN.md
  - .planning/phases/04-web-app-dev-scripts/04-08-SUMMARY.md
  - .planning/phases/04-web-app-dev-scripts/04-09-PLAN.md
  - .planning/phases/04-web-app-dev-scripts/04-09-SUMMARY.md
  - .planning/phases/04-web-app-dev-scripts/04-DEV-UAT.md
  - .planning/phases/04-web-app-dev-scripts/04-REVIEW-DISPOSITION.md
  - .planning/phases/04-web-app-dev-scripts/04-REVIEW.md
  - .planning/phases/04-web-app-dev-scripts/04-SECURITY.md
  - .planning/phases/04-web-app-dev-scripts/04-UAT.md
  - .planning/phases/04-web-app-dev-scripts/04-UI-REVIEW.md
  - .planning/phases/04-web-app-dev-scripts/04-UI-SPEC.md
  - .planning/phases/04-web-app-dev-scripts/04-UI-UAT.md
  - .planning/phases/04-web-app-dev-scripts/04-VALIDATION.md
  - README.md
  - backend/package.json
  - backend/src/controllers/admin.controller.ts
  - backend/src/controllers/order.controller.ts
  - backend/src/routes/admin.routes.ts
  - backend/src/routes/index.ts
  - backend/src/routes/order.routes.ts
  - backend/src/routes/sale.routes.ts
  - backend/src/services/catalog.service.ts
  - docker-compose.yml
  - docs/SPECS.md
  - frontend/ASSETS.md
  - frontend/DESIGN.md
  - frontend/index.html
  - frontend/package-lock.json
  - frontend/package.json
  - frontend/public/assets/fonts/BeVietnamPro-Medium.ttf
  - frontend/public/assets/fonts/BeVietnamPro-OFL.txt
  - frontend/public/assets/fonts/BeVietnamPro-Regular.ttf
  - frontend/public/assets/fonts/fonts.css
  - frontend/public/credits.html
  - frontend/public/images/products/ao-khoac-gio.jpg
  - frontend/public/images/products/ao-thun-cotton-basic.jpg
  - frontend/public/images/products/giay-sneaker-trang.jpg
  - frontend/public/images/products/quan-jeans-slim-fit.jpg
  - frontend/public/images/products/tui-tote-canvas.jpg
  - frontend/public/images/products/vay-hoa-midi.jpg
  - frontend/src/App.tsx
  - frontend/src/auth/AuthProvider.tsx
  - frontend/src/components/Layout.tsx
  - frontend/src/components/ProtectedRoute.tsx
  - frontend/src/hooks/usePolling.ts
  - frontend/src/main.tsx
  - frontend/src/pages/AdminPage.tsx
  - frontend/src/pages/HomePage.tsx
  - frontend/src/pages/LoginPage.tsx
  - frontend/src/pages/OrdersPage.tsx
  - frontend/src/pages/SalePage.tsx
  - frontend/src/services/admin-state.ts
  - frontend/src/services/admin.ts
  - frontend/src/services/api.ts
  - frontend/src/services/auth.ts
  - frontend/src/services/catalog.ts
  - frontend/src/services/orders.ts
  - frontend/src/services/polling.ts
  - frontend/src/services/sale-state.ts
  - frontend/src/services/types.ts
  - frontend/src/styles/app.css
  - frontend/test/admin-state.test.ts
  - frontend/test/api.test.ts
  - frontend/test/assets.test.ts
  - frontend/test/auth.test.ts
  - frontend/test/polling.test.ts
  - frontend/test/sale-state.test.ts
  - frontend/tsconfig.app.json
  - frontend/vite.config.ts
  - scripts/README.md
  - scripts/dev-common.ps1
  - scripts/dev-common.sh
  - scripts/dev-runner.ps1
  - scripts/start.ps1
  - scripts/start.sh
  - scripts/stop.ps1
  - scripts/stop.sh
  - scripts/test/dev-scripts.test.mjs
  - scripts/test/run-backend-checks.mjs
  - scripts/test/ui-api-fixture.mjs
  - scripts/test/ui-browser/cdp.mjs
  - scripts/test/ui-browser/customer-audit.mjs
  - scripts/test/ui-browser/hook.js
  - scripts/test/ui-browser/purchase-orders.mjs
covered_digest: "v4:sha256:fb41d4ba98a9685b07ba55d5268c43215ba264fbda47dcfaa804949a770d9746"
re_verification:
  previous_status: stale
  previous_score: 6/6
  gaps_closed: []
  gaps_remaining: []
  regressions:
    - "Đã sửa test script dev còn phụ thuộc câu chữ và dòng giữ chỗ của README trước Phase 05."
---

# Phase 04 — Xác minh mục tiêu

Đối chiếu hồ sơ ngày 2026-12-02 bổ sung trạng thái hoàn tất cho hai báo cáo UAT sau khi kiểm tra DEV-05 và kết quả duyệt giao diện. Dấu kiểm bao phủ được cập nhật vì hai báo cáo thay đổi. Các quan sát, kết quả từng ca và giới hạn nghiệm thu vẫn được ghi như trước.

Xác minh lại 9/9 plan và 12/12 yêu cầu WEB-01–WEB-07, DEV-01–DEV-05 sau khi Phase 05 thêm trang kết quả E2 và sửa tài liệu. Nhóm có thể trình diễn trang chủ, tài khoản, luồng mua, đơn cá nhân và màn hình admin trên trình duyệt. Cặp script Windows đã qua nghiệm thu trên đường dẫn có dấu và khoảng trắng. Cặp script Bash đã qua kiểm tra tương thích, cú pháp và vòng đời trên WSL. [04-UI-UAT.md](04-UI-UAT.md) · [04-DEV-UAT.md](04-DEV-UAT.md)

## Mục tiêu và bằng chứng

| Nhóm | Kết quả | Bằng chứng |
|---|---|---|
| Trang chủ, tài khoản và API | Đạt | `App` nối các route với `AuthProvider` và các dịch vụ gọi `requestJson`. Vite chuyển `/api` tới cổng 5000. Audit trình duyệt ghi nhận sáu sản phẩm, sale đang mở, đăng ký và đăng nhập nhìn thấy sau reload. |
| Xem sale, mua và xem đơn | Đạt | `SalePage` đồng bộ `now` với đồng hồ đơn điệu, dùng `sale.mode`, chống bấm lặp và gửi `qty: 1`. Kiểm thử kết quả mua và đơn đạt 23/23 trên trình duyệt. Mỗi mã nghiệp vụ có phản hồi riêng. Link “Xem đơn của tôi” đi tới `/orders`, nơi API lọc theo người dùng đã xác thực. |
| Polling và trang admin | Đạt | `usePolling` dùng bộ lập lịch tuần tự 2 giây và hủy lần đọc, timer, listener khi vòng đời kết thúc. Audit polling đạt 10/10 và admin 22/22. Admin tạm dừng, phân biệt bán vượt và trạng thái Redis, xác nhận gửi một reset với `{ mode }` rồi đọc lại. |
| Vòng đời dev Windows | Đạt | `start.ps1` thực hiện 10 bước và chạy runner ẩn. `stop.ps1` dùng kiểm tra quyền sở hữu tiến trình trước khi dừng cây, có đường dự phòng khi thiếu PID và hỗ trợ `-KeepDb`. Nghiệm thu 10/10 ca bắt buộc theo SPECS §12, gồm đóng terminal và giải phóng cổng. |
| Vòng đời Bash và quy tắc tệp | Đạt | `start.sh` và `stop.sh` dùng nhóm tiến trình riêng và `nohup`, cùng hành vi và cờ tương ứng. `bash -n` đạt, Git ghi `100755` cho hai entry point, LF/CRLF đúng theo loại tệp và bỏ qua `.dev/`. |
| Duyệt thiết kế cuối | Đạt | Người dùng xác nhận `pass` sau khi xem phần giá sale, liên kết đơn hàng, chữ tiếng Việt và bố cục desktop/mobile. `04-UAT.md` ghi 1/1 ca đạt, commit `8391819`. |

## Đối chiếu yêu cầu

| Yêu cầu | Plan | Bằng chứng |
|---|---|---|
| WEB-01 | 04-01, 04-02, 04-03, 04-09 | React 19, React Router 7, Vite 8 và TypeScript strict. `vite.config.ts` đặt cổng 5173 cố định với proxy `/api`. Build và typecheck đạt. |
| WEB-02 | 04-04, 04-05 | `LoginPage` và `AuthProvider` nối API auth với phiên lưu cục bộ và Bearer của phiên hiện tại. Test 401, phản hồi của phiên cũ và đường quay lại đạt. |
| WEB-03 | 04-01, 04-02, 04-03 | `HomePage` lấy sale và sản phẩm qua `getHome`. Giá sale, số còn lại và danh sách lên giao diện từ API. Sáu ảnh và hai độ đậm Be Vietnam Pro tải cục bộ, có ghi nguồn và ảnh đại diện. |
| WEB-04 | 04-04, 04-05 | `SalePage`, `sale-state.ts` và các ca mua trên trình duyệt xác nhận đồng hồ theo server, chế độ mua, khóa thao tác và phản hồi theo mã. |
| WEB-05 | 04-08 | Các test của `polling.ts` và audit trình duyệt xác nhận chu kỳ 2 giây, gộp yêu cầu làm mới, dừng đọc khi tab ẩn và dọn khi rời route hoặc đổi phiên. |
| WEB-06 | 04-05 | `OrdersPage` gọi `listMyOrders` với Bearer. Controller lấy `user.id` để lọc và trả từ mới đến cũ. Test chuyển tài khoản và phản hồi đến muộn đạt. |
| WEB-07 | 04-09 | `AdminPage` hiển thị stats, số đơn vượt, huy hiệu đồng bộ, chế độ và xác nhận reset. Audit ghi nhận 0 POST khi hủy, 1 POST khi xác nhận hai lần và API trả 403 cho token user thường. |
| DEV-01 | 04-06 | `start.ps1`, `dev-common.ps1`, `dev-runner.ps1` và các ca W01–W06 xác nhận startup, kiểm tra cổng, cấu hình, seed và tiến trình nền. |
| DEV-02 | 04-06 | `stop.ps1` và các ca W07–W10 xác nhận dừng cây tiến trình đã xác minh, `-KeepDb`, không có tiến trình và thiếu PID. |
| DEV-03 | 04-07 | `start.sh`, `stop.sh`, `dev-common.sh`, kiểm tra cú pháp và ca vòng đời WSL chứng minh cờ lệnh và quản lý nhóm tiến trình. |
| DEV-04 | 04-06, 04-07 | Git xác nhận quyền thực thi, EOL và quy tắc bỏ qua `.dev/`. Kiểm tra PS5.1 AST/BOM và ca start/stop lặp đã đạt. |
| DEV-05 | 04-07 | `04-DEV-UAT.md` ghi mã thoát và quan sát cho 10 ca Windows bắt buộc. README ghi rõ trạng thái chạy thử macOS. |

## Kiểm tra lại ngày 2026-12-02

| Kiểm tra | Kết quả |
|---|---|
| Frontend | 64/64 test, typecheck và build đạt. Bản build có `index.html` và chunk trang kết quả riêng. |
| Backend | 172/172 test unit và 200/200 test tích hợp MongoDB/Redis đạt bằng runner dùng cấu hình trống riêng. Typecheck và build đạt. Có `dist/lua/buy.lua`. |
| Loadtest và tài liệu | 289/289 test loadtest, typecheck loadtest và 26/26 test tài liệu/dữ liệu E2 đạt. |
| Trình duyệt | Chrome qua CDP chạy bản build trên cổng 5174 và API fixture trên cổng 5504. Kiểm tra mua và đơn đạt 23/23, kiểm tra khách hàng đạt 63/63, gồm bàn phím, responsive, tài nguyên cục bộ, lỗi đọc và chuyển phiên. Trang chủ và admin đạt ở sáu chiều rộng. Admin đạt đọc, tạm dừng, làm mới, hủy xác nhận và gửi đúng một POST `{ mode: "v1" }` khi xác nhận hai lần. |
| Script dev | 8/8 ca kiểm tra đích đạt, gồm PowerShell 5.1, BOM/CRLF, tương thích Bash, quyền thực thi và tài liệu. Cổng 5000 đang được sử dụng. Các ca vòng đời dùng bằng chứng trước đó cho cùng phiên bản script, gồm 20 ca fixture Windows, 10 ca nghiệm thu bắt buộc và một lượt vòng đời WSL. |

Test tài liệu script gặp hai kiểm tra lỗi thời sau khi README đổi ở Phase 05. Test hiện chấp nhận hai cách diễn đạt về trạng thái chạy thử macOS và bỏ kiểm tra dòng giữ chỗ “Phase 5”. Ca xác minh README và bằng chứng Windows chạy lại đạt.

Rà soát mã xác nhận route kết quả mới tải lười và các luồng Phase 04 đi qua router, dịch vụ và điểm gọi API tương ứng. Rà soát ASVS L1 ghi 10 mối đe dọa đã đóng. Cảnh báo ảnh quá kích thước vẫn mở. [04-SECURITY.md](04-SECURITY.md) · [04-REVIEW.md](04-REVIEW.md) · [04-REVIEW-DISPOSITION.md](04-REVIEW-DISPOSITION.md)

## Giới hạn còn ghi nhận

- Lịch sử cổng thiết kế là `OPEN 3`. Lượt audit công cụ ghi `OFF`, ảnh quá kích thước, khoảng trống footer và giới hạn hồ sơ trình duyệt chưa đăng nhập. Kết quả UAT xác nhận giao diện phù hợp cho demo. [04-UI-UAT.md](04-UI-UAT.md) · [04-UI-REVIEW.md](04-UI-REVIEW.md) · [04-UAT.md](04-UAT.md)
- macOS chưa được chạy thử trực tiếp và máy không có `shellcheck`. Ca Windows bổ sung W12 vẫn mở. [04-DEV-UAT.md](04-DEV-UAT.md) · [scripts/README.md](../../../../scripts/README.md)
- GSD báo cảnh báo tham chiếu trong năm SUMMARY cũ. Một số tham chiếu là lệnh hoặc mẫu tên tệp, số còn lại là đường dẫn ảnh và báo cáo cục bộ từ lượt trước. Kết quả trình duyệt của lượt này được ghi theo các ca đã chạy ở trên.
