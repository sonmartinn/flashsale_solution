import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(scriptDirectory, "..");
const E2_CSV_PATH = "loadtest/results/e2.csv";
const DATA_MODULE_PATH = "frontend/src/data/e2-results.ts";
const FIGURE_PATH = "docs/images/e2-v1-v2.svg";
const ANALYSIS_PATH = "docs/analysis.md";

export const CONNECTIONS = [100, 300, 500];
export const PHASES = ["in_stock", "sold_out"];
export const MODES = ["v1", "v2"];
const METRICS = [
  { key: "rps", label: "Thông lượng", unit: "req/s" },
  { key: "p50Ms", label: "Độ trễ p50", unit: "ms" },
  { key: "p95Ms", label: "Độ trễ p95", unit: "ms" },
];

const REQUIRED_COLUMNS = [
  "session", "gitCommit", "nodeVersion", "os", "cpuModel", "cpuCount", "totalMemGB", "maxPoolSize",
  "connections", "mode", "run", "phase", "rps", "p50Ms", "p95Ms", "status", "note",
];
const PROVENANCE_COLUMNS = ["session", "gitCommit", "nodeVersion", "os", "cpuModel", "cpuCount", "totalMemGB", "maxPoolSize"];
const MARKER_START = "<!-- E2_AGGREGATE_START -->";
const MARKER_END = "<!-- E2_AGGREGATE_END -->";

function fail(message) {
  throw new Error(`E2 chính thức không hợp lệ: ${message}`);
}

/** Phân tích CSV RFC-4180 tối thiểu, gồm CRLF/LF, dấu nháy kép và dấu nháy kép escaped. */
export function parseCsv(source) {
  const rows = [];
  let row = [];
  let value = "";
  let quoted = false;
  let afterQuote = false;
  let atFieldStart = true;

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (quoted) {
      if (char === '"') {
        if (source[index + 1] === '"') {
          value += '"';
          index += 1;
        } else {
          quoted = false;
          afterQuote = true;
        }
      } else {
        value += char;
      }
      continue;
    }
    if (afterQuote && char !== "," && char !== "\n" && char !== "\r") {
      throw new Error("CSV không hợp lệ: có ký tự sau dấu nháy kép đóng");
    }
    afterQuote = false;
    if (char === '"') {
      if (!atFieldStart) throw new Error("CSV không hợp lệ: dấu nháy kép xuất hiện giữa trường");
      quoted = true;
      atFieldStart = false;
    } else if (char === ",") {
      row.push(value);
      value = "";
      atFieldStart = true;
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[index + 1] === "\n") index += 1;
      row.push(value);
      rows.push(row);
      row = [];
      value = "";
      atFieldStart = true;
    } else {
      value += char;
      atFieldStart = false;
    }
  }
  if (quoted) throw new Error("CSV không hợp lệ: thiếu dấu nháy kép đóng");
  if (!atFieldStart || row.length > 0) {
    row.push(value);
    rows.push(row);
  }
  if (rows.length < 2) throw new Error("CSV phải có header và ít nhất một dòng dữ liệu");

  const [header, ...body] = rows;
  const seen = new Set();
  for (const column of header) {
    if (seen.has(column)) throw new Error(`CSV có header lặp: ${column}`);
    seen.add(column);
  }
  return body.map((cells, index) => {
    if (cells.length !== header.length) {
      throw new Error(`CSV dòng ${index + 2} có ${cells.length} cột, cần ${header.length}`);
    }
    return Object.fromEntries(header.map((column, columnIndex) => [column, cells[columnIndex]]));
  });
}

function numeric(row, name) {
  const raw = row[name];
  const value = Number(raw);
  if (typeof raw !== "string" || raw.trim() === "" || !Number.isFinite(value) || value < 0) {
    fail(`trường ${name} phải là số hữu hạn không âm`);
  }
  return value;
}

function expectedValues(label, value, expected) {
  if (!expected.includes(value)) fail(`${label} không thuộc miền cho phép: ${value}`);
}

/** Khóa shape, provenance và toàn bộ mẫu E2 trước khi công bố bất kỳ số nào. */
export function validateOfficialE2(rows) {
  if (rows.length !== 60) fail(`cần đúng 60 dòng, nhận ${rows.length}`);
  for (const row of rows) {
    for (const column of REQUIRED_COLUMNS) {
      if (!(column in row)) fail(`thiếu cột ${column}`);
    }
  }

  const provenance = Object.fromEntries(PROVENANCE_COLUMNS.map((column) => [column, rows[0][column]]));
  if (Object.values(provenance).some((value) => typeof value !== "string" || value.trim() === "")) {
    fail("thiếu giá trị metadata của phiên đo");
  }
  if (provenance.session !== "20261109T150213Z-97ea" || provenance.gitCommit !== "030d691") {
    fail("session hoặc gitCommit không khớp phiên E2 chính thức");
  }
  for (const field of ["cpuCount", "totalMemGB", "maxPoolSize"]) numeric(provenance, field);
  const groups = new Map();
  for (const row of rows) {
    if (row.status !== "VALID") fail(`status phải là VALID, nhận ${row.status}`);
    if (/smoke/i.test(row.note)) fail("dòng smoke không được dùng làm bằng chứng chính thức");
    for (const column of PROVENANCE_COLUMNS) {
      if (row[column] !== provenance[column]) fail(`metadata ${column} bị lẫn giữa các dòng`);
    }
    const connections = numeric(row, "connections");
    const run = numeric(row, "run");
    expectedValues("connections", connections, CONNECTIONS);
    expectedValues("mode", row.mode, MODES);
    expectedValues("phase", row.phase, PHASES);
    expectedValues("run", run, [1, 2, 3, 4, 5]);
    numeric(row, "rps");
    numeric(row, "p50Ms");
    numeric(row, "p95Ms");
    const key = `${connections}/${row.phase}/${row.mode}`;
    const group = groups.get(key) ?? [];
    group.push({ ...row, connections, run });
    groups.set(key, group);
  }
  if (groups.size !== 12) fail(`cần đúng 12 nhóm, nhận ${groups.size}`);
  for (const connections of CONNECTIONS) {
    for (const phase of PHASES) {
      for (const mode of MODES) {
        const key = `${connections}/${phase}/${mode}`;
        const group = groups.get(key);
        if (group === undefined || group.length !== 5) fail(`nhóm ${key} phải có đúng 5 mẫu`);
        const runs = group.map((row) => row.run).sort((a, b) => a - b);
        if (runs.join(",") !== "1,2,3,4,5") fail(`nhóm ${key} phải có run 1..5 duy nhất`);
      }
    }
  }
  return { provenance, groups };
}

function median(values) {
  const sorted = [...values].sort((left, right) => left - right);
  return sorted[Math.floor(sorted.length / 2)];
}

/** Tính trung vị độc lập cho từng metric; tuyệt đối không lấy trung bình hay bỏ mẫu chậm. */
export function aggregateOfficialE2(rows) {
  const { provenance, groups } = validateOfficialE2(rows);
  const results = [];
  for (const phase of PHASES) {
    for (const connections of CONNECTIONS) {
      for (const mode of MODES) {
        const group = groups.get(`${connections}/${phase}/${mode}`);
        results.push({
          connections,
          phase,
          mode,
          sampleCount: group.length,
          rps: median(group.map((row) => numeric(row, "rps"))),
          p50Ms: median(group.map((row) => numeric(row, "p50Ms"))),
          p95Ms: median(group.map((row) => numeric(row, "p95Ms"))),
        });
      }
    }
  }
  return { provenance, results };
}

function fixed(value) {
  return value.toFixed(2);
}

function phaseLabel(phase) {
  return phase === "in_stock" ? "Còn hàng" : "Hết hàng";
}

function resultFor(results, connections, phase, mode) {
  const result = results.find((entry) => entry.connections === connections && entry.phase === phase && entry.mode === mode);
  if (result === undefined) throw new Error(`Thiếu aggregate ${connections}/${phase}/${mode}`);
  return result;
}

export function renderDataModule({ provenance, results }) {
  const resultLines = results.map((entry) => `  {\n    connections: ${entry.connections},\n    phase: "${entry.phase}",\n    mode: "${entry.mode}",\n    sampleCount: 5,\n    rps: ${fixed(entry.rps)},\n    p50Ms: ${fixed(entry.p50Ms)},\n    p95Ms: ${fixed(entry.p95Ms)},\n  },`).join("\n");
  return `// Tệp được sinh bởi scripts/generate-e2-artifacts.mjs từ loadtest/results/e2.csv. Không sửa tay.\n\nexport type E2Mode = "v1" | "v2";\nexport type E2Phase = "in_stock" | "sold_out";\n\nexport interface E2Aggregate {\n  readonly connections: 100 | 300 | 500;\n  readonly phase: E2Phase;\n  readonly mode: E2Mode;\n  readonly sampleCount: 5;\n  readonly rps: number;\n  readonly p50Ms: number;\n  readonly p95Ms: number;\n}\n\nexport const E2_CONNECTIONS = [100, 300, 500] as const;\nexport const E2_PHASES = ["in_stock", "sold_out"] as const;\nexport const E2_MODES = ["v1", "v2"] as const;\n\nexport const E2_PROVENANCE = ${JSON.stringify({ ...provenance, source: "loadtest/results/e2.csv" }, null, 2)} as const;\n\nexport const E2_RESULTS: readonly E2Aggregate[] = [\n${resultLines}\n] as const;\n\nexport function isCompleteE2Aggregate(value: E2Aggregate): boolean {\n  return value.sampleCount === 5 && Number.isFinite(value.rps) && Number.isFinite(value.p50Ms) && Number.isFinite(value.p95Ms);\n}\n`;
}

export function renderMarkdownTable({ results }) {
  const lines = [
    MARKER_START,
    "\n### Bảng trung vị E2 (5 lượt VALID cho mỗi nhóm)\n",
    "| Giai đoạn | Kết nối | V1 thông lượng (req/s) | V1 p50 / p95 (ms) | V2 thông lượng (req/s) | V2 p50 / p95 (ms) |",
    "|---|---:|---:|---:|---:|---:|",
  ];
  for (const phase of PHASES) {
    for (const connections of CONNECTIONS) {
      const v1 = resultFor(results, connections, phase, "v1");
      const v2 = resultFor(results, connections, phase, "v2");
      lines.push(`| ${phaseLabel(phase)} | ${connections} | ${fixed(v1.rps)} | ${fixed(v1.p50Ms)} / ${fixed(v1.p95Ms)} | ${fixed(v2.rps)} | ${fixed(v2.p50Ms)} / ${fixed(v2.p95Ms)} |`);
    }
  }
  lines.push("", MARKER_END);
  return `${lines.join("\n")}\n`;
}

function escapeXml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function chartPanel(results, phase, metric, panelIndex) {
  const column = panelIndex % 3;
  const row = Math.floor(panelIndex / 3);
  const x = 24 + column * 372;
  const y = 74 + row * 292;
  const width = 340;
  const height = 266;
  const legendY = y + 249;
  const values = MODES.flatMap((mode) => CONNECTIONS.map((connections) => resultFor(results, connections, phase, mode)[metric.key]));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const padding = max === min ? 1 : (max - min) * 0.12;
  const lower = Math.max(0, min - padding);
  const upper = max + padding;
  const plotX = x + 50;
  const plotY = y + 58;
  const plotWidth = 258;
  const plotHeight = 138;
  const point = (connections, value) => {
    const horizontal = plotX + (CONNECTIONS.indexOf(connections) * plotWidth) / (CONNECTIONS.length - 1);
    const vertical = plotY + plotHeight - ((value - lower) / (upper - lower)) * plotHeight;
    return [horizontal, vertical];
  };
  const series = MODES.map((mode) => CONNECTIONS.map((connections) => point(connections, resultFor(results, connections, phase, mode)[metric.key])));
  const colors = ["#075985", "#b45309"];
  const dashes = ["", "7 5"];
  const paths = series.map((points, index) => `<polyline points="${points.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" ")}" fill="none" stroke="${colors[index]}" stroke-width="3"${dashes[index] === "" ? "" : ` stroke-dasharray="${dashes[index]}"`}/>`).join("");
  const markers = series.map((points, seriesIndex) => points.map(([px, py]) => seriesIndex === 0
    ? `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4" fill="#075985"/>`
    : `<rect x="${(px - 4).toFixed(1)}" y="${(py - 4).toFixed(1)}" width="8" height="8" fill="#b45309"/>`).join("")).join("");
  const xLabels = CONNECTIONS.map((connections, index) => `<text x="${(plotX + (index * plotWidth) / 2).toFixed(1)}" y="${plotY + plotHeight + 16}" text-anchor="middle" class="axis">${connections}</text>`).join("");
  return `<g data-panel="${phase}-${metric.key}"><rect x="${x}" y="${y}" width="${width}" height="${height}" rx="12" class="panel"/><text x="${x + 16}" y="${y + 28}" class="panel-title">${phaseLabel(phase)} — ${metric.label}</text><text x="${x + 16}" y="${y + 47}" class="unit">Đơn vị: ${metric.unit}</text><line x1="${plotX}" y1="${plotY}" x2="${plotX}" y2="${plotY + plotHeight}" class="axis-line"/><line x1="${plotX}" y1="${plotY + plotHeight}" x2="${plotX + plotWidth}" y2="${plotY + plotHeight}" class="axis-line"/><line x1="${plotX}" y1="${plotY}" x2="${plotX + plotWidth}" y2="${plotY}" class="grid"/><text x="${plotX - 8}" y="${plotY + 4}" text-anchor="end" class="axis">${fixed(upper)}</text><text x="${plotX - 8}" y="${plotY + plotHeight + 4}" text-anchor="end" class="axis">${fixed(lower)}</text>${paths}${markers}${xLabels}<text x="${plotX + plotWidth / 2}" y="${plotY + plotHeight + 34}" text-anchor="middle" class="axis">Kết nối</text><line x1="${x + 20}" y1="${legendY - 4}" x2="${x + 44}" y2="${legendY - 4}" stroke="#075985" stroke-width="3"/><circle cx="${x + 32}" cy="${legendY - 4}" r="4" fill="#075985"/><text x="${x + 52}" y="${legendY}" class="legend">V1 — MongoDB nguyên tử</text><line x1="${x + 190}" y1="${legendY - 4}" x2="${x + 214}" y2="${legendY - 4}" stroke="#b45309" stroke-width="3" stroke-dasharray="7 5"/><rect x="${x + 198}" y="${legendY - 8}" width="8" height="8" fill="#b45309"/><text x="${x + 222}" y="${legendY}" class="legend">V2 — Redis + Lua</text></g>`;
}

export function renderFigure({ provenance, results }) {
  const panels = PHASES.flatMap((phase, phaseIndex) => METRICS.map((metric, metricIndex) => chartPanel(results, phase, metric, phaseIndex * 3 + metricIndex))).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="1140" height="680" viewBox="0 0 1140 680" role="img" aria-labelledby="title desc">\n  <title id="title">E2: so sánh V1 MongoDB nguyên tử và V2 Redis Lua</title>\n  <desc id="desc">Sáu biểu đồ độc lập: thông lượng, p50 và p95 cho giai đoạn còn hàng và hết hàng, tại 100, 300, 500 kết nối. Dữ liệu là trung vị của năm lượt VALID mỗi nhóm từ phiên ${escapeXml(provenance.session)}.</desc>\n  <style>text{font-family:Arial,sans-serif;fill:#172554}.heading{font-size:24px;font-weight:700}.subtitle{font-size:13px;fill:#475569}.panel{fill:#fff;stroke:#cbd5e1;stroke-width:1}.panel-title{font-size:16px;font-weight:700}.unit,.axis,.legend{font-size:11px}.axis-line{stroke:#64748b;stroke-width:1}.grid{stroke:#e2e8f0;stroke-width:1}</style>\n  <rect width="1140" height="680" fill="#f8fafc"/>\n  <text x="24" y="30" class="heading">E2 — V1 MongoDB nguyên tử và V2 Redis + Lua</text>\n  <text x="24" y="52" class="subtitle">Trung vị độc lập của 5 lượt VALID mỗi nhóm; nguồn loadtest/results/e2.csv, session ${escapeXml(provenance.session)}.</text>\n  ${panels}\n  <text x="24" y="658" class="subtitle">Đường liền + chấm tròn: V1. Đường gạch + ô vuông: V2. Chỉ dùng để so sánh tương đối trong môi trường đo đã ghi.</text>\n</svg>\n`;
}

function replaceGeneratedRegion(analysis, markdownTable) {
  const starts = analysis.split(MARKER_START).length - 1;
  const ends = analysis.split(MARKER_END).length - 1;
  if (starts !== 1 || ends !== 1) throw new Error("docs/analysis.md phải có đúng một vùng marker E2");
  const start = analysis.indexOf(MARKER_START);
  const end = analysis.indexOf(MARKER_END);
  if (end < start) throw new Error("Vùng marker E2 sai thứ tự");
  return `${analysis.slice(0, start)}${markdownTable.trimEnd()}${analysis.slice(end + MARKER_END.length)}`;
}

export async function renderArtifacts(root = repositoryRoot) {
  const csv = await readFile(resolve(root, E2_CSV_PATH), "utf8");
  const aggregate = aggregateOfficialE2(parseCsv(csv));
  const analysis = await readFile(resolve(root, ANALYSIS_PATH), "utf8");
  return {
    dataModule: renderDataModule(aggregate),
    figure: renderFigure(aggregate),
    analysis: replaceGeneratedRegion(analysis, renderMarkdownTable(aggregate)),
    aggregate,
  };
}

async function sameFile(path, expected) {
  try {
    return (await readFile(path)).equals(Buffer.from(expected, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

export async function runCli(args, root = repositoryRoot) {
  if (args.length !== 1 || !["--write", "--check"].includes(args[0])) {
    throw new Error("Dùng: node scripts/generate-e2-artifacts.mjs --write | --check");
  }
  const artifacts = await renderArtifacts(root);
  const targets = [
    [resolve(root, DATA_MODULE_PATH), artifacts.dataModule],
    [resolve(root, FIGURE_PATH), artifacts.figure],
    [resolve(root, ANALYSIS_PATH), artifacts.analysis],
  ];
  if (args[0] === "--check") {
    const current = await Promise.all(targets.map(([path, content]) => sameFile(path, content)));
    if (!current.every(Boolean)) throw new Error("E2 artifacts are stale; chạy --write để đồng bộ");
    console.log("E2 artifacts are current");
    return;
  }
  for (const [path, content] of targets) {
    if (!(await sameFile(path, content))) {
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, content, "utf8");
    }
  }
  console.log("Đã sinh E2 artifacts từ CSV chính thức");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runCli(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
