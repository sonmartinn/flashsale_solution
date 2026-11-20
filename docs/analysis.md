# Phân tích kết quả thí nghiệm Flash Sale

## Phương pháp

Phân tích dùng các CSV chính thức [E1](../loadtest/results/e1.csv), [E2](../loadtest/results/e2.csv), [E3](../loadtest/results/e3.csv) và [E4](../loadtest/results/e4.csv). Commit `e07e0db` lưu E1–E3, còn `8f08e3c` lưu E4. Máy đo chạy Windows `10.0.26300`, CPU Intel Core i7-11370H với 8 CPU logic, RAM 15,70 GiB và Node `v24.22.1`. Server chạy JS đã biên dịch qua `npm run start:test` và bỏ qua xác minh JWT ở chế độ này. Máy phát tải và server dùng cùng một máy. MongoDB và Redis kết nối qua mạng Docker Desktop với `maxPoolSize=100` cho MongoDB. Kịch bản reset sale trước mỗi lượt đo.

E2 dùng phiên `20261109T150213Z-97ea` trên mã nguồn `030d691`. Bộ sinh lấy đủ 60 dòng `VALID` thuộc 12 nhóm theo giai đoạn, số kết nối và mode. Mỗi nhóm có 5 lượt. Các cột thông lượng, p50 và p95 lấy trung vị riêng của từng chỉ số.

## Câu hỏi 1 — Cách nào chống bán quá khi mua đồng thời?

Trong E1, mỗi lượt có 1.000 người mua và `totalQty=100`. V0 đọc và trừ kho ở hai thao tác riêng nên nhiều yêu cầu cùng vượt qua bước kiểm tra trước khi lần trừ trước có hiệu lực. Qua năm lượt, số đơn vượt kho lần lượt là **899, 900, 594, 233, 739**. V1 gộp điều kiện còn hàng và phép trừ vào một cập nhật nguyên tử trên document của sale. V2 dùng Lua để kiểm tra kho, kiểm tra người mua và giữ kho trong một lần thực thi nguyên tử ở Redis. Cả năm lượt của mỗi mode V1 và V2 đều ghi **100 đơn của 100 người khác nhau**, tồn kho cuối bằng 0 và không bán quá.

Trong E3, một người gửi đồng thời **10 yêu cầu** ở mỗi lượt. Cả năm lượt của mỗi mode V1 và V2 đều trả **1** phản hồi thành công, **9** từ chối mua trùng và ghi đúng **1** đơn cho người đó. Tồn kho cuối là **99**, khớp với kỳ vọng và `stockLeak=false` ở mọi lượt. Kết quả tính đúng áp dụng cho các điều kiện đã đo và yêu cầu **mọi lượt mua dùng đúng mode của đợt sale**.

## Câu hỏi 2 — Redis cải thiện hiệu năng bao nhiêu?

Ở giai đoạn hết hàng với 300 kết nối, V2 đạt **4044.73 req/s**, p50 **64.51 ms** và p95 **113.36 ms**, còn V1 đạt **1740.42 req/s**, p50 **164.78 ms** và p95 **222.79 ms**. Thông lượng V2 ở điểm này gấp khoảng **2,32 lần** V1.

- **Còn hàng.** V2 có thông lượng cao hơn và hai độ trễ thấp hơn ở cả 100, 300 và 500 kết nối. Từ 100 lên 300 kết nối, thông lượng giảm và độ trễ tăng ở cả hai mode. Ở 500 kết nối, thông lượng phục hồi ở cả hai. Độ trễ V1 giảm nhẹ so với 300 kết nối, trong khi độ trễ V2 tiếp tục tăng. Cả V1 và V2 đều ghi đơn thành công vào MongoDB trong giai đoạn này.
- **Hết hàng.** Từ 100 qua 300 lên 500 kết nối, thông lượng và độ trễ cùng tăng ở cả hai mode. V2 duy trì thông lượng cao hơn, p50 và p95 thấp hơn ở từng mức tải. Các yêu cầu chủ yếu nhận HTTP 409 `SOLD_OUT`. V2 có thể từ chối ngay ở Lua mà không ghi đơn vào MongoDB. E2 chỉ tính HTTP 5xx, lỗi kết nối và timeout vào tỷ lệ lỗi thực sự.

![So sánh E2 V1 và V2](images/e2-v1-v2.svg)

<!-- E2_AGGREGATE_START -->

### Bảng trung vị E2 (5 lượt VALID cho mỗi nhóm)

| Giai đoạn | Kết nối | V1 thông lượng (req/s) | V1 p50 / p95 (ms) | V2 thông lượng (req/s) | V2 p50 / p95 (ms) |
|---|---:|---:|---:|---:|---:|
| Còn hàng | 100 | 812.09 | 119.84 / 155.77 | 1560.90 | 60.09 / 93.65 |
| Còn hàng | 300 | 607.59 | 480.33 / 608.43 | 1342.21 | 215.23 / 267.51 |
| Còn hàng | 500 | 1067.70 | 435.43 / 606.70 | 1853.37 | 240.47 / 321.42 |
| Hết hàng | 100 | 1555.69 | 60.63 / 92.17 | 3718.69 | 26.10 / 43.30 |
| Hết hàng | 300 | 1740.42 | 164.78 / 222.79 | 4044.73 | 64.51 / 113.36 |
| Hết hàng | 500 | 2425.33 | 184.60 / 274.79 | 4302.70 | 104.57 / 218.44 |

<!-- E2_AGGREGATE_END -->


## Câu hỏi 3 — Đánh đổi khi dùng Redis và cách phục hồi

E4 cố ý ngắt MongoDB giữa đợt sale V2 trong khi Redis vẫn hoạt động. CSV ghi **408 đơn** và **74 phản hồi 5xx**. Khi đối soát, Redis giữ thừa **74 buyer** và có ít hơn mong đợi **74 đơn vị tồn kho**. Lệch theo hướng bán thiếu. Sau `reconcile --fix`, lần đối soát tiếp theo trả `clean`. Kết quả này xác nhận phục hồi sau sự cố MongoDB trong phiên E4. Khả năng phục hồi sau sự cố Redis cần bằng chứng riêng.

- **V1 có cửa sổ hết hàng giả.** Nếu lượt mua vừa trừ đơn vị cuối rồi ghi đơn thất bại, yêu cầu xen vào có thể nhận `SOLD_OUT` trước khi khoản bù trừ trả kho.
- **V2 có thể bán thiếu khi Node dừng sau Lua.** Lua đã trừ kho và ghi buyer nhưng MongoDB chưa có đơn. Nếu tiến trình dừng trước khi bù trừ, Redis vẫn giữ phần kho đó.
- **Redis có thể mất dữ liệu khi sập.** Cấu hình AOF `appendfsync everysec` có thể mất khoảng 1 giây ghi chưa đồng bộ xuống đĩa. Khi Redis trở lại, đối soát và phục hồi các khóa từ đơn đã ghi trong MongoDB trước khi mở sale.
- **WR-01 — Lỗi ghi MongoDB mơ hồ.** Với lỗi ghi đơn ngoài E11000, lần tra cứu `Order.exists` có thể trả rỗng trong khi MongoDB vẫn đang ghi. Bù trừ trong cửa sổ này có thể dẫn đến `totalQty+1` đơn ở V1 hoặc V2.
- **WR-02 — ioredis gửi lại lệnh chưa nhận phản hồi.** `autoResendUnfulfilledCommands` mặc định bật. Khi kết nối lại, có thể gửi lại một lệnh `EVALSHA` mua hoặc `INCRBY` hoàn kho. E4 không kiểm tra trường hợp Redis mất kết nối đúng thời điểm gửi lệnh.
- **WR-04 — Trộn mode giữa hai kho.** `?mode=` khác `sale.mode` có thể cho phép mua từ hai bộ đếm kho riêng. Bảo đảm tính đúng đòi hỏi mọi lượt mua dùng đúng mode của sale.

Khi Redis gặp sự cố, giữ sale đóng và đợi các lượt mua đang xử lý kết thúc. Reconcile tính lại tồn kho và tập người mua từ đơn đã ghi trong MongoDB. Chỉ mở lại sau khi lần kiểm tra cuối xác nhận `KHỚP`. Xem [quy trình phục hồi Redis](redis-recovery.md).

## Vì sao chọn Redis và MongoDB?

Redis là kho key-value nằm trong bộ nhớ. `stock:<saleId>` giữ bộ đếm tồn kho của V2. `buyers:<saleId>` là tập ID người đã mua để kiểm tra nhanh một người có trong tập hay chưa. Lua thực hiện kiểm tra và cập nhật hai khóa nguyên tử mà không cần nhiều vòng trao đổi giữa Node và Redis.

MongoDB là nguồn dữ liệu gốc dạng document cho `products`, `flash_sales` và `orders`. Trường `attributes` cho phép sản phẩm có nhóm thuộc tính linh hoạt. Chỉ mục duy nhất trên `(saleId, userId)` bảo vệ đơn mua trùng. Tồn kho Redis được dựng lại từ `totalQty` của sale và các đơn thực tế trong `orders`, kể cả khi khóa Redis thiếu hoặc sai lệch.

## Giới hạn kết luận

Số liệu hiệu năng cho phép so sánh tương đối trong phiên đo trên một máy với cùng cấu hình Docker Desktop và test mode. Thông lượng và độ trễ phụ thuộc vào giai đoạn, số kết nối, chi phí ghi đơn và môi trường, nên mức chênh lệch của một điểm đo không suy rộng cho các tải hoặc hệ thống khác.
