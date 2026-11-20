# Phase 05: Results Chart, README & Analysis - Research

**Researched:** 2026-11-20  
**Domain:** Reproducible experiment reporting, static React data visualization, and Redis recovery documentation  
**Confidence:** MEDIUM

<user_constraints>
## User Constraints (from CONTEXT.md)

Khi lập kế hoạch, đã đối chiếu lại 16 quyết định với `05-CONTEXT.md` sau khi chuẩn hóa nhãn để GSD đọc được. Nội dung các quyết định và kết luận nghiên cứu giữ nguyên.

### Locked Decisions

#### README

- **D-01** — Mở đầu bằng lệnh khởi động và dừng cho Windows và macOS. Đặt các bước cài đặt và chạy thủ công ngay sau đó để người vừa clone có thể làm theo từ đầu. Nêu rõ cặp script Bash chưa chạy thử trên macOS.
- **D-02** — Ghi các bước chuẩn bị, `npm run start:test` và lệnh chạy từng thí nghiệm E1–E4 với cấu hình mặc định. Liên kết tới `loadtest/README.md` để tra tham số, quy trình đo và cách đọc CSV.
- **D-03** — Kết thúc phần khởi động bằng ba kiểm tra nhanh. Mở trang chủ, kiểm tra `/api/health` và xác nhận đợt sale mẫu đã xuất hiện.
- **D-04** — Ghi cách kiểm tra nhanh khi Docker chưa chạy, cổng bị chiếm hoặc MongoDB dùng sai cổng. Địa chỉ MongoDB của dự án là `127.0.0.1:27018`. Dẫn sang `scripts/README.md` để tra log và các lỗi khác.

#### Biểu đồ V1–V2 trên web

- **D-05** — Đặt liên kết «Kết quả thí nghiệm» ở chân trang cạnh thông tin dự án.
- **D-06** — Hiển thị hai phần trên cùng trang, một phần cho giai đoạn còn hàng và một phần cho giai đoạn hết hàng. Dùng Recharts, nạp lười và lấy số liệu từ CSV E2 đã commit.
- **D-07** — Dưới biểu đồ mỗi phần, đặt nút «Xem số liệu» để mở bảng thông lượng, p50 và p95 theo mức kết nối.
- **D-08** — Mở đầu bằng một nhận xét so sánh V1–V2 có số liệu, nêu rõ giai đoạn đo và số kết nối.

#### Báo cáo

- **D-09** — Tổ chức phần kết quả theo ba câu hỏi nghiên cứu ở SPECS §2. Dùng số liệu chính thức của E1–E4 làm bằng chứng cho từng câu trả lời.
- **D-10** — Dùng một hình E2 độc lập với trang web, có ô riêng cho thông lượng, p50 và p95, phân biệt giai đoạn còn hàng với hết hàng.
- **D-11** — Phần văn bản nêu xu hướng từng giai đoạn và mức tải có chênh lệch đáng chú ý. Bảng giữ số liệu của cả ba mức 100, 300 và 500 kết nối.
- **D-12** — Đặt mục phương pháp trước phần kết quả. Ghi cấu hình máy, `maxPoolSize` và việc chế độ test bỏ qua chi phí JWT. Nêu rõ server và bộ bắn tải chạy chung một máy, MongoDB và Redis đi qua mạng Docker Desktop, và số liệu chỉ dùng để so sánh tương đối.

#### Quy trình phục hồi Redis

- **D-13** — Viết tài liệu riêng trong `docs/` và đặt liên kết từ README và bài phân tích.
- **D-14** — Đặt checklist và điều kiện mở lại sale ở đầu. Sau đó ghi lệnh và cách đọc kết quả cho từng bước. Giữ sale V2 đóng, đợi các lượt mua đang chạy kết thúc, kiểm tra Redis và đối soát theo ID đợt sale. Chạy `reconcile --fix` rồi kiểm tra lại sạch trước khi mở bán, theo SPECS §8 và hợp đồng CLI.
- **D-15** — Minh họa hai kết quả theo thông báo thực của CLI, một trường hợp còn lệch trước khi sửa và một kết quả sạch sau khi sửa.
- **D-16** — Nếu kiểm tra lại vẫn còn lệch, giữ sale đóng. Lưu ID đợt sale và đầu ra đối soát trước và sau khi sửa để bàn giao.

#### Quyết định từ các phase trước

- Dùng các CSV chính thức E1–E3 từ `e07e0db` và E4 từ `8f08e3c`. Lượt chạy thử chỉ phục vụ xác minh. Tính riêng trung vị của thông lượng, p50 và p95 qua các lượt E2 hợp lệ, theo mode, số kết nối và giai đoạn.
- Giải thích đầy đủ đánh đổi V1/V2, kể cả cửa sổ hết hàng giả ở V1, khả năng mất khoảng 1 giây dữ liệu với AOF `everysec` và tình huống Node dừng giữa Lua và ghi đơn. Phân biệt thí nghiệm ngắt MongoDB E4 với quy trình Redis sập.
- Ghi WR-01 về hoàn kho khi kết quả ghi đơn còn mơ hồ, WR-02 về lệnh Redis có thể gửi lại khi kết nối lại và WR-04 về trộn chế độ qua hai kho. Nêu rõ điều kiện bảo đảm của V1/V2 là mọi lượt mua dùng đúng mode của đợt sale.

### the agent's Discretion

- Chọn đường dẫn trang kết quả, tên file trong `docs/`, màu biểu đồ, định dạng hình và cách dựng từ CSV dựa trên cấu trúc repo. Bố cục và nguồn số liệu tuân theo các quyết định trên.

### Deferred Ideas (OUT OF SCOPE)

Chưa ghi nhận.
</user_constraints>

## Project Constraints (from AGENTS.md)

- `docs/SPECS.md` là nguồn yêu cầu duy nhất; TypeScript phải `strict`, và hoàn tất mã đòi `typecheck` cùng `build` đạt. [VERIFIED: AGENTS.md:3-16]
- Không đọc, tạo, in hoặc commit `backend/.env`; không tự cài phần mềm, kill tiến trình lạ, hoặc chạy `docker compose down -v`. [VERIFIED: AGENTS.md:20-28]
- Số liệu chính thức chỉ do người dùng chạy; đo trên `npm run start:test` đã biên dịch, reset trước mỗi lượt, không đo trên dev; lỗi thật chỉ gồm 5xx và lỗi kết nối. [VERIFIED: AGENTS.md:18-24]
- README phải giữ MongoDB dự án ở `127.0.0.1:27018`, không phải dịch vụ Windows ở 27017; mọi script PowerShell mới phải tương thích PowerShell 5.1 và Bash mới phải tương thích Bash 3.2. [VERIFIED: AGENTS.md:22-31]
- Không sửa `.claude/CLAUDE.md`, không push, không chạm/merge/xóa worktree cũ; giữ thay đổi không liên quan của người khác. [VERIFIED: AGENTS.md:27-31,61-66]
- `backend/package.json`, không phải ghi chú cũ, là chuẩn cho `start:test`: `"start:test": "npm run build && dotenv run -q --override -f .env.test -- node dist/server.js"`. [VERIFIED: backend/package.json:9-19]

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| WEB-08 | Trang web hiển thị biểu đồ so sánh V1 với V2 (Recharts, nạp lười) từ CSV của E2 | Aggregate 12 nhóm trung vị từ CSV chính thức; route công khai, footer link, `lazy` + `Suspense`, bảng ẩn/hiện và browser check. |
| DOC-01 | README hướng dẫn chạy từ đầu trên máy vừa clone | README order, actual package scripts, health/UI/sample-sale checks, Windows evidence and macOS wording identified. |
| DOC-02 | Phân tích bằng E1–E3/E4, biểu đồ, phương pháp và giới hạn | Official sample criteria, medians, environment fields, separate static E2 figure, and three research-question outline specified. |
| DOC-03 | Đánh đổi/rủi ro V1/V2 | SPECS risks and accepted WR-01/02/04 are enumerated without presenting them as fixed. |
| DOC-04 | Runbook Redis crash, reconcile `--fix` before reopening V2 | CLI arguments, messages, exit codes, and the required no-active-purchases precondition were read from source. |
| DOC-05 | Lý do Redis key-value và MongoDB document | Canonical stock/buyer keys, MongoDB source-of-truth role, and flexible product `attributes` are documented from SPECS. |
</phase_requirements>

## Summary

Build Phase 05 around the committed results, never a new benchmark. The canonical input is the official E1–E3 session committed in `e07e0db` and the official E4 row committed in `8f08e3c`; Phase 03 already verified that E2 contains exactly 60 `VALID` rows: 3 connection levels × 2 modes × 2 phases × 5 measured runs. [VERIFIED: .planning/phases/03-experiments-e1-e4/03-05-SUMMARY.md:44-65] The chart and report therefore need one deterministic aggregate: retain only `status=VALID`, group by `(connections, mode, phase)`, and take the median of the five `rps`, `p50Ms`, and `p95Ms` values independently. This is also the frozen Phase 3 contract, not a new statistical choice. [VERIFIED: .planning/phases/03-experiments-e1-e4/03-CONTEXT.md:167-183]

Documentation is the priority deliverable. It must first make a clean clone usable, then state the evidence and limits plainly, including the current macOS status: syntax/compatibility checks exist but runtime testing on macOS has not happened. [VERIFIED: README.md:9-20] The report must separate an E4 MongoDB outage from a Redis outage runbook: E4 is evidence of an undersell-only drift and successful repair, whereas the runbook is the operator procedure to restore Redis from MongoDB before a V2 sale reopens. [VERIFIED: .planning/phases/03-experiments-e1-e4/03-06-SUMMARY.md:50-72]

**Primary recommendation:** Create one tested E2 aggregate module derived from the committed CSV; consume that one module in both a standalone report SVG and a public, route-level lazy-loaded Recharts page, while writing README, analysis, and recovery runbook before the cuttable web page.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|--------------|----------------|-----------|
| Reproducible E2 median aggregate | Build/static data | Browser | The committed CSV is canonical; the browser must display a fixed derivative and must not fetch or recompute experiments. |
| Independent report figure | Static documentation | Build/static data | The report artifact must remain readable without the SPA or backend. |
| Results route and disclosure table | Browser / Client | Build/static data | React renders the route, accessible toggle and responsive chart from static aggregate data. |
| README and risk analysis | Repository documentation | — | These explain execution and evidence; they do not alter runtime behavior. |
| Redis recovery | API/Backend CLI operator workflow | Database / Storage | `reconcile` reads MongoDB truth and rewrites Redis only after traffic has stopped. |

## Official Evidence and Aggregate Contract

### Fixed sample selection

Use only the E2 rows whose `status` is `VALID`; do not drop slow runs, rerun a sample, average values, or include warm-ups/smokes. The Phase 3 scenario says, verbatim, `"Mọi lượt đo đều được ghi, kể cả lượt có lỗi thật: không bỏ, không cắt, không chạy lại lượt nào."` [VERIFIED: loadtest/scenarios/e2-performance.ts:7-12] The same source defines the complete measured domains as `const MODES: readonly Mode[] = ["v1", "v2"];` and `const PHASES: readonly PhaseName[] = ["in_stock", "sold_out"];`. [VERIFIED: loadtest/scenarios/e2-performance.ts:26-29]

The official E2 header begins `session,date,gitCommit,nodeVersion,os,cpuModel,cpuCount,totalMemGB,maxPoolSize,connections,mode,run,phase,requests,totalQty,durationMs,rps,p50Ms,p95Ms`, and its rows record the source revision `030d691`, Node `v24.22.1`, Windows `10.0.26300`, an i7-11370H, 8 logical CPUs, 15.70 GiB memory and `maxPoolSize` `100`. [VERIFIED: loadtest/results/e2.csv:1-61] The report must identify this as one-machine, Docker Desktop-networked relative-comparison evidence, not a production capacity claim. [VERIFIED: loadtest/README.md:365-372]

### Required median table

These are the reproducible medians recomputed from all five valid rows in each group; retain two decimals in the data source, and choose the display rounding consistently in both chart table and report. [VERIFIED: loadtest/results/e2.csv:1-61]

| Connections | Phase | V1 req/s | V1 p50 / p95 (ms) | V2 req/s | V2 p50 / p95 (ms) |
|------------:|-------|----------:|------------------:|----------:|------------------:|
| 100 | Còn hàng | 812.09 | 119.84 / 155.77 | 1560.90 | 60.09 / 93.65 |
| 100 | Hết hàng | 1555.69 | 60.63 / 92.17 | 3718.69 | 26.10 / 43.30 |
| 300 | Còn hàng | 607.59 | 480.33 / 608.43 | 1342.21 | 215.23 / 267.51 |
| 300 | Hết hàng | 1740.42 | 164.78 / 222.79 | 4044.73 | 64.51 / 113.36 |
| 500 | Còn hàng | 1067.70 | 435.43 / 606.70 | 1853.37 | 240.47 / 321.42 |
| 500 | Hết hàng | 2425.33 | 184.60 / 274.79 | 4302.70 | 104.57 / 218.44 |

At all listed levels this official session favors V2 on throughput and both latency measures. The most concise lead can cite, for example, the 300-connection sold-out phase: V2 median `4044.73 req/s`, `64.51 ms` p50 and `113.36 ms` p95 versus V1 `1740.42 req/s`, `164.78 ms` p50 and `222.79 ms` p95. This is a comparison inside this recorded environment, not a general performance guarantee. [VERIFIED: loadtest/results/e2.csv:21-40]

### Evidence for the three research questions

| SPECS §2 question | Official evidence the analysis must use | Required conclusion boundary |
|---|---|---|
| Which mode prevents oversell? | E1 has five V0 oversells of 899, 900, 594, 233 and 739; all five V1 and all five V2 rows end with 100 orders, 100 distinct users and final stock 0. [VERIFIED: loadtest/results/e1.csv:2-16] | Say this demonstrates the recorded concurrent experiment, not a universal proof beyond the stated mode/conditions. |
| How much does Redis improve performance? | The 12-group E2 median table above, split into in-stock and sold-out phases. | Explain both phases; do not collapse them into one number because sold-out traffic is intentionally 409-heavy. |
| What risks and recovery trade-offs remain? | E3 records one success, nine duplicate rejections and no stock leak in all five V1 and V2 runs; E4 records 408 orders from stock 1,000, a 74-unit undersell-only drift, then clean reconciliation after fix. [VERIFIED: loadtest/results/e3.csv:2-11] [VERIFIED: loadtest/results/e4.csv:2] | Distinguish deliberate MongoDB interruption in E4 from Redis failure, and document the residual risks rather than claiming recovery removes them. |

## Standard Stack

### Core

| Library / facility | Version | Purpose | Why standard here |
|---|---:|---|---|
| React `lazy` + `Suspense` | React `^19.3.1` already installed | Route-level code splitting for the results page | `lazy` defers code until first render and requires a `Suspense` fallback. [CITED: https://react.dev/reference/react/lazy] |
| Recharts `3.10.1` [WARNING: flagged as suspicious — verify before using.] | exact pin proposed; not installed | Responsive static comparison chart | Locked by D-06 and SPECS names it as the chart-library example. The installed React range is compatible according to registry peer metadata, but the legitimacy gate marks the package SUS because the package was modified on 2026-11-17. [ASSUMED] |
| Vite raw import or generated aggregate source | Vite `^8.3.5` already installed | Bring committed E2 data into the frontend build, not from an API | Vite supports a `?raw` asset import as a string. [CITED: https://vite.dev/guide/assets.html] |
| Native Node test runner | Node `v24.22.1` installed; `tsx` already dev dependency | Check aggregate cardinality, selection and medians without a browser-only test library | The frontend's existing test command uses `node --import tsx --test "test/*.test.ts"`. [VERIFIED: frontend/package.json:9-27] |

### Supporting

| Facility | Purpose | When to use |
|----------|---------|-------------|
| `ResponsiveContainer` | Chart resizes with the parent container. [CITED: https://recharts.github.io/en-US/api/ResponsiveContainer/] | Wrap each chart and give the parent a non-zero height/aspect ratio. |
| Static SVG under `docs/` | Standalone report figure that has no SPA dependency | Generate it from the same checked median aggregate; embed it from the analysis Markdown. [ASSUMED] |
| Existing `task-screen`, `wrap`, `btn`, footer styles | Preserve Phase 04 visual system and accessible task-page behavior | Use for the results route, disclosure button and footer entry point. [VERIFIED: frontend/src/pages/AdminPage.tsx:224-238] [VERIFIED: frontend/src/styles/app.css:57-62] |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| A fixed E2 aggregate module derived from CSV | Fetching a runtime CSV/API | Do not use: it makes an official, committed artifact depend on runtime server/network state and creates an unnecessary API surface. [ASSUMED] |
| Route-level lazy loading | Static import of the chart page | Do not use: D-06 locks lazy loading and Recharts should not enter the landing-page bundle. [VERIFIED: .planning/phases/05-results-chart-readme-analysis/05-CONTEXT.md:32-35] |
| Separate report SVG | Screenshot or iframe of the SPA chart | Do not use: D-10 requires a figure independent of the web page. [VERIFIED: .planning/phases/05-results-chart-readme-analysis/05-CONTEXT.md:38-42] |

**Installation:**

```bash
npm --prefix frontend install --save-exact recharts@3.10.1
```

This command is a planning instruction only. It requires a `checkpoint:human-verify` first because package legitimacy reported `SUS`; do not substitute a caret range that would pick the newly published `3.11.0`. [ASSUMED]

## Package Legitimacy Audit

| Package | Registry | Age / source | Source repo | Verdict | Disposition |
|---------|----------|--------------|-------------|---------|-------------|
| `recharts@3.10.1` | npm | Package created 2015; selected version published 2026-07-25 | `github.com/recharts/recharts` | SUS — seam reason: `too-new` (latest package update 2026-11-17) | Flagged — planner must add `checkpoint:human-verify` before install. [ASSUMED] |

**Packages removed due to [SLOP] verdict:** none.  
**Packages flagged as suspicious [SUS]:** `recharts`.

The exact registry query reported peer ranges that include React 19 and no `postinstall` field in its lifecycle-script result; this does not override the SUS verdict or authorize installation. [ASSUMED]

## Architecture Patterns

### System Architecture Diagram

```text
Committed official CSVs (E1–E4)
             |
             +--> checked E2 selector/median aggregate
             |       |                 |
             |       |                 +--> docs E2 SVG --> docs analysis.md
             |       |
             |       +--> /ket-qua-thi-nghiem lazy route --> Recharts sections
             |                                          |--> “Xem số liệu” table
             |
             +--> README + analysis evidence / limits

Operator: keep V2 sale closed --> reconcile --sale <id> --> drift?
                                                   | no --> record clean, then reopen by approved procedure
                                                   | yes
                                                   v
                                            reconcile --sale <id> --fix
                                                   |
                                              re-check clean?
                                                   | yes --> record before/after, then reopen
                                                   | no  --> keep closed and hand off evidence
```

### Recommended Project Structure

```text
frontend/
├── src/data/e2-results.ts          # checked aggregate derived from committed E2 CSV
├── src/pages/ResultsPage.tsx       # default export, only loaded at public results route
├── src/styles/app.css               # additive route/chart/table rules in existing style system
└── test/e2-results.test.ts          # selection, group count, medians and no-smoke guard
docs/
├── analysis.md                      # methods, questions, evidence, risks, NoSQL rationale
├── redis-recovery.md                # operator runbook
└── images/e2-v1-v2.svg             # independent generated figure
```

### Pattern 1: One aggregate, two presentations

**What:** Derive a typed 12-record aggregate from canonical `e2.csv`; the chart table and the report SVG must read the same values. Include the source session/revision/environment beside the aggregate or its generator. [ASSUMED]

**When to use:** Always for this frozen official dataset. If future official E2 results replace the CSV, regenerate both derivatives in one reviewed change; do not edit twelve browser values and twelve report values separately. [ASSUMED]

**Verification:** Test all 12 `(connections, mode, phase)` combinations, exactly five valid samples per combination, the three median metrics, and exclusion of `smoke`, `INVALID`, and `FAIL` rows. The source harness itself reports medians independently for each metric and group. [VERIFIED: loadtest/scenarios/e2-performance.ts:288-328]

### Pattern 2: Route-level lazy component

**What:** Declare the lazy page at module scope in `App.tsx`; put a Vietnamese loading fallback around the public route. React caches the resolved default export, and declaring `lazy` inside a component resets state on re-renders. [CITED: https://react.dev/reference/react/lazy]

**Example:**

```tsx
const LazyComponent = lazy(() => import("./Component.js"));

<Suspense fallback={<p>Đang tải kết quả…</p>}>
  <LazyComponent />
</Suspense>
```

The example is the official React `lazy`/`Suspense` shape, adapted only in component names and Vietnamese fallback text. [CITED: https://react.dev/reference/react/lazy]

### Pattern 3: Documentation before interactive presentation

**What:** Deliver README, analysis, figure and recovery runbook first; schedule WEB-08 last because the roadmap marks it cuttable second. [VERIFIED: .planning/ROADMAP.md:216-224]

**When to use:** The code freeze makes the evidence/report path non-negotiable even if the visual route must be cut. [VERIFIED: AGENTS.md:53-59]

### Anti-Patterns to Avoid

- **Averaging or cherry-picking E2 values:** it changes the locked median-per-valid-run evidence contract. [VERIFIED: .planning/phases/05-results-chart-readme-analysis/05-CONTEXT.md:52-54]
- **One chart for both phases:** it hides the intentionally different success and sold-out workloads. [VERIFIED: docs/SPECS.md:298-316]
- **Live polling/API reads in the results route:** official results are committed artifacts, not current-sale telemetry. [ASSUMED]
- **Putting the report figure in the SPA only:** it violates independent-figure D-10. [VERIFIED: .planning/phases/05-results-chart-readme-analysis/05-CONTEXT.md:38-42]
- **Inventing a sale-close command or direct MongoDB mutation:** no documented current command closes a sale; document an operator precondition instead and use only the reconcile CLI commands that exist. [ASSUMED]

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Interactive chart rendering | Custom SVG/canvas browser chart | Recharts after human package checkpoint | D-06 locks it; responsive axes, legend and tooltip behavior are already supplied. [VERIFIED: .planning/phases/05-results-chart-readme-analysis/05-CONTEXT.md:32-35] |
| Bundle splitting | Custom script loader | React `lazy` with `Suspense` | It is React's documented deferred-component mechanism. [CITED: https://react.dev/reference/react/lazy] |
| Experiment source | New benchmark, smoke CSV, API query | Committed official CSVs and a checked median aggregate | Re-running measurements changes the evidence and requires the user checkpoint. [VERIFIED: .planning/phases/03-experiments-e1-e4/03-CONTEXT.md:215-217] |
| Redis repair | Direct key edits or MongoDB edits | `npm run reconcile -- --sale <saleId> [--fix]` | The service restores Redis from MongoDB and never writes `orders` or `flash_sales`. [VERIFIED: backend/src/services/reconcile.service.ts:117-149] |

**Key insight:** The difficult part is provenance, not drawing bars. One source aggregate and explicit operational preconditions prevent a polished chart or runbook from becoming contradictory evidence. [ASSUMED]

## Recovery Runbook Contract

The documentation must lead with a checklist: stop/deny new V2 purchases through the team's approved operational procedure, wait for any in-flight purchase to finish, record the sale ID, and only then invoke reconcile. The CLI warns exactly: `"[LƯU Ý] Chỉ chạy đối chiếu khi không có lượt mua nào đang diễn ra (--fix ghi đè Redis theo MongoDB)."` [VERIFIED: backend/scripts/reconcile.ts:15-19]

<!-- DATA_Q7F2K9M4_START -->
The canonical Redis model is, verbatim: `stock:<saleId> | String số nguyên | Tồn kho dùng cho V2` and `buyers:<saleId> | Set các userId | Người đã mua, chặn mua trùng ở V2`. [VERIFIED: docs/SPECS.md:121-126]
<!-- DATA_Q7F2K9M4_END -->

The runbook must show the command forms below, using a placeholder rather than publishing a live sale or buyer identifier:

1. `npm run reconcile -- --sale <saleId>` — clean exits `0`; remaining drift exits `2`; invalid arguments, missing sale, config or connection errors exit `1`. [VERIFIED: backend/scripts/reconcile.ts:1-5,77-115]
2. On drift, preserve the first output, run `npm run reconcile -- --sale <saleId> --fix`, preserve that output, then run the no-`--fix` command again. The CLI prints `LỆCH`, `Đã sửa`, then either `KHỚP` or `VẪN LỆCH`; show these real message forms with `<saleId>` and redacted buyer samples. [VERIFIED: backend/scripts/reconcile.ts:62-75,101-108]
3. Reopen only after the final re-check is clean. If it remains drifted, keep it closed and hand off the sale ID plus before/fix/after output. This fulfills D-16 without claiming a failed repair is safe. [VERIFIED: .planning/phases/05-results-chart-readme-analysis/05-CONTEXT.md:46-49]

MongoDB is the repair source of truth: the expected stock is `totalQty - successOrders`, and `--fix` sets Redis stock and buyer set in a checked `multi()` before rechecking. [VERIFIED: backend/src/services/reconcile.service.ts:89-110,117-146]

## Common Pitfalls

### Pitfall 1: Wrong samples or wrong statistic

**What goes wrong:** The chart/report shows an average, omits an inconvenient valid run, or includes smoke/warm-up rows.  
**Why it happens:** The CSV stores one row per phase, while the final table is not precomputed in a separate file. [VERIFIED: .planning/phases/03-experiments-e1-e4/03-CONTEXT.md:179-183]  
**How to avoid:** Make selection and medians executable in a test; document `n=5` for every group.  
**Warning signs:** A chart has fewer/more than 12 series records, a group is not five samples, or the E2 source contains a non-`VALID` value used in the result.

### Pitfall 2: Presenting throughput as an absolute benchmark

**What goes wrong:** The report states V2 is generally a fixed multiple faster.  
**Why it happens:** Server and generator share one machine, while MongoDB and Redis use Docker Desktop networking. [VERIFIED: docs/SPECS.md:303-316]  
**How to avoid:** Put methods and the relative-only caveat before results, name the environment, and qualify comparisons as this official session.  
**Warning signs:** No machine/pool/test-mode paragraph, or prose omits a phase/connection level.

### Pitfall 3: Misstating what test mode measured

**What goes wrong:** Latency is described as end-user JWT latency.  
**Why it happens:** `start:test` forces the test environment and the harness uses `x-test-user`. [VERIFIED: backend/package.json:9-19] [VERIFIED: docs/SPECS.md:178-180]  
**How to avoid:** State that JWT verification cost is excluded, consistently in README links and the methodology.  
**Warning signs:** “production latency” or a missing test-mode disclosure.

### Pitfall 4: A runbook repairs while purchases are still in flight

**What goes wrong:** `--fix` overwrites buyer membership based on an incomplete MongoDB view.  
**Why it happens:** Lua adds a buyer before the order record, so concurrent reconciliation can observe temporary drift. [VERIFIED: backend/scripts/reconcile.ts:15-19]  
**How to avoid:** Put the closed-sale/no-active-purchase checklist before all commands and preserve evidence before/after repair.  
**Warning signs:** The operator cannot attest that incoming buys stopped, or the final command exits 2.

### Pitfall 5: Treating E4 as a Redis-crash test

**What goes wrong:** The analysis says E4 proves Redis survives its own outage.  
**Why it happens:** E4 deliberately stops MongoDB only; Redis stays running. [VERIFIED: .planning/phases/03-experiments-e1-e4/03-CONTEXT.md:186-198]  
**How to avoid:** Label E4 “ngắt MongoDB khi V2 đang bán”; put Redis AOF/recovery discussion in the risk/runbook section.  
**Warning signs:** E4 narrative uses “Redis sập” or promises no loss.

### Pitfall 6: Losing the existing visual or accessibility system

**What goes wrong:** A generic dashboard page has detached styling, a chart with zero height, inaccessible hidden data, or a missing loading state.  
**Why it happens:** Recharts requires a sized responsive parent; React lazy loading suspends while code arrives. [CITED: https://recharts.github.io/en-US/api/ResponsiveContainer/] [CITED: https://react.dev/reference/react/lazy]  
**How to avoid:** Reuse `task-screen`, `wrap`, `btn` and the footer pattern; make “Xem số liệu” a real button controlling a semantic table with units and connection labels. [VERIFIED: frontend/src/pages/AdminPage.tsx:166-203,224-238]  
**Warning signs:** chart only visible after an arbitrary resize, table state announced nowhere, or horizontal overflow at narrow widths.

## Code Examples

### Official lazy-loading shape

```tsx
const LazyComponent = lazy(() => import("./Component.js"));

<Suspense fallback={<Loading />}>
  <LazyComponent />
</Suspense>
```

Use this top-level `lazy` pattern with a default page export. React documents that the fallback is required while the lazy component suspends. [CITED: https://react.dev/reference/react/lazy]

### Aggregate pseudocode

```text
rows = committed E2 rows where status is VALID
groups = rows grouped by connections, mode, phase
each group must contain 5 rows
median(rps), median(p50Ms), median(p95Ms) independently
```

This is the Phase 3 result contract; it deliberately preserves every valid measured run. [VERIFIED: .planning/phases/03-experiments-e1-e4/03-CONTEXT.md:167-183]

## State of the Art

| Old approach | Current approach | Impact |
|--------------|------------------|--------|
| Directly import every page dependency | Declare a top-level `lazy` component and render it under `Suspense` | The results/charts code is requested only when its public route renders. [CITED: https://react.dev/reference/react/lazy] |
| Chart from a current API/synthetic fixture | Chart from checked-in official E2 evidence | The page is stable, works without a backend, and cannot be mistaken for a live monitor. [ASSUMED] |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | A static aggregate module plus generated docs SVG is the best implementation shape; final path/name choice remains planner discretion. | Architecture Patterns | The plan may need a small path/build adjustment, but must retain one source aggregate. |
| A2 | Exact `recharts@3.10.1` should be installed rather than a caret range. | Standard Stack | Package audit is SUS; installation needs explicit human verification. |
| A3 | There is no existing documented project command to close a sale for the recovery precondition. | Recovery Runbook Contract | The planner must retain a human operational checkpoint rather than inventing a database command. |

## Open Questions

1. **What approved operational action keeps a currently active V2 sale closed before reconcile?**
   - What we know: the buy endpoint permits only an active sale, but the exposed documented admin operation is reset, which reopens it. [VERIFIED: docs/SPECS.md:142-145,160-165]
   - What's unclear: no project CLI/API documented in this session changes an active sale to ended/closed.
   - Recommendation: do not expand Phase 05 with an undocumented database mutation. Put a `checkpoint:human-verify` before the runbook's first command: the operator confirms traffic is stopped and the sale will not reopen until the final clean check.

2. **Which exact standalone figure format/path should be committed?**
   - What we know: D-10 requires a figure independent of the web chart, and Markdown/SVG is a portable repository artifact. [VERIFIED: .planning/phases/05-results-chart-readme-analysis/05-CONTEXT.md:38-42] [ASSUMED]
   - What's unclear: no filename is locked.
   - Recommendation: use a deterministic SVG in `docs/images/` emitted from the same aggregate and embed it in the analysis Markdown.

## Environment Availability

| Dependency | Required By | Available | Version / evidence | Fallback |
|------------|-------------|-----------|--------------------|----------|
| Node.js | Typecheck/build/tests and aggregate tooling | ✓ | `v24.22.1` observed this session | — |
| npm | Dependency checkpoint and frontend scripts | ✓ | `11.19.1` observed this session; PowerShell requires `npm.cmd` here due execution policy | `npm.cmd` on this Windows host |
| Docker CLI | README human clean-clone/recovery validation only | ✓ with config warning | `29.7.2`; daemon state was not queried and no Docker operation was run | Human runs the documented commands |
| Recharts | WEB-08 | ✗ | Not in current frontend manifest; legitimacy seam verdict is SUS | WEB-08 is cuttable second; otherwise human-verified exact install |
| macOS runtime | DOC-01 truthfulness | ✗ | No macOS available; Phase 04 records only syntax/static/WSL evidence | Say “chưa chạy thử trên macOS”, never imply runtime proof |

**Missing dependencies with no fallback:** none for documentation; WEB-08 awaits the required human package-verification checkpoint.  
**Missing dependencies with fallback:** Recharts/WEB-08 can be cut according to roadmap order, while README and report still ship. [VERIFIED: .planning/ROADMAP.md:216-224]

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Native Node test runner through `tsx` [VERIFIED: frontend/package.json:9-27] |
| Config file | none; existing glob is `test/*.test.ts` [VERIFIED: frontend/package.json:9-27] |
| Quick run command | `npm --prefix frontend test` |
| Full suite command | `npm --prefix frontend run typecheck && npm --prefix frontend test && npm --prefix frontend run build` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| WEB-08 | Exactly 12 E2 aggregates, 5 valid samples/group, exact medians; public route/build includes lazy component | unit + build + browser smoke | `npm --prefix frontend test` and `npm --prefix frontend run build` | ❌ Wave 0: `frontend/test/e2-results.test.ts` |
| DOC-01 | Commands/links/clean-clone facts and explicit macOS untested wording | static doc test + human clean-clone checklist | `node --test scripts/test/docs.test.mjs` | ❌ Wave 0 |
| DOC-02 | Analysis table/figure contains all connections, phases, metrics and methodology disclosures | static doc/data test + human visual review | `node --test scripts/test/docs.test.mjs` | ❌ Wave 0 |
| DOC-03 | Required residual-risk headings and non-guarantee wording remain present | static doc test + review | `node --test scripts/test/docs.test.mjs` | ❌ Wave 0 |
| DOC-04 | Runbook contains no-active-buys precondition, check/fix/re-check and hold-closed failure branch | static doc test + human CLI rehearsal when authorized | `node --test scripts/test/docs.test.mjs` | ❌ Wave 0 |
| DOC-05 | Redis/MongoDB responsibilities and flexible `attributes` rationale are present | static doc test + review | `node --test scripts/test/docs.test.mjs` | ❌ Wave 0 |

### Sampling Rate

- **Per task commit:** the narrowest relevant frontend/doc test plus typecheck for TypeScript changes.
- **Per wave merge:** `npm --prefix frontend run typecheck && npm --prefix frontend test && npm --prefix frontend run build`.
- **Phase gate:** Full suite green; human checks the responsive results route and the clean-clone/Redis-recovery documentation without creating a new official measurement.

### Wave 0 Gaps

- [ ] `frontend/test/e2-results.test.ts` — proves selection, cardinality, independent medians and source provenance.
- [ ] `scripts/test/docs.test.mjs` — pins mandatory README/analysis/runbook sections and local links without contacting Docker or reading `backend/.env`.
- [ ] Browser/manual checklist — footer link, loading fallback, two chart sections, semantic toggle tables, labels/units, and 1440/1024/820/768/390 responsiveness.
- [ ] `checkpoint:human-verify` — verify `recharts@3.10.1` before installing; its seam verdict is SUS.
- [ ] `checkpoint:human-verify` — confirm the real operational mechanism that keeps an active V2 sale closed during recovery.

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|------------------|
| V2 Authentication | No | Results route consumes no authenticated API or token. [ASSUMED] |
| V3 Session Management | No | Do not add session persistence for static evidence. [ASSUMED] |
| V4 Access Control | No | Do not expose a write/recovery action in the browser; reconcile remains an operator CLI. [VERIFIED: backend/package.json:9-19] |
| V5 Input Validation | Yes, narrow | Treat committed CSV as build input, validate allowed status/mode/phase/number fields before aggregation, and never display raw untrusted cells as HTML. [ASSUMED] |
| V6 Cryptography | No | No cryptographic behavior is introduced. [ASSUMED] |

### Known Threat Patterns for this phase

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Supply-chain substitution of chart package | Tampering | Exact version, package legitimacy checkpoint, lockfile review; do not install on the research agent. [ASSUMED] |
| Published recovery output leaks IDs/buyer samples | Information disclosure | Use `<saleId>` and redacted sample identifiers in documentation; retain full output only in the operator handoff. [ASSUMED] |
| Browser chart presented as live/admin authority | Spoofing | Label the route as committed official E2 data, show source session/environment, and add no write/action controls. [ASSUMED] |
| Fix during in-flight buy | Tampering | Closed-sale/no-active-purchase precondition and clean re-check before reopen. [VERIFIED: backend/scripts/reconcile.ts:15-19,101-111] |

## Sources

### Primary (HIGH confidence)

- `docs/SPECS.md` — §2 research questions, §8 recovery semantics/risk, §10 measurement rules, §11 environment, §14 completion criteria. [VERIFIED: docs/SPECS.md:15-26,229-276,294-316,320-328,439-448]
- `loadtest/results/{e1,e2,e3,e4}.csv` — committed official measurements and environment metadata. [VERIFIED: loadtest/results/e1.csv:1-16] [VERIFIED: loadtest/results/e2.csv:1-61] [VERIFIED: loadtest/results/e3.csv:1-11] [VERIFIED: loadtest/results/e4.csv:1-2]
- `03-05-SUMMARY.md` and `03-06-SUMMARY.md` — official commit provenance and checkpoint verification. [VERIFIED: .planning/phases/03-experiments-e1-e4/03-05-SUMMARY.md:44-77] [VERIFIED: .planning/phases/03-experiments-e1-e4/03-06-SUMMARY.md:50-72]
- `backend/scripts/reconcile.ts` and `reconcile.service.ts` — actual CLI contract, output and repair behavior. [VERIFIED: backend/scripts/reconcile.ts:1-119] [VERIFIED: backend/src/services/reconcile.service.ts:89-149]

### Secondary (MEDIUM confidence)

- [React `lazy` reference](https://react.dev/reference/react/lazy) — lazy declaration, default export and `Suspense` behavior. [CITED: https://react.dev/reference/react/lazy]
- [Vite static assets](https://vite.dev/guide/assets.html) — `?raw` string asset import. [CITED: https://vite.dev/guide/assets.html]
- [Recharts `ResponsiveContainer`](https://recharts.github.io/en-US/api/ResponsiveContainer/) — responsive parent sizing. [CITED: https://recharts.github.io/en-US/api/ResponsiveContainer/]

### Tertiary (LOW confidence)

- npm metadata/legitimacy seam — exact version exists but package verdict is SUS and must not be treated as approval. [ASSUMED]

## Metadata

**Confidence breakdown:**

- Standard stack: MEDIUM — React/Vite/Recharts docs were consulted, but the required Recharts package is currently SUS and uninstalled.
- Architecture: HIGH — it follows locked Phase 05/03 decisions and opened frontend/CLI source.
- Pitfalls: HIGH — data/risk warnings are grounded in the harness, SPECS and reconcile source.

**Research date:** 2026-11-20  
**Valid until:** 2026-12-06 code freeze; rerun the package audit immediately before the approved install.
