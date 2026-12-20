---
quick_id: 261220-ei3
status: complete
date: 2026-12-20
commit: 7913418
---

# Quick 261220-ei3: Sửa UI/UX sau buổi rà soát giao diện

Chỉ sửa frontend, backend không đổi.

- Toast: admin không còn bị lặp "Quản trị viên"; thêm "Đã đăng xuất." (tone info, icon i) và toast khi mua thành công.
- Admin: thêm ô chọn "Đợt sale đang mở" (lấy từ `/sales/active`), ô nhập mã chuyển vào `<details>`. Chú thích vì sao tồn MongoDB và Redis khác nhau ở V2 (và ghi chú cho V0/V1). Mô tả chế độ V0/V1/V2 dưới ô reset. "Mở trang đợt sale" thành nút secondary.
- Trang sale: nút đổi thành "Đã mua", khung phản hồi xanh/đỏ theo kết quả, mã đơn rút gọn `#XXXXXXXX` (`shortOrderId`). Bảng "Thông tin sản phẩm" có hàng kẻ và giãn dòng.
- Khách bấm Mua ngay: trang đăng nhập hiện lý do (truyền qua `location.state`).
- Header: nút "Đợt sale" dẫn tới đợt đang mở (đọc `/sales/active` một lần khi mở ứng dụng, nếu lỗi thì về trang chủ).
- Trang chủ: thẻ sản phẩm đang sale có nhãn, giá sale, liên kết phủ cả thẻ và dòng "Xem đợt sale →".
- Khoảng trống: bỏ `--h: 2` của catalog; catalog, statement, hero trang sale và trang đăng nhập co theo nội dung.
- Đơn của tôi: nhãn màu cho trạng thái, mã đơn rút gọn (mã đầy đủ ở `title`).

Kiểm tra:
- typecheck, build đạt; test 64/64 đạt.
- Trên trình duyệt đã kiểm tra: trang chủ, nút header, trang sale, lý do khi đăng nhập để mua, toast của admin, toast đăng xuất, trang admin.
- Chưa kiểm tra trên trình duyệt: khung phản hồi khi mua thành công, vì không muốn tạo đơn vào dữ liệu vừa seed lại.
