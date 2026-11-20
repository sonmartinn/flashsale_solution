---
phase: 05-results-chart-readme-analysis
plan: "01"
subsystem: docs
tags: [e2, csv, medians, reporting, redis, mongodb]
provides:
  - Aggregate E2, SVG và bảng Markdown cùng dùng CSV chính thức
  - Báo cáo ba câu hỏi nghiên cứu và các rủi ro đã chấp nhận
affects: [05-02, 05-03, 05-04]
key-files:
  created: [scripts/generate-e2-artifacts.mjs, scripts/test/e2-artifacts.test.mjs, frontend/src/data/e2-results.ts, docs/images/e2-v1-v2.svg, docs/analysis.md]
  modified: [.gitattributes]
requirements-completed: [DOC-02, DOC-03, DOC-05]
completed: 2026-11-20
---

# Kết quả plan 05-01

**CSV E2 chính thức sinh cùng một bộ 12 nhóm trung vị cho TypeScript, bảng Markdown và hình SVG sáu ô. Báo cáo đối chiếu cả bốn thí nghiệm và nêu rõ điều kiện tính đúng.**

- Task 05-01-01 triển khai bộ sinh `--write`/`--check` và kiểm thử số liệu, miền dữ liệu, các trường CSV có dấu nháy, provenance và drift. Commit `5be3d98`.
- Task 05-01-02 trả lời ba câu hỏi của SPECS §2, công bố WR-01/02/04 và giải thích vai trò của MongoDB và Redis. Test đối chiếu số E1/E3/E4 và câu dẫn E2 với CSV.
- Bổ sung thuộc tính Git `eol=lf` cho ba đích sinh để checkout Windows vẫn qua kiểm tra từng byte. Quy trình phục hồi được dẫn trong báo cáo và sẽ có tệp ở plan 05-02.

## Kiểm tra

- `node --test scripts/test/e2-artifacts.test.mjs` đạt 22/22.
- `node scripts/generate-e2-artifacts.mjs --check` in `E2 artifacts are current`.
- `npm.cmd --prefix frontend run typecheck` và `npm.cmd --prefix frontend run build` đạt.
- Số đo nguồn giữ nguyên. Các kiểm tra dùng CSV và fixture cục bộ.
