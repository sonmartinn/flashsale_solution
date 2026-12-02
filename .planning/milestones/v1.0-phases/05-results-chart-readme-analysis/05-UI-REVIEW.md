# Phase 05 — Rà soát giao diện

Đối chiếu ngày 2026-11-21 với hợp đồng đã duyệt. Bằng chứng gồm DOM, 10 ảnh chụp và báo cáo audit tại `.taste-skill/results-audit/`. [05-UI-SPEC.md](05-UI-SPEC.md)

| Tiêu chí | Điểm | Bằng chứng |
|---|---:|---|
| Nội dung | 4/4 | Tiêu đề, dữ liệu gốc, giới hạn phiên đo và lời dẫn ở 300 kết nối khớp hợp đồng. |
| Hình ảnh | 4/4 | Sáu SVG có trục, nhãn đơn vị và ba mức kết nối. Chiều cao vùng vẽ là 320 px trên desktop và 280 px trên điện thoại. |
| Màu | 4/4 | V1 đen nét liền với điểm tròn. V2 xanh nét đứt với điểm vuông. Tooltip dùng nền trung tính. |
| Kiểu chữ | 3/4 | Be Vietnam Pro hiện rõ dấu tiếng Việt. H2 và H3 cùng 24 px theo UI-SPEC. Khoảng cách và panel chart phân biệt cấp nhóm với cấp chỉ số. |
| Khoảng cách | 4/4 | Một cột ở cả sáu kích thước, 32 px giữa biểu đồ, bảng cuộn trong wrapper và trang không tràn ngang. |
| Tương tác | 4/4 | Mở và đóng bảng bằng Enter/Space, focus nhìn thấy, bảng cuộn bằng phím, tooltip khớp dữ liệu và route lỗi có đường về trang chủ. |

**Tổng 23/24.** Gate design-taste báo 14 mục của profile landing page, gồm ảnh sản phẩm, vị trí nút và chiều cao theo màn hình. Chủ dự án duyệt audit Chrome của UI-SPEC cho WEB-08. Audit trên `develop` đạt.
