import { useId, useState } from "react";
import { Link } from "react-router";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  E2_PHASES, E2_PROVENANCE, E2_RESULTS,
  type E2Aggregate, type E2Phase,
} from "../data/e2-results.ts";
import {
  formatResultNumber, hasCompleteResults, selectChartPoints, selectPhaseRows, soldOutComparison,
  type E2Metric,
} from "../services/results-state.ts";

const phaseCopy = {
  in_stock: { title: "Còn hàng", workload: "Còn hàng: các yêu cầu thành công." },
  sold_out: { title: "Hết hàng", workload: "Hết hàng: các yêu cầu bị từ chối SOLD_OUT." },
} satisfies Record<E2Phase, { title: string; workload: string }>;

type ChartMetric = { field: E2Metric; title: string; unit: "req/s" | "ms" };
const metrics: readonly ChartMetric[] = [
  { field: "rps", title: "Thông lượng", unit: "req/s" },
  { field: "p50Ms", title: "Độ trễ p50", unit: "ms" },
  { field: "p95Ms", title: "Độ trễ p95", unit: "ms" },
];
const series = [
  { mode: "v1", name: "V1", color: "#0a0a0a", dash: undefined },
  { mode: "v2", name: "V2", color: "#1f6b3a", dash: "6 4" },
] as const;
const axis = { fill: "#0a0a0a", fontSize: 14 };
const tickNumber = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });

function Marker({ x, y, item, label }: { x: number; y: number; item: typeof series[number]; label?: string }) {
  const attrs = { fill: item.color, "aria-label": label, "data-marker": item.name };
  return item.mode === "v1"
    ? <circle cx={x} cy={y} r={4} {...attrs} />
    : <rect x={x - 4} y={y - 4} width={8} height={8} {...attrs} />;
}

function MetricChart({ phase, rows, metric }: { phase: E2Phase; rows: readonly E2Aggregate[]; metric: ChartMetric }) {
  const heading = useId();
  const phaseTitle = phaseCopy[phase].title;
  const points = selectChartPoints(rows, phase, metric.field);

  return <section className="results__chart" aria-labelledby={heading} data-metric={metric.field}>
    <h3 id={heading}>{metric.title}</h3>
    <ul className="results__legend" aria-label="Chú giải">
      {series.map((item) => <li key={item.mode}>
        <svg width="32" height="16" viewBox="0 0 32 16" aria-hidden="true">
          <line x1="0" y1="8" x2="32" y2="8" stroke={item.color} strokeWidth="2" strokeDasharray={item.dash} />
          <Marker x={16} y={8} item={item} />
        </svg>
        {item.name}
      </li>)}
    </ul>
    <div className="results__chart-plot">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart title={`${phaseTitle} · ${metric.title}`} data={points} margin={{ left: 4, right: 20, top: 12, bottom: 8 }}>
          <CartesianGrid stroke="#eeeeee" vertical={false} />
          <XAxis dataKey="connections" interval={0} tick={axis} tickMargin={6} height={48}
            stroke="#0a0a0a" label={{ ...axis, className: "results__x-unit", value: "Kết nối", position: "insideBottom" }} />
          <YAxis width={70} domain={[0, "auto"]} tick={axis} stroke="#0a0a0a"
            tickFormatter={(value: number) => tickNumber.format(value)}
            label={{ ...axis, className: "results__y-unit", value: metric.unit, angle: -90, position: "insideLeft" }} />
          <Tooltip isAnimationActive={false} content={({ active, label }) => {
            const point = points.find((entry) => entry.connections === Number(label));
            if (!active || !point) return null;
            return <div className="results__tooltip">
              <p>{phaseTitle} · {point.connections} kết nối</p>
              {series.map((item) => <p key={item.mode}>{item.name} {formatResultNumber(point[item.mode])} {metric.unit}</p>)}
            </div>;
          }} />
          {series.map((item) => <Line key={item.mode} dataKey={item.mode} name={item.name}
            type="linear" stroke={item.color} strokeWidth={2} strokeDasharray={item.dash}
            isAnimationActive={false} activeDot={false}
            dot={({ cx, cy, index }) => {
              const point = points[index];
              if (cx === undefined || cy === undefined || !point) return null;
              const label = `${item.name} · ${point.connections} kết nối · ${formatResultNumber(point[item.mode])} ${metric.unit}`;
              return <Marker x={cx} y={cy} item={item} label={label} />;
            }} />)}
        </LineChart>
      </ResponsiveContainer>
    </div>
  </section>;
}

function PhaseResults({ phase, rows }: { phase: E2Phase; rows: readonly E2Aggregate[] }) {
  const { title, workload } = phaseCopy[phase];
  const headingId = useId();
  const tableId = useId();
  const [expanded, setExpanded] = useState(false);
  const rowsByConnection = selectPhaseRows(rows, phase);

  return <section className="results__phase" aria-labelledby={headingId}>
    <h2 id={headingId}>{title}</h2>
    <p>{workload}</p>
    <div className="results__charts">
      {metrics.map((metric) => <MetricChart key={metric.field} phase={phase} rows={rows} metric={metric} />)}
    </div>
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
