# Phase 05 — Results Chart, README & Analysis

**Ngày thảo luận** 2026-11-20

**Trạng thái** Sẵn sàng lập kế hoạch

<domain>
## Phạm vi

Phase 05 hoàn thiện README cho bản clone sạch, tài liệu kết quả E1–E4 với một hình E2 độc lập, tài liệu phục hồi Redis và trang web so sánh V1 với V2. Phạm vi gồm WEB-08 và DOC-01–05. Báo cáo cũng giải thích vì sao Redis lưu bộ đếm tồn kho và tập người mua, còn MongoDB giữ dữ liệu gốc và `attributes` linh hoạt. Lập phần tài liệu bắt buộc trước biểu đồ web theo thứ tự ưu tiên của roadmap.

</domain>

<decisions>
## Quyết định triển khai

### README

- **D-01** — Mở đầu bằng lệnh khởi động và dừng cho Windows và macOS. Đặt các bước cài đặt và chạy thủ công ngay sau đó để người vừa clone có thể làm theo từ đầu. Nêu rõ cặp script Bash chưa chạy thử trên macOS.
- **D-02** — Ghi các bước chuẩn bị, `npm run start:test` và lệnh chạy từng thí nghiệm E1–E4 với cấu hình mặc định. Liên kết tới `loadtest/README.md` để tra tham số, quy trình đo và cách đọc CSV.
- **D-03** — Kết thúc phần khởi động bằng ba kiểm tra nhanh. Mở trang chủ, kiểm tra `/api/health` và xác nhận đợt sale mẫu đã xuất hiện.
- **D-04** — Ghi cách kiểm tra nhanh khi Docker chưa chạy, cổng bị chiếm hoặc MongoDB dùng sai cổng. Địa chỉ MongoDB của dự án là `127.0.0.1:27018`. Dẫn sang `scripts/README.md` để tra log và các lỗi khác.

### Biểu đồ V1–V2 trên web

- **D-05** — Đặt liên kết «Kết quả thí nghiệm» ở chân trang cạnh thông tin dự án.
- **D-06** — Hiển thị hai phần trên cùng trang, một phần cho giai đoạn còn hàng và một phần cho giai đoạn hết hàng. Dùng Recharts, nạp lười và lấy số liệu từ CSV E2 đã commit.
- **D-07** — Dưới biểu đồ mỗi phần, đặt nút «Xem số liệu» để mở bảng thông lượng, p50 và p95 theo mức kết nối.
- **D-08** — Mở đầu bằng một nhận xét so sánh V1–V2 có số liệu, nêu rõ giai đoạn đo và số kết nối.

### Báo cáo

- **D-09** — Tổ chức phần kết quả theo ba câu hỏi nghiên cứu ở SPECS §2. Dùng số liệu chính thức của E1–E4 làm bằng chứng cho từng câu trả lời.
- **D-10** — Dùng một hình E2 độc lập với trang web, có ô riêng cho thông lượng, p50 và p95, phân biệt giai đoạn còn hàng với hết hàng.
- **D-11** — Phần văn bản nêu xu hướng từng giai đoạn và mức tải có chênh lệch đáng chú ý. Bảng giữ số liệu của cả ba mức 100, 300 và 500 kết nối.
- **D-12** — Đặt mục phương pháp trước phần kết quả. Ghi cấu hình máy, `maxPoolSize` và việc chế độ test bỏ qua chi phí JWT. Nêu rõ server và bộ bắn tải chạy chung một máy, MongoDB và Redis đi qua mạng Docker Desktop, và số liệu chỉ dùng để so sánh tương đối.

### Quy trình phục hồi Redis

- **D-13** — Viết tài liệu riêng trong `docs/` và đặt liên kết từ README và bài phân tích.
- **D-14** — Đặt checklist và điều kiện mở lại sale ở đầu. Sau đó ghi lệnh và cách đọc kết quả cho từng bước. Giữ sale V2 đóng, đợi các lượt mua đang chạy kết thúc, kiểm tra Redis và đối soát theo ID đợt sale. Chạy `reconcile --fix` rồi kiểm tra lại sạch trước khi mở bán, theo SPECS §8 và hợp đồng CLI.
- **D-15** — Minh họa hai kết quả theo thông báo thực của CLI, một trường hợp còn lệch trước khi sửa và một kết quả sạch sau khi sửa.
- **D-16** — Nếu kiểm tra lại vẫn còn lệch, giữ sale đóng. Lưu ID đợt sale và đầu ra đối soát trước và sau khi sửa để bàn giao.

### Quyết định từ các phase trước

- Dùng các CSV chính thức E1–E3 từ `e07e0db` và E4 từ `8f08e3c`. Lượt chạy thử chỉ phục vụ xác minh. Tính riêng trung vị của thông lượng, p50 và p95 qua các lượt E2 hợp lệ, theo mode, số kết nối và giai đoạn.
- Giải thích đầy đủ đánh đổi V1/V2, kể cả cửa sổ hết hàng giả ở V1, khả năng mất khoảng 1 giây dữ liệu với AOF `everysec` và tình huống Node dừng giữa Lua và ghi đơn. Phân biệt thí nghiệm ngắt MongoDB E4 với quy trình Redis sập.
- Ghi WR-01 về hoàn kho khi kết quả ghi đơn còn mơ hồ, WR-02 về lệnh Redis có thể gửi lại khi kết nối lại và WR-04 về trộn chế độ qua hai kho. Nêu rõ điều kiện bảo đảm của V1/V2 là mọi lượt mua dùng đúng mode của đợt sale.

### Chi tiết để chốt khi lập kế hoạch

- Chọn đường dẫn trang kết quả, tên file trong `docs/`, màu biểu đồ, định dạng hình và cách dựng từ CSV dựa trên cấu trúc repo. Bố cục và nguồn số liệu tuân theo các quyết định trên.

</decisions>

<canonical_refs>
## Tài liệu và dữ liệu cần đọc trước khi lập kế hoạch

### Phạm vi và quyết định đã chốt

- `docs/SPECS.md` — §2 ghi ba câu hỏi nghiên cứu, §8–12 mô tả phương án mua, đối soát, đo tải và chạy dự án, §14 quy định tiêu chí hoàn thành.
- `.planning/ROADMAP.md` — Phạm vi, phụ thuộc và tiêu chí nghiệm thu Phase 05.
- `.planning/REQUIREMENTS.md` — WEB-08 và DOC-01–05.
- `.planning/PROJECT.md` — Quyết định toàn dự án, nguồn số liệu và phạm vi có thể cắt.
- `.planning/STATE.md` — Trạng thái nghiệm thu và các rủi ro còn lại cần ghi nhận.
- `.planning/phases/02-buy-pipeline-admin-apis/02-UAT.md` — Quyết định chấp nhận rủi ro WR-01, WR-02 và WR-04.
- `.planning/phases/03-experiments-e1-e4/03-CONTEXT.md` — D-25..D-33 quy định tổng hợp E2, tiêu chí E4 và nguồn số liệu chính thức.
- `.planning/phases/04-web-app-dev-scripts/04-CONTEXT.md` — Quyết định về điều hướng, giao diện và xác minh script dev.

### Dữ liệu đo và quy trình tái lập

- `loadtest/results/e1.csv` — Số đơn, tồn kho và số đơn vượt của V0, V1, V2.
- `loadtest/results/e2.csv` — Thông lượng và độ trễ V1, V2 theo số kết nối, lượt đo và giai đoạn.
- `loadtest/results/e3.csv` — Kết quả thử mua trùng.
- `loadtest/results/e4.csv` — Kết quả ngắt MongoDB khi đang bán V2, độ lệch và kết quả sửa.
- `.planning/phases/03-experiments-e1-e4/03-05-SUMMARY.md` — Nguồn gốc và xác nhận kết quả chính thức E1–E3.
- `.planning/phases/03-experiments-e1-e4/03-06-SUMMARY.md` — Nguồn gốc và xác nhận kết quả chính thức E4.
- `loadtest/README.md` — Thủ tục chạy E1–E4, tham số, cách đọc CSV và giới hạn đo.
- `loadtest/package.json` — Các lệnh hiện hành cho E1–E4.

### Thiết lập, giao diện và phục hồi

- `README.md` — Hướng dẫn khởi chạy hiện có.
- `scripts/README.md` — Cờ start/stop, log và xử lý lỗi dev.
- `.planning/phases/04-web-app-dev-scripts/04-DEV-UAT.md` — Bằng chứng nghiệm thu Windows và giới hạn kiểm tra macOS.
- `backend/package.json` — Lệnh build, dev, start:test, seed, reset và reconcile.
- `frontend/package.json` — Lệnh frontend và dependency hiện có.
- `frontend/DESIGN.md` — Hướng thiết kế và các quyết định đã nghiệm thu.
- `frontend/src/App.tsx` — Khai báo route và phân quyền theo trang.
- `frontend/src/components/Layout.tsx` — Khung trang và vị trí liên kết ở chân trang.
- `backend/scripts/reconcile.ts` — Tham số, cách hiển thị kết quả và mã thoát của CLI.
- `backend/src/services/reconcile.service.ts` — Cách đối chiếu và phục hồi trạng thái Redis từ MongoDB.

</canonical_refs>

<code_context>
## Thành phần có thể dùng lại

- `README.md` đã có bảng lệnh khởi động/dừng và trạng thái kiểm tra trên từng hệ điều hành. `scripts/README.md` và `loadtest/README.md` cung cấp quy trình chi tiết để liên kết từ README chính.
- `loadtest/results/e2.csv` có `phase`, `mode`, `connections`, `status`, `rps`, `p50Ms` và `p95Ms`. Dùng cùng quy tắc chọn và tổng hợp mẫu cho hình báo cáo và biểu đồ web.
- `frontend/src/App.tsx` là nơi đăng ký trang kết quả. Nhóm liên kết cạnh thông tin dự án trong `frontend/src/components/Layout.tsx` là vị trí đã chọn cho lối vào trang.
- `backend/scripts/reconcile.ts` nhận `--sale <saleId>` và `--fix`. Với sale hợp lệ, mã thoát `0` báo sạch, `2` báo còn lệch và `1` báo lỗi. MongoDB là nguồn dữ liệu để phục hồi khóa tồn kho và tập người mua trong Redis.

</code_context>

<specifics>
## Chi tiết trình bày

- Dùng nhãn «Còn hàng», «Hết hàng» và «Xem số liệu» trên trang kết quả.
- Bảng so sánh và chú thích hình phải ghi đơn vị và số kết nối, để có thể trích dẫn từ báo cáo độc lập.

</specifics>

<deferred>
## Ý tưởng cho phase sau

Chưa ghi nhận.

</deferred>
