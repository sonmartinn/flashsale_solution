# Project Retrospective

## Milestone v1.0 Flash Sale

**Hoàn tất:** 2026-12-02  
**Phạm vi:** 5 phase, 34 plan, 58 yêu cầu xác minh

### Đã bàn giao

- Web demo và API mua theo V0, V1 và V2, có luồng quản trị và đối soát Redis.
- Số liệu chính thức E1–E4, trang biểu đồ E2, README và runbook phục hồi.
- Script start/stop cho Windows và Bash, với hồ sơ test và nghiệm thu ghi theo hệ điều hành.

### Cách làm mang lại kết quả

- Kiểm tra tính đúng bằng E1 và E3 sớm để xử lý các giả định về số đơn và người mua trước khi làm biểu đồ và web demo.
- Ghi CSV chính thức vào Git và sinh bảng, SVG và dữ liệu frontend từ cùng một nguồn. Kiểm tra `--check` bắt được sai lệch giữa các đầu ra.
- Dùng fixture riêng và hồ sơ chạy trên trình duyệt để xác minh cả UI, API, phản hồi lỗi và thay đổi phiên.

### Điểm gây làm lại

- Trên Windows, `NODE_ENV` kế thừa trong CMD và vòng đời tiến trình nền cần ca hồi quy riêng sau thử thật.
- Hai hồ sơ UAT chứa bằng chứng đạt nhưng thiếu trạng thái GSD. Bốn hồ sơ debug giữ nhãn chẩn đoán sau khi bản sửa và test đã vào nhánh.
- Liên kết trực tiếp tới thư mục phase đang làm phải cập nhật khi lưu trữ. Kiểm tra liên kết và đọc lại tài liệu nghiệm thu giúp bắt lỗi trước khi tạo tag.

### Bài học

1. Kiểm tra `health.testMode` và dùng cùng lệnh biên dịch khi chạy thí nghiệm. Lưu bằng chứng reset trước từng lượt và tuân theo điều kiện đo chung.
2. Ghi riêng bằng chứng theo nền tảng. Windows đạt 10 ca bắt buộc. Bash đã qua cú pháp và WSL. Runtime macOS chưa được thử.
3. Giữ cảnh báo vận hành cùng mốc bàn giao để người trình diễn biết điều kiện áp dụng. Audit v1.0 ghi các cảnh báo về reset, tham số E1 và nợ kỹ thuật còn lại.

### Số liệu phiên

Hồ sơ hiện có ghi phạm vi phase và commit. Số phiên và tỷ lệ sử dụng model chưa được thống kê.

## Cross-Milestone Trends

| Milestone | Phase | Plan | Yêu cầu | Thay đổi quy trình |
|---|---:|---:|---:|---|
| v1.0 | 5 | 34 | 58/58 | Ghi số liệu chính thức, tạo biểu đồ từ CSV và lưu bằng chứng nghiệm thu cùng phase. |
