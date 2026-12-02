---
phase: "05"
slug: "results-chart-readme-analysis"
status: approved
shadcn_initialized: false
preset: none
created: "2026-11-20"
---

# Phase 05 — Hợp đồng thiết kế giao diện

Phạm vi UI chỉ là WEB-08: công bố bằng chứng E2 đã commit, không phải màn hình theo dõi sale. Nguồn hiển thị là đúng aggregate 12 nhóm trung vị từ các dòng `VALID` của `loadtest/results/e2.csv`: 5 mẫu cho mỗi `(giai đoạn, mode, mức kết nối)`, lấy riêng trung vị `rps`, `p50Ms`, `p95Ms`. Không gọi API, không polling, không cho người dùng chỉnh số liệu hay chạy lại thí nghiệm. Quyết định này giữ trang ổn định khi backend tắt và giữ web, SVG báo cáo, bảng số liệu cùng một nguồn.

## Design System

| Thuộc tính | Giá trị |
|---|---|
| Tool | none — gate shadcn đã xác nhận không có `components.json`; Phase 05 giữ kit CSS cục bộ đã duyệt, không thêm design system |
| Preset | Không áp dụng |
| Thư viện component | React + HTML ngữ nghĩa + `frontend/public/assets/system.css`, `layout.css` và `frontend/src/styles/app.css` |
| Thư viện biểu đồ | Recharts `3.10.1`, chỉ sau checkpoint người dùng xác minh package; nạp lười ở cấp route |
| Thư viện icon | Không dùng icon package; giữ dấu `ring` hiện có |
| Font | Be Vietnam Pro cục bộ, 400 và 500, sau cùng `sans-serif` |

Giữ `product / site-kind other`, nền sáng, `Layout`, `.wrap`, `.task-screen`, `.btn--primary`, `.btn--secondary` và footer `footer--dark` của Phase 04. Không dùng ảnh, hero mới, animation mới hoặc dashboard/card system mới cho trang bằng chứng này. Đây là trang tác vụ công khai, không xuất hiện trong điều hướng chính và không yêu cầu đăng nhập.

## Spacing Scale

Nguồn token: `frontend/public/assets/system.css:57-58`, được dùng sẵn trong `app.css`.

| Token | Giá trị | Cách dùng trên trang kết quả |
|---|---:|---|
| xs | 4px | Khoảng chữ trong legend, đơn vị và nhãn dữ liệu |
| sm | 8px | Nhãn–giá trị và các hàng bảng sát nhau |
| md | 16px | Nội dung chart, tooltip và khoảng trong vùng disclosure |
| lg | 24px | Padding panel/chart và khoảng giữa phần tử cùng nhóm |
| xl | 32px | Khoảng giữa ba chart trong một giai đoạn |
| 2xl | 48px | Khoảng giữa hai giai đoạn |
| 3xl | 64px | Nhịp cấp trang khi còn đủ chiều cao |

Kế thừa căn lề `.wrap` dùng chung của Phase 04 mà không khai báo lại các kích thước shell. Vùng đệm trong biểu đồ trên điện thoại dùng `sm` 8px. Nút và link có vùng chạm tối thiểu 44px. Bảng rộng không được làm tràn toàn trang.

## Typography

Nguồn token: `system.css:68-75, 168, 186-193`. Chỉ dùng hai trọng lượng 400 và 500.

| Vai trò | Cỡ | Trọng lượng | Chiều cao dòng |
|---|---:|---:|---:|
| Nhãn, nguồn dữ liệu, đơn vị | 14px (`--t-small`) | 500 | 1.5 |
| Nội dung, tooltip và ô bảng | 16px (`--t-body`) | 400 | 1.55 |
| Tiêu đề phần/chart | 24px (`--t-h2` hiện hành) | 400 | 1.1 |
| Tiêu đề route | 38–72px (`--t-h1`) | 400 | 1.04 |

Dùng `font-variant-numeric: tabular-nums` cho `req/s`, `ms` và bảng; không dùng chữ nghiêng hay chữ hoa toàn bộ để thay cho phân cấp. Số trong phần mở đầu giữ đúng hai chữ số thập phân của aggregate.

## Color

Nguồn token: `frontend/src/styles/app.css:1-7` và hợp đồng Phase 04.

| Vai trò | Giá trị | Cách dùng |
|---|---|---|
| Dominant (60%) | `#f8f8f8` | Nền route, nền trong chart và vùng đọc số liệu |
| Secondary (30%) | `#eeeeee` | Panel chart, vùng bảng đang mở và nền tooltip trung tính |
| Accent (10%) | `#1f6b3a` | Chuỗi V2, marker V2, nút “Xem số liệu”, link footer và vòng focus trên nền sáng |
| Ink / V1 | `#0a0a0a` | Chuỗi V1, marker V1, chữ và đường trục |
| Destructive | `#a32121` | Chỉ cho trạng thái dữ liệu không khả dụng hoặc lỗi tải route; không dùng để biểu thị mode hay độ trễ |

Accent reserved for: chuỗi V2, marker/legend V2, nút mở/đóng bảng, link “Kết quả thí nghiệm” ở footer và focus visible. V1 luôn là đường `#0a0a0a` liền với marker tròn; V2 luôn là đường `#1f6b3a` nét đứt với marker vuông. Legend có cả tên mode lẫn mẫu nét/marker; không phân biệt mode chỉ bằng màu.

## Route, Layout và Dữ liệu

- Route công khai: `/ket-qua-thi-nghiem`. Khai báo `lazy()` ở module scope của `App.tsx`, render trong `Suspense`; Recharts chỉ được tải khi route này mở. Footer `.legal` có link nội bộ “Kết quả thí nghiệm” cạnh “Flash Sale · {năm}” và credit ảnh; link có `aria-current="page"` khi đang ở route.
- `main#top > section.task-screen > .wrap` mở bằng một `h1` “Kết quả thí nghiệm E2”. Ngay dưới là dòng nguồn: “Số liệu chính thức E2 · 5 lượt VALID mỗi nhóm · trung vị theo từng chỉ số.” Điểm nhấn thị giác chính là nhận xét mở đầu so sánh E2 tại giai đoạn hết hàng với 300 kết nối: “Ở giai đoạn hết hàng với 300 kết nối, V2 đạt 4.044,73 req/s, p50 64,51 ms và p95 113,36 ms, còn V1 đạt 1.740,42 req/s, p50 164,78 ms và p95 222,79 ms.” Kết bằng “So sánh này chỉ áp dụng cho phiên đo đã ghi nhận.”
- Hiện rõ chú thích phương pháp trước chart: dữ liệu được lấy từ CSV E2 đã commit, server và load generator cùng một máy, MongoDB/Redis qua Docker Desktop, `maxPoolSize` 100 và test mode không tính xác minh JWT. Tham chiếu đến báo cáo phân tích E2 chỉ là văn bản thông tin, không phải link trong SPA tĩnh vì tài liệu repository không phải asset được deploy. Không nhồi toàn bộ báo cáo vào route.
- Hai `section` tuần tự, cùng cấu trúc: `h2` “Còn hàng” trước rồi “Hết hàng”. Phần đầu nêu riêng workload: “Còn hàng: các yêu cầu thành công.” / “Hết hàng: các yêu cầu bị từ chối SOLD_OUT.” Không gộp hai giai đoạn vào một chart.
- Mỗi phần có đúng ba chart theo một cột cố định tại mọi breakpoint: “Thông lượng”, “Độ trễ p50”, “Độ trễ p95”. Trục X là “Kết nối” với nhãn 100, 300, 500; trục Y lần lượt là “req/s” hoặc “ms”. Tooltip có giai đoạn, mức kết nối, mode, giá trị và đơn vị. Biểu đồ không được suy ra hay làm tròn lại dữ liệu ngoài quy tắc aggregate.
- Mỗi biểu đồ nằm trong parent có chiều cao xác định: 320px từ 640px, 280px dưới 640px. `ResponsiveContainer` luôn có kích thước khác 0. Thứ tự một cột không đổi ở desktop và mobile: thông lượng → p50 → p95.
- Ngay sau ba chart là một nút thật `type="button"` “Xem số liệu”; không phải link. Nút điều khiển một bảng duy nhất của phần qua `aria-expanded` và `aria-controls`, ban đầu đóng. Khi mở đổi nhãn thành “Ẩn số liệu”, giữ nguyên focus trên nút và không tự cuộn. Bảng hiển thị đủ 3 mức kết nối × 2 mode × 3 chỉ số, không chỉ giá trị đang hover.
- Bảng dùng `table`, `caption` “Trung vị E2 giai đoạn {Còn hàng/Hết hàng}, n = 5 lượt VALID mỗi nhóm”, `thead` và `scope="col"`; cột là Kết nối, Mode, Thông lượng (req/s), p50 (ms), p95 (ms). V1 rồi V2 trong từng mức 100, 300, 500. Wrapper có `overflow-x: auto`, `tabindex="0"`, `aria-label` mô tả cuộn ngang bảng số liệu; tại 390px cho phép cuộn wrapper, không ép cột hoặc làm mất đơn vị.

## Copywriting Contract

| Thành phần | Copy và hành động |
|---|---|
| Link footer | “Kết quả thí nghiệm” |
| H1 | “Kết quả thí nghiệm E2” |
| Nhận xét đầu trang | “Ở giai đoạn hết hàng với 300 kết nối, V2 đạt 4.044,73 req/s, p50 64,51 ms và p95 113,36 ms, còn V1 đạt 1.740,42 req/s, p50 164,78 ms và p95 222,79 ms.” |
| Giới hạn | “So sánh này chỉ áp dụng cho phiên đo đã ghi nhận.” |
| Primary CTA / disclosure | “Xem số liệu”; khi mở: “Ẩn số liệu” |
| Loading | “Đang tải kết quả thí nghiệm…” |
| Empty / unavailable | “Chưa có số liệu E2 hợp lệ” · “Không có đủ năm lượt VALID cho mỗi mode, mức kết nối và giai đoạn. Kiểm tra lại dữ liệu đã commit.” |
| Error | “Không tải được trang kết quả thí nghiệm.” · “Hãy tải lại trang hoặc về trang chủ.” |
| Partial data | Không hiển thị chart/bảng từng phần. Một aggregate thiếu bất kỳ nhóm hoặc chỉ số nào là không khả dụng và dùng nguyên trạng thái “Chưa có số liệu E2 hợp lệ”. |
| Destructive confirmation | Không có hành động phá hủy hay ghi dữ liệu trên route này. |

## Trạng thái, Khả năng tiếp cận và Responsive

- Fallback của `Suspense` dùng `main#top` + `.task-screen` + `.wrap`, một `h1` và `role="status"` với copy tải; không để footer hoặc layout nhảy khi chunk về.
- Dữ liệu tĩnh hợp lệ render cả hai phần hoàn chỉnh; không hiển thị spinner, timestamp cập nhật hay badge “trực tiếp”. Nếu lazy import lỗi, hiển thị lỗi bằng `role="alert"` và link “Về trang chủ”; không có nút retry giả tạo vì không có request dữ liệu độc lập.
- Trạng thái aggregate thiếu/không đúng cardinality render trước chart với heading cấp 2, copy unavailable và link “Về trang chủ”; không cho phần lỗi lộ tên file, stack hay dữ liệu CSV thô.
- Giữ skip link hiện có. Route chỉ có một `h1`; hai giai đoạn là `h2`; ba chart là `h3`. Legend, title chart và bảng nói rõ V1/V2, phase và đơn vị; tooltip chỉ bổ sung, không phải nơi duy nhất có số liệu.
- Tab tới footer link, các nút disclosure và wrapper bảng theo thứ tự đọc. Enter/Space mở hoặc đóng disclosure; focus visible dùng accent hiện có. Không dùng hover làm điều kiện để đọc số. Khi giảm chuyển động, chart/bảng vẫn hiển thị đầy đủ và không thêm animation.
- Kiểm tra tại 1440, 1024, 820, 768, 390 và 320px: `.wrap` giữ hai mép thẳng hàng; 3 chart không chồng legend/trục; nhãn 100/300/500 cùng đơn vị còn đọc được; table chỉ cuộn trong wrapper; footer link đủ 44px; không có cuộn ngang body; keyboard disclosure và focus còn thấy rõ.

## UI Considerations

Probe GSD đã đối chiếu bảy vùng giao diện với 29 trạng thái. Trong đó, 20 trạng thái có tiêu chí cụ thể và 9 trạng thái cần bằng chứng từ trình duyệt. Bảng gộp các trạng thái dùng chung hành vi. Nội dung hiển thị theo bảng `Copywriting Contract`.

| Category | Element(s) | Status | Resolution / Reason |
|---|---|---|---|
| empty, zero-one-many | Hai nhóm kết quả, biểu đồ và bảng | ✅ covered | Chỉ hiển thị kết quả khi đủ 12 nhóm với 5 lượt `VALID` mỗi nhóm. Mỗi giai đoạn có đúng sáu hàng. Dữ liệu rỗng hoặc thiếu dùng trạng thái không khả dụng. |
| loading | Liên kết chân trang, hai nhóm kết quả, biểu đồ, nút mở bảng và bảng | ✅ covered | Khi mở route công khai, giữ khung trang và hiển thị `role="status"` trong lúc tải chunk. Sau khi dữ liệu hợp lệ xuất hiện, nút mở bảng dùng dữ liệu sẵn có và phản hồi ngay. |
| error | Liên kết chân trang, hai nhóm kết quả, biểu đồ, nút mở bảng và bảng | ✅ covered | Lỗi tải chunk hiển thị `role="alert"` và liên kết về trang chủ. Aggregate không hợp lệ dùng trạng thái không khả dụng và liên kết về trang chủ. Hai trạng thái đều ẩn biểu đồ, nút mở bảng và bảng. |
| populated | Hai nhóm kết quả và biểu đồ | ✅ covered | Còn hàng trước Hết hàng, mỗi phần có thông lượng, p50 và p95 ở 100, 300, 500 kết nối. Đơn vị là `req/s` và `ms`. Tên, kiểu nét và marker phân biệt V1 với V2. |
| populated | Bảng số liệu | ✅ covered | Mỗi nút mở hoặc đóng bảng riêng của giai đoạn bằng Enter hoặc Space và giữ focus. Bảng mở có sáu hàng theo 100, 300, 500 kết nối, V1 trước V2 và đủ ba chỉ số. |
| partial | Hai nhóm kết quả và bảng | ✅ covered | Thiếu nhóm hoặc chỉ số hiển thị trạng thái không khả dụng và ẩn cả hai nhóm kết quả cùng các bảng. |
| overflow, long-text | Liên kết chân trang và nhận xét mở đầu | 🧪 backstop | Ở 320 và 390px, kiểm tra nhãn liên kết đủ vùng chạm 44px và còn đọc được cạnh thông tin dự án. Nhận xét xuống dòng trong `.wrap` và giữ đủ số, mode và đơn vị. |
| overflow | Hai nhóm kết quả | 🧪 backstop | Ở các kích thước nêu trong đặc tả, kiểm tra hai nhóm theo một cột, nhãn và đơn vị còn đọc được, trang không cuộn ngang. |
| long-text | Nút mở bảng | 🧪 backstop | Ở 320 và 390px, kiểm tra cả hai nhãn «Xem số liệu» và «Ẩn số liệu» còn đọc được và vùng chạm đạt 44px. |
| overflow | Bảng số liệu | 🧪 backstop | Ở 320 và 390px, kiểm tra wrapper bảng cuộn bằng bàn phím, đầu cột và đơn vị còn đọc được, trang không cuộn ngang. |
| overflow, long-text | Thông báo tải hoặc lỗi | 🧪 backstop | Ở 320 và 390px, kiểm tra thông báo xuống dòng trong khung trang. Ở trạng thái lỗi, liên kết về trang chủ và vòng focus nhìn thấy được. |

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|---|---|---|
| Không áp dụng | Không dùng shadcn hay registry bên thứ ba | Không áp dụng |

## Checker Sign-Off

- [x] Dimension 1 Copywriting: PASS
- [x] Dimension 2 Visuals: PASS
- [x] Dimension 3 Color: PASS
- [x] Dimension 4 Typography: PASS
- [x] Dimension 5 Spacing: PASS
- [x] Dimension 6 Registry Safety: PASS
- [x] Dimension 7 Inventory Provenance: PASS — không áp dụng vì Tool: none

**Approval:** approved 2026-11-20
