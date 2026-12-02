---
phase: "05"
slug: results-chart-readme-analysis
status: verified
threats_open: 0
asvs_level: 1
created: 2026-11-21
---

# Phase 05 — Xác minh kiểm soát bảo mật

| Ranh giới | Dữ liệu |
|---|---|
| CSV chính thức → bộ sinh → báo cáo và trang E2 | Metadata phiên và số tổng hợp |
| npm registry → frontend | Recharts được duyệt, tarball và integrity |
| Chrome → bản build tĩnh | Chunk cùng origin, aggregate công khai và liên kết điều hướng |
| Runbook → phiên vận hành | Mã sale, điều kiện giữ đóng và kết quả đối soát |

## Threat Register

| Threat ID | Mức | Kiểm soát và bằng chứng | Status |
|---|---|---|---|
| T-05-01 | high | Bộ sinh khóa phiên E2, 60 hàng, 12 nhóm và 5 lượt duy nhất mỗi nhóm. Fixture dữ liệu sai và kiểm tra drift đều đạt. | closed |
| T-05-02 | high | Báo cáo ghi máy đo, pool, chi phí JWT được bỏ qua và phạm vi tương đối. Test đối chiếu số và phương pháp với CSV. | closed |
| T-05-03 | medium | Báo cáo chỉ trích metadata và số tổng hợp. Raw của lượt đo nằm ngoài các tệp xuất bản. | closed |
| T-05-04 | high | Runbook yêu cầu giữ sale đóng, kết thúc lượt mua đang chạy, check/fix/recheck và chỉ mở khi có `KHỚP` cho đúng V2. Test tài liệu và suite reconcile đạt. | closed |
| T-05-05 | medium | Ví dụ runbook che định danh buyer và giữ dữ liệu bàn giao trong hồ sơ vận hành. | closed |
| T-05-06 | medium | README liên kết bằng chứng Windows, ghi macOS chưa chạy runtime và phân biệt smoke với lượt đo chính thức. | closed |
| T-05-07 | high | Route ghi xuất xứ phiên và giới hạn so sánh. Unit test đối chiếu nhận xét với aggregate E2. | closed |
| T-05-08 | high | Validator chỉ render khi đủ 12 khóa duy nhất, đúng nhóm và metric hữu hạn không âm. Ca thiếu, trùng và NaN đạt. | closed |
| T-05-09 | medium | Suspense có trạng thái tải và error boundary đưa về trang chủ. Chrome thử trì hoãn rồi chặn đúng chunk. | closed |
| T-05-10 | high | Manifest, lockfile và cây cài cùng pin 3.10.1. Tarball, integrity và dữ liệu dùng chung đã được kiểm tra. | closed |
| T-05-11 | high | Chrome đối chiếu tooltip, marker, hai bảng và phần nhận xét với CSV đã commit. | closed |
| T-05-12 | medium | Chrome xác nhận 6 SVG có chiều cao hữu hạn, một cột và trang không cuộn ngang ở 6 kích thước. Bảng cuộn trong wrapper. | closed |
| T-05-SC | high | Cổng 05-03 ghi nguyên văn phê duyệt của chủ dự án. Lần tích hợp cài từ exact version, giữ nguyên manifest và lockfile đã commit. | closed |

## Rủi ro đã chấp nhận

WR-01, WR-02 và WR-04 của Phase 02 được công bố cùng điều kiện áp dụng trong [phân tích E1–E4](../../../../docs/analysis.md). Rà soát này ghi nhận 13 mã threat của Phase 05, tất cả có bằng chứng kiểm soát. Bằng chứng UAT cho quy trình vận hành nằm ở 05-UAT.
