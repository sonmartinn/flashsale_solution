---
status: resolved
trigger: "Phase 02 WR-03 reset đồng thời với mua"
created: 2026-12-03T08:28:09Z
updated: 2026-12-03T10:01:47Z
---

## Current Focus

bug_class: concurrency
hypothesis: Reset có thể đặt lại trạng thái trong khi một lượt mua đã trừ kho còn chờ ghi đơn hoặc bù trừ.
test: Bộ hồi quy qua router Express kiểm soát thời điểm đọc cache, ghi đơn, hoàn kho và ghi nhật ký. Bộ tích hợp bổ sung chạy đường mua và reset với MongoDB và Redis thật.
expecting: Reset ghi sau khi các lượt mua trước đó kết thúc. Lượt mua mới nhận 409 SALE_RESETTING trong toàn bộ thời gian reset.
next_action: Đã bổ sung kiểm thử cạnh tranh trên MongoDB và Redis thật theo yêu cầu của người dùng.

reasoning_checkpoint:
  hypothesis: Hai đường ghi có cùng saleId thiếu điều phối nên một lượt mua của đợt cũ có thể ghi đơn hoặc hoàn kho vào đợt vừa reset.
  confirming_evidence:
    - Phiên tái hiện trước sửa dùng service đã biên dịch với model và Redis giả, cho thấy V1 và V2 có thể còn 1 đơn khi kho là 100 nếu trì hoãn Order.create.
    - Cùng thiết lập đó, việc trì hoãn hoàn kho ở V1 và V2 cho phép số lượng lên 101 sau khi reset về 100.
    - Mã API chỉ chia sẻ callback xóa cache và reset thực hiện các bước ghi MongoDB, Redis riêng.
  falsification_test: Nếu reset trên mã gốc luôn chờ dẫu đã khởi động và thao tác mua cũ vẫn bị giữ tại bước ghi đơn hoặc hoàn kho, giả thuyết sai.
  fix_rationale: Dùng bộ điều phối theo saleId chuẩn hóa trong mỗi API app. Chặn lượt mua mới trước khi chờ, giữ lượt mua cũ đến hết phần ghi đơn hoặc hoàn kho và giữ trạng thái reset qua bước xóa cache.
  blind_spots: Kiểm thử tích hợp chạy trong một tiến trình API. CLI chỉ dùng khi backend đã dừng.
  candidate_causes:
    - "code: Luồng mua và luồng reset không quy định thứ tự khi dùng cùng saleId."
    - "environment: Độ trễ MongoDB hoặc Redis có thể kéo dài cửa sổ xen kẽ. Trạng thái sai đã tái hiện bằng các promise điều khiển được, nên không phụ thuộc máy hoặc cấu hình cụ thể."
  and_gate: "Không có nguyên nhân độc lập thứ hai. Cần reset xen vào trước khi lượt mua cùng đợt kết thúc để quan sát lỗi thứ tự."

## Symptoms

expected: Khi reset thành công, số đơn và tồn kho phản ánh trạng thái mới của đợt sale.
actual: Review Phase 02 WR-03 ghi nhận thao tác từ lượt mua cũ có thể làm lệch trạng thái sau reset.
errors: Hồ sơ review không ghi mã lỗi đặc trưng.
reproduction: Cạnh tranh giữa reset và lượt mua đang xử lý trên cùng sale, theo review Phase 02.
started: Đã được ghi nhận trong review Phase 02. Chưa xác định commit phát sinh.

## Eliminated

- hypothesis: Tính nguyên tử của bước trừ kho hoặc của Redis multi bảo vệ toàn bộ reset và mua.
  evidence: Bước ghi đơn diễn ra sau trừ kho. Reset cập nhật MongoDB và Redis bằng các thao tác riêng. Các thao tác nguyên tử hiện có chỉ bảo vệ phần cập nhật của từng kho.
- hypothesis: Callback xóa cache hoặc kiểm tra stats sau reset xác nhận mọi lượt mua cũ đã kết thúc.
  evidence: Callback chỉ xóa dữ liệu sale đã cache. CheckPreRun chỉ kiểm tra giá trị của một lần đọc stats.

## Evidence

- timestamp: 2026-12-03T08:29:08Z
  checked: [sale-admin.service.ts](../../../backend/src/services/sale-admin.service.ts)
  found: Reset ghi FlashSale, xóa đơn và biến động kho, đặt lại Redis, ghi nhật ký reset rồi xóa cache. Cả luồng dùng lại cùng saleId.
  implication: Reset không có bước chờ những lượt mua đang xử lý của sale hoàn tất.
- timestamp: 2026-12-03T08:29:08Z
  checked: [purchase.service.ts](../../../backend/src/services/purchase.service.ts) và [Order model](../../../backend/src/models/order.ts#L21)
  found: V1/V2 ghi đơn riêng sau khi trừ kho. Nếu phải hoàn kho, V1 dùng saleId để cộng vào MongoDB, V2 cộng vào khóa Redis của saleId. Chỉ mục duy nhất bảo vệ từng cặp saleId và userId.
  implication: Đơn từ lượt mua cũ có thể tồn tại cùng tồn kho vừa nạp. Hoàn kho muộn có thể cộng vào kho mới. Chỉ mục duy nhất vẫn áp dụng cho mỗi người, còn tổng đơn có thể lệch so với tồn kho.
- timestamp: 2026-12-03T08:29:08Z
  checked: [Khởi tạo router](../../../backend/src/routes/index.ts#L20), [CLI reset](../../../backend/scripts/reset.ts#L53) và [session loadtest](../../../loadtest/lib/session.ts#L80)
  found: API kết nối hai service qua callback xóa cache của reset. CLI tạo service trong tiến trình riêng. Bộ đo đọc stats sau reset. Timeout phía client không xác nhận handler backend đã kết thúc.
  implication: Bản sửa ở API cần bao phủ toàn bộ vòng đời mua. Nếu chọn điều phối trong tiến trình, phạm vi bảo vệ chỉ là API của tiến trình đó và phải xác định điều kiện chạy CLI.
- timestamp: 2026-12-03T08:31:08Z
  checked: [checks.test.ts](../../../loadtest/test/checks.test.ts)
  found: 21/21 test đạt, gồm 10 ca checkPreRun. Launcher tsx báo lỗi uv_os_get_passwd trong môi trường hiện tại, nên chạy JavaScript biên dịch bằng TypeScript trong thư mục tạm.
  implication: Có bằng chứng thực thi cho kiểm tra stats tĩnh. Chẩn đoán cạnh tranh dựa trên mã nguồn. Phiên này không chạy ca cạnh tranh với MongoDB và Redis hay đo lại E1–E4.
- timestamp: 2026-12-03T09:20:06Z
  checked: Hồi quy backend/test/sale-reset-race.test.ts trên mã trước sửa, chạy Node trên JavaScript do tsc biên dịch.
  found: 5/6 ca thất bại như dự kiến. V0, V1 và V2 trả 201 cho lượt mua chen vào reset. V1 và V2 đều có tồn kho 101 thay vì 100 sau khi mở bước hoàn kho đã bị trì hoãn. Ca retry reset sau lỗi vẫn đạt.
  implication: Luồng chính của API tái hiện lỗi thứ tự mà không cần máy chủ cơ sở dữ liệu.
- timestamp: 2026-12-03T09:23:35Z
  checked: Typecheck, build và kiểm thử JavaScript biên dịch sau sửa.
  found: npm run typecheck và npm run build đạt ở backend và frontend. Sáu ca hồi quy ban đầu và 126 ca auth, errors, object-id, validate, cli-args đều đạt.
  implication: API áp dụng bảo vệ qua router, giữ mã lỗi có sẵn trong các suite lân cận và trả stock 100 sau reset ở hai nhánh hoàn kho.
- timestamp: 2026-12-03T09:25:16Z
  checked: Bộ hồi quy cuối cùng trên mã đã sửa, bản sao HEAD riêng và bản sao mã đã sửa với một thay đổi kiểm tra độ nhạy.
  found: Mã đã sửa đạt 7/7, gồm ca cache đang đọc, hai lượt mua cùng đợt chờ đồng thời, reset trùng và reset đợt khác. Bản sao HEAD thất bại 6/7 như dự kiến. Bỏ await ở lệnh gọi xử lý mua làm 5 ca thất bại, gồm tồn kho 101 ở V1/V2. Ba lượt chạy lại mã đã sửa đều đạt 7/7. CLI biên dịch in cảnh báo dừng backend và trả mã 1 khi nhận saleId không hợp lệ.
  implication: Bộ kiểm thử phân biệt lỗi thật và phát hiện việc nhả lượt mua quá sớm. Cả reset thành công và reset lỗi đều nhả đợt để yêu cầu tiếp theo có thể chạy.

## Resolution

root_cause: Reset và toàn bộ vòng đời của lượt mua cùng ghi lên đợt có chung saleId mà thiếu cơ chế điều phối theo đợt. Phần ghi đơn và hoàn kho của lượt mua đã bắt đầu có thể chạy sau khi reset đã đặt lại trạng thái.
oracle_type: specified
fix: Router tạo một bộ điều phối theo saleId chuẩn hóa và truyền cho cả luồng mua lẫn reset. Luồng mua giữ lượt đến hết ghi đơn hoặc bù trừ. API reset chặn lượt mua mới và reset trùng bằng 409 SALE_RESETTING, chờ các lượt cũ, rồi thực hiện các bước reset và xóa cache. Hướng dẫn CLI yêu cầu dừng backend.
verification:
  target_test: { result: pass, suite: backend/test/sale-reset-race.test.ts, passed: 7, repeated_runs: 3 }
  mutation_check:
    result: skipped
    reason_if_skipped: Repo chưa cấu hình Stryker.
    mutant_killed: Bản sao JavaScript bỏ await trước buyHandlers bị phát hiện ở 5/7 ca.
  no_op_deletion: { result: pass, deletion_justified_by_rca: false }
  adjacent_tests:
    result: pass
    suites_run: [auth, errors, object-id, validate, cli-args]
    passed: 126
  revert_and_reconfirm:
    result: pass
    bug_returned_on_revert: true
    fixed_on_reapply: true
    evidence: Dùng cùng bộ test trên bản sao HEAD riêng để giữ nguyên sửa đổi trong workspace.
  guardrail_verdict: accepted
  typecheck_and_build: Typecheck đạt ở backend, frontend và loadtest. Build đạt ở backend và frontend.
  test_runner: tsx lỗi uv_os_get_passwd trong sandbox Windows. Dùng tsc biên dịch test và Node chạy JavaScript.
  live_verification:
    suite: backend/test/integration/admin.test.ts
    result: pass
    stores: MongoDB 7.0 tại 127.0.0.1:27018 và Redis 7.4 tại 127.0.0.1:6379 qua Docker Compose.
    isolation: MongoDB flashsale_test_admin_<pid> và các khóa của sale thử trong Redis db 10. Dọn database test và các khóa đã tạo sau khi chạy.
    cases: Năm ca qua HTTP. V0/V1/V2 đợi ghi đơn. V1/V2 đợi hoàn kho và ghi nhật ký khi chỉ mục MongoDB trả E11000. Điểm dừng kiểm soát thứ tự, các lệnh ghi dùng model và client thật.
    observations: Yêu cầu mua mới và reset trùng nhận 409 SALE_RESETTING. Sau reset, MongoDB và Redis cùng có kho 10, số đơn và số người mua trên Redis đều bằng 0, nhật ký chỉ còn biến động reset. Cùng người dùng mua được sau reset trong cả ba mode.
    repeated_runs: Bộ admin đạt 21/21. Năm ca WR-03 đạt trong ba lượt chạy lại riêng. Lượt chạy chung các bộ admin, buy, compensation, reset và sale-reset-race đạt 96/96.
    sensitivity_check: Bỏ await trước buyHandlers trong một bản JavaScript thử khiến cả năm ca thất bại. Quan sát được một đơn cũ còn lại ở V2 và một lần hoàn kho V2 đưa kho lên 11 thay vì 10.
    test_runner: Dùng tsc biên dịch và Node chạy JavaScript vì tsx lỗi uv_os_get_passwd trong sandbox Windows. Lượt chạy chung 96 ca dùng tsx ngoài sandbox.
  closure: Người dùng xác nhận đóng phiên theo kết quả tự động ngày 2026-12-03.
files_changed:
  - backend/src/services/sale-operation-gate.ts
  - backend/src/services/purchase.service.ts
  - backend/src/services/sale-admin.service.ts
  - backend/src/routes/index.ts
  - backend/src/controllers/sale.controller.ts
  - backend/src/utils/http-error.ts
  - backend/scripts/reset.ts
  - backend/test/sale-reset-race.test.ts
  - backend/test/integration/admin.test.ts
  - README.md

## Ngăn tái diễn

- **Mã nguồn.** Reset dùng lại `saleId` và cập nhật kho, đơn hàng qua nhiều thao tác. Một lượt mua đang xử lý vẫn có thể ghi đơn hoặc hoàn kho vào trạng thái mới vì API chưa điều phối toàn bộ hai luồng theo đợt sale.
- **Môi trường và vận hành.** Độ trễ ghi vào MongoDB hoặc Redis kéo dài khoảng thời gian hai luồng có thể xen vào nhau. Bộ đo reset giữa các lần chạy rồi kiểm tra một lần đọc stats, nên không quan sát được lượt mua cũ vẫn đang xử lý.
- **Khoảng trống kiểm thử.** Kiểm tra preflight xác nhận trạng thái sau reset. Trước WR-03 chưa có ca kiểm soát thứ tự giữa reset, ghi đơn và hoàn kho trên cùng đợt sale. Review Phase 02 đã ghi nhận khoảng trống này.
- **Kiểm thử hồi quy.** [sale-reset-race.test.ts](../../../backend/test/sale-reset-race.test.ts#L181) giữ lượt mua tại bước đọc cache, ghi đơn hoặc hoàn kho, rồi kiểm tra reset chỉ ghi khi các lượt mua cũ đã kết thúc. Cả 7 ca đều đạt.
