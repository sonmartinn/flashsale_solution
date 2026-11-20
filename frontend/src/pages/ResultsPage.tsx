import { useId, useState } from "react";
import { Link } from "react-router";
import {
  E2_MODES, E2_PHASES, E2_PROVENANCE, E2_RESULTS,
  type E2Aggregate, type E2Phase,
} from "../data/e2-results.ts";
import { formatResultNumber, hasCompleteResults, soldOutComparison } from "../services/results-state.ts";

const phaseCopy = {
  in_stock: { title: "Còn hàng", workload: "Còn hàng: các yêu cầu thành công." },
  sold_out: { title: "Hết hàng", workload: "Hết hàng: các yêu cầu bị từ chối SOLD_OUT." },
} satisfies Record<E2Phase, { title: string; workload: string }>;

function PhaseResults({ phase, rows }: { phase: E2Phase; rows: readonly E2Aggregate[] }) {
  const { title, workload } = phaseCopy[phase];
  const headingId = useId();
  const tableId = useId();
  const [expanded, setExpanded] = useState(false);
  const rowsByConnection = rows.filter((row) => row.phase === phase)
    .sort((a, b) => a.connections - b.connections || E2_MODES.indexOf(a.mode) - E2_MODES.indexOf(b.mode));

  return <section className="results__phase" aria-labelledby={headingId}>
    <h2 id={headingId}>{title}</h2>
    <p>{workload}</p>
    <button className="btn btn--primary results__toggle" type="button"
      aria-expanded={expanded} aria-controls={tableId} onClick={() => setExpanded(!expanded)}>
      {expanded ? "Ẩn số liệu" : "Xem số liệu"}
    </button>
    <div className="results__table" id={tableId} hidden={!expanded} role="region" tabIndex={expanded ? 0 : undefined}
      aria-label={`Bảng số liệu giai đoạn ${title}. Có thể cuộn ngang.`}>
      {expanded && <table>
        <caption>Trung vị E2 giai đoạn {title}, n = 5 lượt VALID mỗi nhóm</caption>
        <thead><tr>
          <th scope="col">Kết nối</th>
          <th scope="col">Mode</th>
          <th scope="col">Thông lượng (req/s)</th>
          <th scope="col">p50 (ms)</th>
          <th scope="col">p95 (ms)</th>
        </tr></thead>
        <tbody>{rowsByConnection.map((row) => <tr key={`${row.connections}/${row.mode}`}>
          <td>{row.connections}</td>
          <td>{row.mode.toUpperCase()}</td>
          <td>{formatResultNumber(row.rps)}</td>
          <td>{formatResultNumber(row.p50Ms)}</td>
          <td>{formatResultNumber(row.p95Ms)}</td>
        </tr>)}</tbody>
      </table>}
    </div>
  </section>;
}

export default function ResultsPage() {
  const populated = hasCompleteResults(E2_RESULTS);
  return <main id="top">
    <section className="task-screen results" aria-labelledby="results-h"><div className="wrap">
      <h1 id="results-h">Kết quả thí nghiệm E2</h1>
      {populated ? <>
        <p className="results__source">Số liệu chính thức E2 · 5 lượt VALID mỗi nhóm · trung vị theo từng chỉ số.</p>
        <p className="results__lead">{soldOutComparison(E2_RESULTS)}</p>
        <p>So sánh này chỉ áp dụng cho phiên đo đã ghi nhận.</p>
        <p className="results__method">Phiên <code>{E2_PROVENANCE.session}</code> từ <code>{E2_PROVENANCE.source}</code>.
          Mỗi chỉ số thông lượng, p50 và p95 lấy trung vị riêng của 5 lượt VALID theo giai đoạn, mode và mức kết nối.
          Server và máy phát tải dùng cùng một máy, với MongoDB và Redis qua Docker Desktop.
          MongoDB dùng <code>maxPoolSize</code> {E2_PROVENANCE.maxPoolSize}. Test mode bỏ qua xác minh JWT.
          Báo cáo phân tích E2 trình bày thêm phương pháp đo và giới hạn của phép so sánh.</p>
        {E2_PHASES.map((phase) => <PhaseResults key={phase} phase={phase} rows={E2_RESULTS} />)}
      </> : <div role="alert" className="results__problem">
        <h2>Chưa có số liệu E2 hợp lệ</h2>
        <p>Không có đủ năm lượt VALID cho mỗi mode, mức kết nối và giai đoạn. Kiểm tra lại dữ liệu đã commit.</p>
        <Link className="btn btn--secondary" to="/">Về trang chủ</Link>
      </div>}
    </div></section>
  </main>;
}
