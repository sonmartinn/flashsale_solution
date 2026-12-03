# GSD Debug Knowledge Base

Các phiên debug đã đóng. GSD dùng hồ sơ này để đối chiếu các mẫu lỗi đã gặp.

---

## phase-02-wr-03-reset-dong-thoi — Reset khi lượt mua còn đang xử lý

- **Date** 2026-12-03
- **Error patterns** reset đồng thời với mua, đơn cũ sau reset, tồn kho tăng sau reset, late order write, late stock refund
- **Root cause(s)** Reset và lượt mua cùng ghi dữ liệu theo `saleId`. Ghi đơn hoặc hoàn kho của lượt mua cũ có thể xảy ra sau khi reset đã tạo trạng thái mới.
- **Fix** API điều phối theo `saleId` đã chuẩn hóa. Reset chờ lượt mua cũ và trả `409 SALE_RESETTING` cho lượt mua mới hoặc reset trùng. CLI reset chạy khi backend đã dừng.
- **Files changed** [Hồ sơ WR-03](resolved/phase-02-wr-03-reset-dong-thoi.md)
- **Why not caught** Kiểm tra preflight đọc stats sau reset, trong khi lỗi chỉ xuất hiện khi thao tác ghi của lượt mua cũ bị trì hoãn. Review Phase 02 đã ghi nhận rủi ro.
- **Recurrence guard** [sale-reset-race.test.ts](../../backend/test/sale-reset-race.test.ts#L181) kiểm tra thứ tự ghi đơn và hoàn kho khi API reset, trả `409` trong lúc reset và mở lại lượt mua sau khi xóa cache.

---
