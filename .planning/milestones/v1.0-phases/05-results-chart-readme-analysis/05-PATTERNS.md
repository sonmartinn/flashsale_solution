# Phase 05: Results Chart, README & Analysis - Pattern Map

**Mapped:** 2026-11-20  
**Files analyzed:** 13 planned new/modified files  
**Analogs found:** 12 / 13

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `README.md` | documentation | transform | `scripts/README.md` | role-match |
| `frontend/package.json` | config | batch | `frontend/package.json` | exact-modify |
| `frontend/package-lock.json` | config | batch | `frontend/package-lock.json` | exact-modify |
| `frontend/src/App.tsx` | route | request-response | `frontend/src/App.tsx` | exact-modify |
| `frontend/src/components/Layout.tsx` | component | request-response | `frontend/src/components/Layout.tsx` | exact-modify |
| `frontend/src/data/e2-results.ts` | utility | transform | `loadtest/scenarios/e2-performance.ts` | data-flow-match |
| `frontend/src/pages/ResultsPage.tsx` | component | transform | `frontend/src/pages/AdminPage.tsx` | role-match |
| `frontend/src/styles/app.css` | config | transform | `frontend/src/styles/app.css` | exact-modify |
| `frontend/test/e2-results.test.ts` | test | transform | `frontend/test/admin-state.test.ts` | role-match |
| `docs/analysis.md` | documentation | transform | `README.md` | partial |
| `docs/redis-recovery.md` | documentation | batch | `backend/scripts/reconcile.ts` | data-flow-match |
| `docs/images/e2-v1-v2.svg` | asset | transform | — | no analog |
| `scripts/test/docs.test.mjs` | test | batch | `scripts/test/dev-scripts.test.mjs` | role-match |

All analogs above are tracked sources, verified with `git ls-files`; no runtime or ignored mirror path is used.

## Pattern Assignments

### `frontend/src/App.tsx` (route, request-response)

**Analog:** `frontend/src/App.tsx`

**Imports and public route pattern** (lines 1-10, 25-33):

```tsx
import { Link, Route, Routes, useLocation } from "react-router";
import { AuthProvider, useAuth } from "./auth/AuthProvider.tsx";
import { Layout } from "./components/Layout.tsx";
import AdminPage from "./pages/AdminPage.tsx";

export default function App() {
  return <AuthProvider><Layout sessionLinks={<SessionLinks />}><Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/admin" element={<ProtectedRoute admin><AdminPage /></ProtectedRoute>} />
    <Route path="*" element={<main id="top"><section className="hero">...</section></main>} />
  </Routes></Layout></AuthProvider>;
}
```

Add the module-scope `lazy`/`Suspense` import and a public results `Route` alongside these imports/routes. Preserve explicit `.tsx` relative extensions and leave it outside `ProtectedRoute`: committed experiment evidence must not require a session or an API call.

### `frontend/src/components/Layout.tsx` (component, request-response)

**Analog:** `frontend/src/components/Layout.tsx`

**Footer placement pattern** (lines 85-96):

```tsx
{children}
<footer className="footer closing footer--dark ground-inverse" id="contact">
  <div className="wrap">
    <div className="closing__cta close--type">...</div>
    <div className="closing__links">
      <p className="nav__logo">...</p>
      <div className="legal"><span>Flash Sale · {new Date().getFullYear()}</span><a href="/credits.html">Ảnh từ Pexels</a></div>
    </div>
  </div>
</footer>
```

Put the `Link` to the public results route in `closing__links`/`legal`, adjacent to the project information, retaining a real router link rather than a raw page navigation.

### `frontend/src/data/e2-results.ts` (utility, transform)

**Analog:** `loadtest/scenarios/e2-performance.ts`

**Independent-median pattern** (lines 288-315):

```ts
function medianOf(values: number[]): number {
  return median(values.filter((v) => Number.isFinite(v)));
}

const group = rows.filter((r) => r.connections === c && r.mode === mode && r.phase === phase);
table.push([
  String(c), mode, phase, String(group.length),
  fmt(medianOf(group.map((r) => r.rps)), 0),
  fmt(medianOf(group.map((r) => r.p50)), 1),
  fmt(medianOf(group.map((r) => r.p95)), 1),
]);
```

Create a typed, checked-in 12-record aggregate from committed `loadtest/results/e2.csv`: group by `(connections, mode, phase)`, retain only official `VALID` rows, require exactly five samples per group, and calculate `rps`, `p50Ms`, and `p95Ms independently`. Export plain display-ready data and provenance for both chart sections; never fetch live stats or use an average.

### `frontend/src/pages/ResultsPage.tsx` (component, transform)

**Analog:** `frontend/src/pages/AdminPage.tsx`

**Page shell and semantic status pattern** (lines 224-238; 166-180):

```tsx
return <main id="top">
  <section className="task-screen" aria-labelledby="admin-heading">
    <div className="wrap admin-wrap">
      <h1 id="admin-heading">Theo dõi đợt sale</h1>
      {!snapshot && !readError && <p role="status">Đang đọc số liệu…</p>}
      {readError && <ErrorPanel message={readError} retry={refreshStats} />}
    </div>
  </section>
</main>;
```

**Disclosure-control pattern** (lines 191-202):

```tsx
<button type="button" className="btn btn--secondary"
  aria-expanded={Boolean(confirmation)} aria-controls="reset-confirmation"
  onClick={() => setConfirmation(mode)}>Reset đợt sale</button>
<div id="reset-confirmation" hidden={!confirmation}>...</div>
```

Use the same `button` + `aria-expanded` + `aria-controls` + semantic table approach for each `Xem số liệu` control. Results must be static data imported from `e2-results.ts`; do not copy the admin page's polling, authentication, reset, or error-retry behavior. The lazy default export allows `App.tsx` to use React `lazy`.

### `frontend/src/styles/app.css` (config, transform)

**Analog:** `frontend/src/styles/app.css`

**Task-screen and responsive-grid pattern** (lines 57-62, 74-88, 95-97):

```css
.task-screen { padding-block: clamp(var(--s-7), 9vw, var(--s-10)); }
main#top > section.task-screen { height: auto; min-height: calc(var(--h, 1) * 100vh); min-height: calc(var(--h, 1) * 100svh); }
.admin-totals { grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); }
.admin-details { grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr)); }
@media (max-width: 480px) { .admin-picker .btn, .admin-actions, .admin-actions .btn { width: 100%; } }
```

Additive rules only: reuse design tokens, `wrap`, `task-screen`, `btn`, responsive `minmax()` grids, tabular numerals, and mobile full-width controls. Give Recharts a sized parent; the complete metrics must remain available in a semantic table.

### `frontend/test/e2-results.test.ts` (test, transform)

**Analog:** `frontend/test/admin-state.test.ts`

**Native Node test/import pattern** (lines 1-6, 20-35):

```ts
import assert from "node:assert/strict";
import { it } from "node:test";
import { readSaleId, remainingByMode, syncStatus } from "../src/services/admin-state.ts";

it("tồn V0 âm và V2 chưa nạp giữ đúng giá trị, đồng bộ chỉ áp dụng V2", () => {
  assert.equal(remainingByMode(...), -2);
  assert.equal(syncStatus(...), "Khớp số đếm");
});
```

Use focused Vietnamese test names and `assert` checks. Test source provenance plus exactly 12 aggregates, 5 VALID samples per aggregate, three independently computed medians, allowed phase/mode/connection values, and exclusion of smoke/INVALID/FAIL input. The frontend command automatically discovers `test/*.test.ts` (`frontend/package.json` lines 8-13).

### `README.md`, `docs/analysis.md`, and `docs/redis-recovery.md` (documentation, transform/batch)

**README analog:** `README.md` (lines 7-20):

```md
## Khởi chạy môi trường dev

| Việc | Windows (PowerShell 5.1) | macOS |
|---|---|---|
| Khởi động | `powershell -ExecutionPolicy Bypass -File scripts\start.ps1` | `./scripts/start.sh` |
| Dừng | `powershell -ExecutionPolicy Bypass -File scripts\stop.ps1` | `./scripts/stop.sh` |

Script Bash ... vẫn chưa chạy thử trên macOS.
```

Expand this existing top-level document rather than replacing its established commands. Link to `scripts/README.md`, `loadtest/README.md`, the analysis, and the recovery runbook; distinguish tested Windows evidence from macOS's untested runtime.

**Recovery runbook analog:** `backend/scripts/reconcile.ts` (lines 15-19, 62-75, 101-111):

```ts
console.warn("[LƯU Ý] Chỉ chạy đối chiếu khi không có lượt mua nào đang diễn ra (--fix ghi đè Redis theo MongoDB).");
// Clean
`Đợt sale ${c.saleId} (v2): KHỚP — stock ${c.actualStock} = ${c.totalQty} - ${c.successOrders} đơn, buyers ${c.successOrders}`
// Drift
`Đợt sale ${c.saleId} (v2): LỆCH — stock thực tế ${actual}, mong đợi ${c.expectedStock}; ...`
// Fix/recheck
`Đã sửa đợt sale ${s.saleId}: stock ${old} -> ${fixed.newStock}, buyers ${fixed.after.successOrders}; kiểm tra lại: ${fixed.after.inSync ? "KHỚP" : "VẪN LỆCH"}`
process.exitCode = drift ? 2 : 0;
```

Lead the runbook with the no-active-purchases/keep-closed precondition, use `<saleId>` and redacted buyer samples, then document check → `--fix` → recheck. State exit 0/2/1 truthfully and the explicit branch that retains closure and hands off before/fix/after output if drift remains.

### `docs/images/e2-v1-v2.svg` (asset, transform)

**No direct analog exists.** Create a deterministic, repository-tracked SVG from the same checked aggregate as the web page. It must independently show throughput, p50, p95, both phases, all three connection levels, and units; `docs/analysis.md` embeds it. Do not make the report depend on the SPA or query an API.

### `scripts/test/docs.test.mjs` (test, batch)

**Analog:** `scripts/test/dev-scripts.test.mjs`

**Project test location and native-runner convention** are established by `scripts/README.md` lines 93-99:

```text
node --test scripts/test/dev-scripts.test.mjs
```

Place this independent static-document test under `scripts/test/`, use Node built-ins (`node:test`, `node:assert/strict`, `node:fs`), and read only committed documents/data. Assert required headings, local links, runbook order/hold-closed wording, methodology disclosures, risks, figure reference, and explicit macOS-not-runtime-tested wording. It must never contact Docker, read `backend/.env`, or generate a new official measurement.

### `frontend/package.json` and `frontend/package-lock.json` (config, batch)

**Analog:** `frontend/package.json` (lines 1-27):

```json
{
  "type": "module",
  "scripts": {
    "typecheck": "tsc -b",
    "build": "tsc -b && vite build",
    "test": "node --import tsx --test \"test/*.test.ts\""
  },
  "dependencies": {
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-router": "^7.18.5"
  }
}
```

After the required human legitimacy checkpoint, add exactly `recharts@3.10.1` as a production dependency and update the lockfile through npm's normal lockfile operation. Do not substitute a caret range, install before approval, or add a custom chart library.

## Shared Patterns

### Static official evidence, not telemetry

**Sources:** `loadtest/scenarios/e2-performance.ts` lines 293-315; `frontend/src/pages/AdminPage.tsx` lines 98-125.

The results page is deliberately unlike the admin monitor: it imports frozen official values and never polls `/api`. Reuse E2's grouping/independent median semantics, but do not reuse `usePolling`, session generation, admin authentication, or mutable operations.

### Accessibility and Vietnamese UI text

**Sources:** `frontend/src/pages/AdminPage.tsx` lines 166-180 and 191-202; `frontend/src/components/Layout.tsx` lines 70-82.

Use Vietnamese labels, `main#top`, labelled sections, `role="status"` for lazy fallback/state, native buttons for reveal controls, and `aria-expanded`/`aria-controls` for tables. Preserve the layout's skip link and its route-change scroll behavior.

### Recovery truth and safe operator behavior

**Sources:** `backend/scripts/reconcile.ts` lines 15-19, 62-75, 101-119; `backend/src/services/reconcile.service.ts` lines 89-110, 117-146.

MongoDB is the source of truth. Redis is corrected only after purchases are stopped: expected stock is `totalQty - successOrders`; the repair updates stock and buyer membership in a checked `multi()`, then rechecks. Documentation must not claim a failed recheck is safe to reopen.

## No Analog Found

| File | Role | Data Flow | Reason |
|---|---|---|---|
| `docs/images/e2-v1-v2.svg` | asset | transform | No existing independent report figure or SVG generator is tracked. Use the locked aggregate contract and keep the SVG deterministic. |

## Metadata

**Analog search scope:** `frontend/src`, `frontend/test`, `loadtest`, `scripts`, `docs`, `backend/scripts`, `backend/src/services`, root documentation  
**Files scanned:** 11 primary source/doc/test analogs plus manifests and tracked-source checks  
**Pattern extraction date:** 2026-11-20
