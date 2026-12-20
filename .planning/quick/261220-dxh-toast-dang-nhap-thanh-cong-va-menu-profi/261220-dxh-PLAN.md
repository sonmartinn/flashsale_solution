---
quick_id: 261220-dxh
type: quick
autonomous: true
files_modified:
  - frontend/src/components/Toast.tsx
  - frontend/src/components/ProfileMenu.tsx
  - frontend/src/components/Layout.tsx
  - frontend/src/pages/LoginPage.tsx
  - frontend/src/App.tsx
  - frontend/src/styles/app.css
---

# Quick 261220-dxh: Toast đăng nhập thành công + menu profile trên header

## Task 1: Toast thông báo
- Tạo `ToastProvider` + `useToast()` (vùng `role="status"` `aria-live="polite"`, tự ẩn sau 4 s, có nút đóng).
- Bọc trong `App` (trên `Routes`) để toast còn sống khi `LoginPage` chuyển hướng.
- `LoginPage`: sau `store.accept(next)` gọi toast. Đăng nhập: "Đăng nhập thành công. Xin chào {tên}!" kèm "(Quản trị viên)" khi `role === "admin"`; đăng ký: "Tạo tài khoản thành công…".
- verify: đăng nhập user và admin đều thấy toast.

## Task 2: Menu profile trên header
- `ProfileMenu` trong `.nav__actions`: nút avatar (chữ cái đầu) + tên; bảng thả xuống hiện tên, email, nhãn vai trò, link "Đơn của tôi", "Theo dõi" (chỉ admin), nút "Đăng xuất".
- Đóng khi click ra ngoài, Escape, đổi route. Menu mobile (`.nav.is-open`) hiện bảng nằm trong luồng.
- Bỏ nút "Đăng xuất" trong `nav__links`; chưa đăng nhập vẫn giữ link "Đăng nhập".
- verify: `npm run typecheck` và `npm run build` đạt.
