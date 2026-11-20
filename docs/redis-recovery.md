# Phục hồi Redis sau sự cố cho sale V2

## Checklist quyết định trước khi mở lại

- Sale V2 đang được **giữ đóng** bằng quy trình vận hành đã được nhóm phê duyệt.
- Không có lượt mua mới và đã đợi mọi lượt mua đang xử lý kết thúc.
- Đã ghi `<saleId>` cùng nơi lưu ba đầu ra `before`, `fix`, `after`.
- Chỉ người có thẩm quyền mới dùng quy trình mở sale đã được phê duyệt, và chỉ sau kết quả kiểm tra cuối là `KHỚP` với mã thoát 0.

Repository hiện không cung cấp lệnh `close`/`reopen` riêng. Không cập nhật trực tiếp MongoDB và không dùng reset để thay thế quy trình này: reset tạo lại dữ liệu và có thể mở lại sale không đúng thời điểm.

## Trình tự check → fix → recheck

Từ thư mục `backend/`, lưu toàn bộ đầu ra mỗi lần chạy vào hồ sơ vận hành đã chọn. MongoDB và các `orders` thành công là nguồn dữ liệu gốc; Redis chỉ giữ `stock` và tập `buyers` của V2.

1. Kiểm tra sale đích:

   ```powershell
   npm run reconcile -- --sale <saleId>
   ```

   - Mã thoát `0` với dòng `KHỚP` cho chính `<saleId>` V2: chuyển sang xác nhận mở sale theo quy trình đã phê duyệt.
   - Mã thoát `2` với dòng `LỆCH`: giữ sale đóng và tiếp tục bước sửa.
   - Mã thoát `1`: dừng lại để xử lý cấu hình, tham số hoặc kết nối; đây không phải kết quả sạch.

   CLI có thể thoát `0` khi sale được yêu cầu không phải V2 và bị bỏ qua. Vì vậy, không suy ra an toàn chỉ từ mã thoát: phải có dòng `KHỚP` cuối cùng cho đúng `<saleId>` được yêu cầu.

2. Chỉ khi bước 1 báo `LỆCH`, chạy sửa và lưu đầu ra `fix`:

   ```powershell
   npm run reconcile -- --sale <saleId> --fix
   ```

   `--fix` ghi đè `stock` và `buyers` Redis theo MongoDB trong một `multi` đã kiểm tra, rồi ghi một dòng audit `reconcile_fix`. Nó không tạo/sửa `orders` hoặc dữ liệu `flash_sales`.

3. Luôn kiểm tra lại không kèm `--fix` và lưu đầu ra `after`:

   ```powershell
   npm run reconcile -- --sale <saleId>
   ```

4. Nếu lần cuối trả `0` và dòng `KHỚP` cho đúng sale, người có thẩm quyền có thể dùng quy trình mở sale đã phê duyệt. Nếu còn `VẪN LỆCH`/mã `2`, hoặc có lỗi/mã `1`, tiếp tục giữ sale đóng và bàn giao `<saleId>` cùng đủ `before`, `fix`, `after`.

## Dạng đầu ra cần nhận biết

Ví dụ minh họa đã che định danh, theo đúng dạng thông báo của CLI:

```text
Đợt sale <saleId> (v2): LỆCH — stock thực tế <stock-thực>, mong đợi <stock-mong-đợi>; buyers thiếu 1 [[đã che]], thừa 1 [[đã che]]
Đã sửa đợt sale <saleId>: stock <stock-thực> -> <stock-mong-đợi>, buyers <số-đơn>; kiểm tra lại: KHỚP
```

Một lần kiểm tra sạch có dạng:

```text
Đợt sale <saleId> (v2): KHỚP — stock <stock-thực> = <tổng-số-lượng> - <số-đơn> đơn, buyers <số-đơn>
```

Nếu dòng sửa kết thúc bằng `VẪN LỆCH`, coi đó là mã thoát `2`: không mở sale. Không đưa buyer ID, sale ID thật hoặc toàn bộ đầu ra vận hành vào tài liệu công khai; chúng chỉ thuộc hồ sơ bàn giao của sự cố.

## Phân biệt với thí nghiệm E4

E4 cố ý ngắt MongoDB khi Redis vẫn hoạt động. Kết quả 74 đơn vị bán thiếu rồi repair sạch chỉ chứng minh harness và reconcile của phiên đo đó; nó không phải bằng chứng cho tình huống Redis sập. Xem [loadtest/README.md](../loadtest/README.md) để biết thủ tục E4 và [phân tích kết quả](analysis.md) để biết giới hạn kết luận.
