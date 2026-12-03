# Flash Sale chống bán quá số lượng (Redis + MongoDB)

Đồ án môn Cơ sở dữ liệu phi quan hệ: hệ thống flash sale cho shop thời trang với ba cách xử lý tồn kho (V0 ngây thơ, V1 MongoDB nguyên tử, V2 Redis + Lua) và bộ thí nghiệm bắn tải. Nguồn yêu cầu duy nhất là [docs/SPECS.md](docs/SPECS.md).

## Khởi động nhanh

| Việc | Windows (PowerShell 5.1) | macOS |
|---|---|---|
| Khởi động | `powershell -ExecutionPolicy Bypass -File scripts\start.ps1` | `./scripts/start.sh` |
| Khởi động lại dữ liệu mẫu | `powershell -ExecutionPolicy Bypass -File scripts\start.ps1 -Seed` | `./scripts/start.sh --seed` |
| Dừng toàn bộ | `powershell -ExecutionPolicy Bypass -File scripts\stop.ps1` | `./scripts/stop.sh` |
| Dừng ứng dụng, giữ MongoDB và Redis | `powershell -ExecutionPolicy Bypass -File scripts\stop.ps1 -KeepDb` | `./scripts/stop.sh --keep-db` |

`-Seed`/`--seed` xóa dữ liệu MongoDB và Redis đã cấu hình trước khi tạo dữ liệu mẫu; chỉ dùng cho môi trường dev khi chấp nhận mất dữ liệu đó. `-KeepDb`/`--keep-db` chỉ dừng backend và frontend. Chi tiết cờ, log và chẩn đoán nằm ở [scripts/README.md](scripts/README.md).

Windows đã có fixture và UAT với Docker thật; xem [bằng chứng nghiệm thu Windows](.planning/milestones/v1.0-phases/04-web-app-dev-scripts/04-DEV-UAT.md). Trên macOS, script mới có bằng chứng `bash -n`, quét tĩnh và vòng đời trên WSL/Linux; **chưa chạy thử runtime trên macOS**.

## Cài đặt và chạy thủ công từ bản clone sạch

Chuẩn bị Docker Desktop với Docker Compose v2 và Node.js 20.x từ 20.19 trở lên hoặc Node.js từ 22.12 trở lên. Dự án đã kiểm tra trên Node.js 24.22.1. Chạy các lệnh sau từ thư mục gốc của bản clone.

```sh
docker compose up -d --wait
npm ci --prefix backend
npm ci --prefix frontend
npm ci --prefix loadtest
```

Nếu PowerShell chặn `npm.ps1`, dùng `npm.cmd` cho các lệnh npm.

Tạo cấu hình backend từ ví dụ mà không in khóa bí mật ra màn hình. Chạy lệnh sau trong `backend/`; lệnh từ chối ghi đè nếu `.env` đã tồn tại. Xem [backend/.env.example](backend/.env.example) để biết các biến cấu hình, nhưng không commit hoặc chia sẻ `backend/.env`.

```powershell
node -e "const fs=require('fs'),c=require('crypto');const t=fs.readFileSync('.env.example','utf8').replace(/^JWT_SECRET=.*/m,'JWT_SECRET='+c.randomBytes(32).toString('hex'));fs.writeFileSync('.env',t,{flag:'wx'})"
```

MongoDB của dự án là `127.0.0.1:27018`; không dùng hoặc động vào MongoDB Windows ở cổng `27017`. Từ `backend/`, tạo dữ liệu mẫu (lệnh này xóa dữ liệu dev đang có):

```powershell
npm run seed
```

Mở hai terminal khác nhau từ thư mục tương ứng:

```powershell
# terminal backend/
npm run dev
```

```powershell
# terminal frontend/
npm run dev
```

### Kiểm tra nhanh sau khi khởi động

1. Mở [http://localhost:5173](http://localhost:5173); trang chủ phải tải được.
2. Gửi GET đến [http://localhost:5000/api/health](http://localhost:5000/api/health). HTTP 200 với `"mongo": true` và `"redis": true` xác nhận cả hai kho đã sẵn sàng.
3. Trên trang chủ, xác nhận đợt sale mẫu xuất hiện.

### Reset đợt sale

Khi backend đang chạy, admin dùng API `POST /api/admin/sales/:id/reset`. API chờ các lượt mua đang xử lý của đợt đó hoàn tất. Trong thời gian chờ và thực hiện reset, lượt mua mới và yêu cầu reset trùng của cùng đợt nhận HTTP 409 với mã `SALE_RESETTING`.

Để reset bằng CLI, dừng backend và giữ MongoDB, Redis hoạt động. Chạy `npm run reset -- --sale <saleId>` trong `backend/`, rồi khởi động lại backend sau khi lệnh hoàn tất.

## Chạy thí nghiệm

Không đo trên `npm run dev`. Nếu khởi động thủ công, nhấn Ctrl+C trong hai terminal dev để giải phóng cổng 5000 và 5173. Nếu dùng script khởi động nhanh, dừng hai dev server và giữ cơ sở dữ liệu bằng lệnh sau.

```powershell
powershell -ExecutionPolicy Bypass -File scripts\stop.ps1 -KeepDb
```

Trên macOS dùng `./scripts/stop.sh --keep-db`. Từ `backend/`, chạy server đo bằng JavaScript đã biên dịch:

```powershell
npm run start:test
```

Trong một terminal khác, từ `loadtest/`, dùng cấu hình mặc định:

```powershell
npm run e1
npm run e2
npm run e3
npm run e4
```

Harness tự reset trước từng lượt. Các lượt chính thức chỉ do người dùng chạy trên máy của mình; không chạy lại E1–E4 chỉ để kiểm tra tài liệu này. E4 là thí nghiệm tùy chọn, có tính phá hủy: nó chủ ý ngắt MongoDB khi Redis còn sống, không phải quy trình phục hồi Redis. Xem [loadtest/README.md](loadtest/README.md) để biết cờ, thủ tục đo, CSV và cách đọc kết quả.

## Kết quả và tài liệu

- [Phân tích E1–E4](docs/analysis.md) và [hình SVG E2 độc lập](docs/images/e2-v1-v2.svg).
- [Runbook phục hồi Redis](docs/redis-recovery.md) dành cho người vận hành sau sự cố.
- [Yêu cầu dự án](docs/SPECS.md).

## Xử lý nhanh

- Docker daemon/Compose không sẵn sàng: mở Docker Desktop rồi kiểm tra `docker compose ps` và `docker compose logs`.
- Cổng 5000 hoặc 5173 bận: không tự kill tiến trình lạ; xem PID/chủ sở hữu theo [scripts/README.md](scripts/README.md), rồi tự quyết định cách xử lý.
- Cổng 27018 hoặc 6379 xung đột: kiểm tra container và cổng đã bind trước khi chạy lại Compose.
- URI MongoDB dùng `27017`: đó là dịch vụ MongoDB của Windows, không phải dữ liệu dự án; sửa lại về `127.0.0.1:27018`.

Hướng dẫn script đầy đủ cũng chỉ vị trí `.dev/logs` và các bước chẩn đoán sâu hơn: [scripts/README.md](scripts/README.md).
