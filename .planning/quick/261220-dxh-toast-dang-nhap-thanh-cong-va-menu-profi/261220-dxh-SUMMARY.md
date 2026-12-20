---
quick_id: 261220-dxh
status: complete
date: 2026-12-20
commit: 043d6d8
---

# Quick 261220-dxh: Toast đăng nhập thành công + menu profile trên header

- `frontend/src/components/Toast.tsx`: `ToastProvider` / `useToast()`. Vùng `role="status"` `aria-live="polite"`, tự ẩn sau 4 s, có nút đóng, giữ tối đa 3 toast.
- `LoginPage`: sau `store.accept` báo "Đăng nhập thành công. Xin chào {tên}!" (thêm "(Quản trị viên)" với admin) hoặc "Tạo tài khoản thành công…".
- `frontend/src/components/ProfileMenu.tsx`: trong `.nav__actions`, gồm avatar chữ cái đầu và tên. Bảng thả xuống có email, nhãn vai trò, link Đơn của tôi, Theo dõi đợt sale (admin) và nút Đăng xuất. Đóng khi click ra ngoài, nhấn Escape hoặc đổi route. Trên mobile, bảng nằm trong menu toàn màn hình.
- Bỏ nút Đăng xuất cũ trong `nav__links` (và CSS `.nav-signout`).
- Kiểm tra: `npm run typecheck` đạt, `npm run build` đạt, `npm test` 64/64 đạt. Chưa kiểm tra bằng mắt trên trình duyệt.
