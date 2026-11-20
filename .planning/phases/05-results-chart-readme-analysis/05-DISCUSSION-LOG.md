# Phase 05 — Nhật ký thảo luận

**Ngày** 2026-11-20

Nhật ký lưu các phương án đã cân nhắc. Quyết định dùng để lập kế hoạch nằm trong [05-CONTEXT.md](05-CONTEXT.md).

## README

### Người vừa clone repo nên thấy phần nào trước?

| Phương án | Nội dung | Đã chọn |
|---|---|---|
| Khởi chạy nhanh | Đưa lệnh khởi động và dừng cho Windows/macOS lên đầu, sau đó là hướng dẫn cài đặt thủ công. | ✓ |
| Cài đặt từng bước | Hướng dẫn Docker, cấu hình, cài dependencies và seed trước bảng lệnh nhanh. |  |

### Phần chạy E1–E4 nên chi tiết đến đâu?

| Phương án | Nội dung | Đã chọn |
|---|---|---|
| Đủ để chạy với mặc định | Đủ bước chuẩn bị, lệnh start:test và lệnh chạy từng thí nghiệm với cấu hình mặc định. Dẫn sang loadtest/README.md để tra tham số và cách đọc CSV. | ✓ |
| Kèm ví dụ tùy chỉnh | Thêm ví dụ chạy thử với tải nhỏ và đổi số kết nối E2 ngay trong README chính. |  |

### Sau khi khởi động, README nên hướng dẫn kiểm tra app đến mức nào?

| Phương án | Nội dung | Đã chọn |
|---|---|---|
| Kiểm tra nhanh | Kiểm tra nhanh bằng cách mở trang chủ, kiểm tra /api/health và xác nhận đợt sale mẫu đã xuất hiện. | ✓ |
| Demo một lượt mua | Thêm các bước đăng nhập, mua một sản phẩm và kiểm tra đơn. |  |

### Khi khởi động gặp lỗi, README nên hướng dẫn ở mức nào?

| Phương án | Nội dung | Đã chọn |
|---|---|---|
| Xử lý lỗi thường gặp ngay trong README | Ghi ngắn cách kiểm tra Docker chưa chạy, cổng bị chiếm và MongoDB dùng cổng 27018. Dẫn sang scripts/README.md để tra log và các trường hợp khác. | ✓ |
| Dẫn thẳng đến hướng dẫn xử lý lỗi | Đặt liên kết tới tài liệu script ngay sau lệnh khởi chạy. |  |

## Biểu đồ V1–V2 trên web

### Đặt liên kết trang kết quả V1–V2 ở đâu?

| Phương án | Nội dung | Đã chọn |
|---|---|---|
| Menu chính | Thêm mục «Kết quả thí nghiệm» vào menu chính để mở khi demo. |  |
| Chân trang | Đặt liên kết ở chân trang, cạnh thông tin dự án. | ✓ |

### Trình bày hai giai đoạn còn hàng và hết hàng thế nào?

| Phương án | Nội dung | Đã chọn |
|---|---|---|
| Hai phần trên cùng trang | Hai phần trên cùng trang để cuộn và đối chiếu. | ✓ |
| Hai tab | Đặt mỗi giai đoạn trong một tab dành toàn chiều rộng cho biểu đồ. |  |

### Người xem tra số đo chính xác bằng cách nào?

| Phương án | Nội dung | Đã chọn |
|---|---|---|
| Bảng luôn hiện | Hiển thị bảng dưới biểu đồ của mỗi giai đoạn. |  |
| Bảng mở theo yêu cầu | Đặt nút Xem số liệu dưới biểu đồ để mở bảng thông lượng, p50 và p95 khi cần. | ✓ |

### Phần đầu trang giúp người xem nắm gì trước?

| Phương án | Nội dung | Đã chọn |
|---|---|---|
| Một nhận xét kèm số liệu | Mở bằng một nhận xét V1–V2 kèm số liệu, giai đoạn đo và số kết nối. | ✓ |
| Vào thẳng biểu đồ | Hiển thị tên trang và nguồn CSV rồi tới biểu đồ. |  |

## Báo cáo

### Báo cáo đi theo bố cục nào?

| Phương án | Nội dung | Đã chọn |
|---|---|---|
| Ba câu hỏi nghiên cứu | Tổ chức kết quả theo ba câu hỏi nghiên cứu trong SPECS §2, dẫn số liệu của các thí nghiệm liên quan. | ✓ |
| Thứ tự E1–E4 | Trình bày phương pháp và kết quả từng thí nghiệm, rồi tổng hợp ba câu trả lời ở cuối. |  |

### Dùng biểu đồ E2 trong báo cáo như thế nào?

| Phương án | Nội dung | Đã chọn |
|---|---|---|
| Một hình tổng hợp | Một hình tổng hợp độc lập với web, có ô riêng cho thông lượng, p50 và p95, phân biệt giai đoạn còn hàng với hết hàng. | ✓ |
| Hai hình riêng | Tách hình cho hai giai đoạn để trục và chú giải có thêm chỗ. |  |

### Tóm tắt mức chênh lệch V1–V2 ra sao?

| Phương án | Nội dung | Đã chọn |
|---|---|---|
| Tóm tắt xu hướng chung | Nêu xu hướng từng giai đoạn và mức tải có chênh lệch đáng chú ý, giữ số liệu cả ba mức kết nối trong bảng. | ✓ |
| Tóm tắt theo từng mức tải | Nêu độ chênh riêng ở 100, 300 và 500 kết nối trong phần văn bản. |  |

### Điều kiện đo nên nằm ở đâu?

| Phương án | Nội dung | Đã chọn |
|---|---|---|
| Một mục phương pháp đo | Một mục phương pháp ở trước kết quả, ghi cấu hình máy, maxPoolSize, chi phí JWT được bỏ qua trong test mode và giới hạn so sánh. | ✓ |
| Ngay cạnh kết quả liên quan | Đặt thông tin phương pháp cạnh các bảng và biểu đồ liên quan. |  |

## Quy trình phục hồi Redis

### Người vận hành tìm quy trình ở đâu?

| Phương án | Nội dung | Đã chọn |
|---|---|---|
| Tài liệu riêng trong docs/ | Tài liệu riêng trong docs/, có liên kết từ README và báo cáo. | ✓ |
| Một mục trong báo cáo | Đặt các bước xử lý ngay sau phần phân tích rủi ro trong báo cáo. |  |

### Tài liệu hỗ trợ người xử lý sự cố như thế nào?

| Phương án | Nội dung | Đã chọn |
|---|---|---|
| Checklist ở đầu | Checklist ở đầu, rồi ghi lệnh và cách đọc kết quả cho từng bước. | ✓ |
| Hướng dẫn từng bước | Mở thẳng từng bước, kèm lệnh và kết quả cần kiểm tra. |  |

### Minh họa kết quả đối soát ở mức nào?

| Phương án | Nội dung | Đã chọn |
|---|---|---|
| Hai kết quả mẫu | Hai ví dụ, một kết quả còn lệch trước khi sửa và một kết quả sạch sau khi sửa. | ✓ |
| Chỉ liệt kê dấu hiệu cần kiểm tra | Chỉ ghi các trường và trạng thái cần xem ở mỗi bước. |  |

### Nếu đối soát lại vẫn còn lệch thì làm gì?

| Phương án | Nội dung | Đã chọn |
|---|---|---|
| Giữ sale đóng và ghi thông tin bàn giao | Giữ sale đóng và lưu ID đợt sale cùng kết quả đối soát trước và sau khi sửa để bàn giao. | ✓ |
| Chỉ nêu điều kiện dừng | Chỉ ghi yêu cầu giữ sale đóng nếu đối soát vẫn còn lệch. |  |

## Chi tiết dành cho bước lập kế hoạch

Đường dẫn, tên file, màu biểu đồ, định dạng hình và cách dựng từ CSV sẽ được chốt khi lập kế hoạch.

## Ý tưởng cho phase sau

Chưa ghi nhận.
