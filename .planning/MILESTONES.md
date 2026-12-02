# Milestones

## v1.0 Flash Sale (Shipped: 2026-12-02)

**Bàn giao.** Web demo flash sale, API V0/V1/V2 và kết quả E1–E4 có thể dùng cho báo cáo đồ án.

**Phạm vi.** 5 phase, 34 plan, 52 task theo GSD. Audit đối chiếu 58/58 yêu cầu, 10/10 kết nối tích hợp và 7/7 luồng đầu cuối.

**Kết quả chính**

- Docker Compose cung cấp MongoDB 7 và Redis 7. Backend TypeScript có xác thực JWT, dữ liệu demo và cơ chế test trên bản biên dịch.
- Luồng mua dùng V0 đọc rồi trừ, V1 cập nhật MongoDB nguyên tử và V2 dùng Redis Lua. API quản trị có stats, reset và quy trình đối soát khi lệch.
- E1 ghi 15 lượt PASS, E3 ghi 10 lượt PASS và E2 có 60 dòng VALID. E4 ghi 408 đơn trên kho 1.000, lệch 74 đơn vị theo hướng bán thiếu và đối soát sạch sau sửa.
- Web demo gồm đăng ký, đăng nhập, countdown, polling, đơn cá nhân và admin. Script Windows đạt 10/10 ca bắt buộc. Script Bash có bằng chứng cú pháp và vòng đời WSL.
- Trang kết quả E2 nạp lười sáu biểu đồ, chung số liệu với phân tích và SVG báo cáo. README và runbook Redis đạt 2/2 ca UAT.

**Thống kê.** Từ 2026-11-03 đến 2026-12-02, khoảng Git `0b05dec..5900b73` có 301 commit và 367 file thay đổi. Mã TypeScript/TSX/Lua ứng dụng và thí nghiệm gồm 8.167 dòng trong 92 file.

**Audit và nợ kỹ thuật.** Chủ dự án đã chọn đóng milestone với trạng thái `tech_debt`. Các cảnh báo reset, tham số E1, W12, runtime macOS và giới hạn giao diện được lưu trong audit. Các rủi ro WR-01, WR-02 và WR-04 đã được chấp nhận ở UAT Phase 02 và được mô tả trong tài liệu phân tích.

**Hồ sơ.** [Roadmap](milestones/v1.0-ROADMAP.md) · [Yêu cầu](milestones/v1.0-REQUIREMENTS.md) · [Audit](milestones/v1.0-MILESTONE-AUDIT.md) · [Năm phase](milestones/v1.0-phases/) · [Retrospective](RETROSPECTIVE.md)

---
