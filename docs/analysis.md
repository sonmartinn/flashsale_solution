# Phân tích kết quả thí nghiệm Flash Sale

## Phương pháp

Phân tích này chỉ dùng các CSV chính thức E1–E4 đã commit: E1–E3 thuộc phiên `e07e0db`, E4 thuộc `8f08e3c`. Không chạy lại phép đo và không dùng lượt smoke. Với E2, bộ sinh đọc đúng 60 dòng `VALID`, chia thành 12 nhóm theo giai đoạn, mức kết nối và mode; mỗi chỉ số `rps`, p50, p95 lấy trung vị độc lập của năm lượt.

Phiên E2 chạy trên Windows `10.0.26300`, CPU i7-11370H 8 luồng logic, RAM 15,70 GiB, Node `v24.22.1`, `maxPoolSize=100`. Test mode bỏ qua chi phí JWT. Server và load generator cùng một máy, còn MongoDB/Redis đi qua mạng Docker Desktop; vì vậy các số dưới đây chỉ để so sánh tương đối trong môi trường đã ghi, không phải năng lực production phổ quát.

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
