import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { aggregateOfficialE2, parseCsv } from "../../generate-e2-artifacts.mjs";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const dist = join(root, "frontend", "dist");
const route = "/ket-qua-thi-nghiem";
const artifacts = join(root, ".taste-skill", "results-audit");
const title = "Kết quả thí nghiệm E2";
const scope = "So sánh này chỉ áp dụng cho phiên đo đã ghi nhận.";
const phases = [
  { id: "in_stock", label: "Còn hàng" },
  { id: "sold_out", label: "Hết hàng" },
];
const metrics = [
  { field: "rps", label: "Thông lượng", unit: "req/s" },
  { field: "p50Ms", label: "Độ trễ p50", unit: "ms" },
  { field: "p95Ms", label: "Độ trễ p95", unit: "ms" },
];
const widths = [[1440, 900], [1024, 768], [820, 1180], [768, 1024], [390, 844], [320, 720]];
const number = new Intl.NumberFormat("vi-VN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const mime = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".woff2": "font/woff2", ".svg": "image/svg+xml",
  ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".json": "application/json",
};

function chromePath() {
  if (process.env.EDGE_PATH) return;
  const chrome = [
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].find(existsSync);
  if (!chrome) throw new Error("Không tìm thấy Chrome đã cài. Đặt EDGE_PATH tới Chrome hoặc Chromium.");
  process.env.EDGE_PATH = chrome;
}

function resolveAsset(pathname) {
  const path = resolve(dist, "." + pathname);
  const fromDist = relative(dist, path);
  if (fromDist === ".." || fromDist.startsWith(".." + sep)) return null;
  if (existsSync(path) && statSync(path).isFile()) return path;
  return pathname === "/" || pathname === route ? join(dist, "index.html") : null;
}

async function serve() {
  let held;
  const server = createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
      const file = resolveAsset(pathname);
      if (!file) {
        response.writeHead(404, { "Content-Type": "application/json" }).end('{"message":"Không có tài nguyên này"}');
        return;
      }
      if (pathname === held?.pathname) await held.wait;
      const content = await readFile(file);
      response.writeHead(200, { "Content-Type": mime[extname(file)] ?? "application/octet-stream" }).end(content);
    } catch {
      response.writeHead(400).end();
    }
  });
  await new Promise((res, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", res);
  });
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    hold(pathname) {
      let release;
      const wait = new Promise((resolve) => { release = resolve; });
      held = { pathname, wait };
      return () => { held = undefined; release(); };
    },
    close: () => new Promise((res, reject) => server.close((error) => error ? reject(error) : res())),
  };
}

function getRouteAsset() {
  const chunks = readdirSync(join(dist, "assets")).filter((name) => /^ResultsPage-.*\.js$/.test(name));
  assert.equal(chunks.length, 1, "Cần đúng một chunk ResultsPage trong bản build");
  return "/assets/" + chunks[0];
}

function resourcePath(value) {
  return new URL(value).pathname;
}

async function smoke(browser, base, chunk) {
  await browser.goto(base + "/");
  await browser.waitFor('document.querySelector("footer .results-link")');
  assert.ok(!browser.resources.some((url) => resourcePath(url) === chunk || /recharts/i.test(resourcePath(url))),
    "Trang chủ đã nạp chunk của kết quả");
  const requestsBeforeNavigation = browser.resources.length;
  await browser.js('document.querySelector("footer .results-link").click();');
  await browser.waitFor('document.querySelector(".results__chart-plot svg.recharts-surface")');
  assert.ok(browser.resources.some((url) => resourcePath(url) === chunk), "Chunk kết quả chưa được tải");
  const first = await browser.js(`
    const element = document.querySelector(".results__chart");
    const plot = element.querySelector(".results__chart-plot");
    return { title: element.querySelector("h3").textContent, height: plot.getBoundingClientRect().height,
      svgHeight: plot.querySelector("svg.recharts-surface").getBoundingClientRect().height };
  `);
  assert.equal(first.title, "Thông lượng");
  assert.equal(first.height, 320);
  assert.ok(first.svgHeight > 0);
  console.log(`PASS Chrome smoke: ${chunk}, ${first.title}, ${first.svgHeight}px`);
  await browser.goto(base + route);
  await browser.waitFor('document.querySelector(".results__chart-plot svg.recharts-surface")');
  assert.equal(await browser.js('return document.querySelector("main h1").textContent;'), title);
  assert.ok(browser.resources.slice(requestsBeforeNavigation).every((url) => !resourcePath(url).startsWith("/api/")),
    "Trang kết quả không được gọi API");
}

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: root, stdio: "inherit", windowsHide: true });
    child.once("error", reject);
    child.once("close", (status) => resolve(status ?? 1));
  });
}

async function build() {
  const status = process.platform === "win32"
    ? await run(process.env.ComSpec ?? "cmd.exe", ["/d", "/s", "/c", "npm.cmd --prefix frontend run build"])
    : await run("npm", ["--prefix", "frontend", "run", "build"]);
  assert.equal(status, 0, "Build frontend thất bại");
}

async function tasteGate(url) {
  const relativeGate = ".agents/skills/design-taste-frontend/scripts/gate.mjs";
  const script = [join(root, relativeGate), join(root, "../../..", relativeGate)].find(existsSync);
  assert.ok(script, "Thiếu design-taste-frontend trong .agents/skills");
  const profile = join(root, ".taste-skill", "chrome-0405-results-gate");
  const setup = await run(process.execPath, [script, "--start", url, "--kind", "product",
    "--category", "kết quả thí nghiệm E2", "--primary", "Xem số liệu"]);
  return setup || await run(process.execPath, [script, url, "--profile", profile]);
}

const plotSelector = ".results__chart-plot svg.recharts-surface";

async function viewportSnapshot(browser) {
  return browser.js(`
    const texts = (root, selector) => [...root.querySelectorAll(selector)].map((node) => node.textContent.trim());
    const bounds = (node) => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return { x, y, width, height };
    };
    const style = (node) => getComputedStyle(node);
    const footer = document.querySelector("footer .results-link");
    const lead = document.querySelector(".results__lead");
    const lines = document.createRange();
    lines.selectNodeContents(lead);
    return {
      width: window.innerWidth,
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
      title: texts(document, "main h1"), copy: texts(document, ".results > .wrap > p"),
      leadLines: lines.getClientRects().length,
      footer: { height: bounds(footer).height, label: footer.textContent.trim(), current: footer.getAttribute("aria-current") },
      sections: [...document.querySelectorAll(".results__phase")].map((section) => ({
        label: texts(section, ":scope > h2")[0],
        charts: [...section.querySelectorAll(".results__chart")].map((chart) => {
          const svg = chart.querySelector(${JSON.stringify(plotSelector)});
          const shapes = (parent, mode) => [...parent.querySelectorAll('[data-marker="' + mode + '"]')].map((node) => ({
            tag: node.localName, color: node.getAttribute("fill"), label: node.getAttribute("aria-label"),
          }));
          const lines = (parent, selector) => [...parent.querySelectorAll(selector)].map((node) => ({
            color: node.getAttribute("stroke"), dash: node.getAttribute("stroke-dasharray"),
          })).sort((a, b) => a.color.localeCompare(b.color));
          return {
            heading: texts(chart, "h3")[0], bounds: bounds(chart), plot: bounds(svg),
            x: texts(svg, ".recharts-xAxis-tick-labels .recharts-cartesian-axis-tick-value"),
            xUnit: texts(svg, ".results__x-unit"),
            yUnit: texts(svg, ".results__y-unit"),
            yTicks: texts(svg, ".recharts-yAxis-tick-labels .recharts-cartesian-axis-tick-value"),
            legend: texts(chart, ".results__legend li"),
            lines: lines(svg, "path.recharts-line-curve"),
            legendLines: lines(chart, ".results__legend line"),
            dots: [shapes(svg, "V1"), shapes(svg, "V2")],
            legendShapes: [shapes(chart.querySelector(".results__legend"), "V1"), shapes(chart.querySelector(".results__legend"), "V2")],
          };
        }),
        gap: style(section.querySelector(".results__charts")).rowGap,
      })),
    };
  `);
}

function assertChart(chart, phase, metric, rows, width, previous) {
  const name = `${width}px · ${phase.label} · ${metric.label}`;
  assert.equal(chart.heading, metric.label, name);
  assert.equal(chart.plot.height, width < 640 ? 280 : 320, name);
  assert.ok(chart.plot.width > 0 && chart.bounds.x >= 0 &&
    chart.bounds.x + chart.bounds.width <= width, name);
  if (previous) {
    assert.equal(chart.bounds.x, previous.x, name);
    assert.equal(chart.bounds.width, previous.width, name);
    assert.equal(chart.bounds.y - previous.y - previous.height, 32, name);
  }
  assert.deepEqual(chart.x, ["100", "300", "500"], name);
  assert.deepEqual(chart.xUnit, ["Kết nối"], name);
  assert.deepEqual(chart.yUnit, [metric.unit], name);
  assert.ok(chart.yTicks.length >= 2 && chart.yTicks.every(Boolean), name);
  assert.deepEqual(chart.legend, ["V1", "V2"], name);
  const lines = [{ color: "#0a0a0a", dash: null }, { color: "#1f6b3a", dash: "6 4" }];
  assert.deepEqual(chart.lines, lines, name);
  assert.deepEqual(chart.legendLines, lines, name);
  for (const [i, mode] of ["v1", "v2"].entries()) {
    const tag = i === 0 ? "circle" : "rect";
    const { color } = lines[i];
    assert.deepEqual(chart.legendShapes[i], [{ tag, color, label: null }], name);
    assert.deepEqual(chart.dots[i], rows.filter((row) => row.mode === mode).map((row) => ({
      tag, color, label: `${mode.toUpperCase()} · ${row.connections} kết nối · ${number.format(row[metric.field])} ${metric.unit}`,
    })), name);
  }
}

async function assertTooltip(browser, selector, phase, metric, rows, width) {
  const point = await browser.js(`
    const mark = document.querySelector(${JSON.stringify(selector)}).querySelectorAll(".results__chart-plot [data-marker=V1]")[1];
    mark.scrollIntoView({ block: "center" });
    const rect = mark.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  `);
  await browser.send("Input.dispatchMouseEvent", { type: "mouseMoved", ...point });
  const tooltipSelector = `${selector} .results__tooltip`;
  await browser.waitFor(`document.querySelector(${JSON.stringify(tooltipSelector)})`);
  const tooltip = await browser.js(`
    const el = document.querySelector(${JSON.stringify(tooltipSelector)});
    const rect = el.getBoundingClientRect();
    return { text: [...el.querySelectorAll("p")].map((p) => p.textContent), left: rect.left, right: rect.right };
  `);
  assert.deepEqual(tooltip.text, [`${phase.label} · 300 kết nối`,
    ...rows.filter((row) => row.connections === 300)
      .map((row) => `${row.mode.toUpperCase()} ${number.format(row[metric.field])} ${metric.unit}`)]);
  assert.ok(tooltip.left >= 0 && tooltip.right <= width, `Tooltip tràn ở ${width}px`);
  await browser.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 0, y: 0 });
}

async function assertDisclosure(browser, phaseIndex, phase, rows, width) {
  const selector = `.results__phase:nth-of-type(${phaseIndex + 1})`;
  const state = () => browser.js(`
    const section = document.querySelector(${JSON.stringify(selector)});
    const button = section.querySelector("button");
    const wrapper = document.getElementById(button.getAttribute("aria-controls"));
    const buttonStyle = getComputedStyle(button);
    const tableStyle = getComputedStyle(wrapper);
    return {
      label: button.textContent.trim(), expanded: button.getAttribute("aria-expanded"),
      buttonFocused: button === document.activeElement, buttonHeight: button.getBoundingClientRect().height,
      buttonFits: button.scrollWidth <= button.clientWidth && button.scrollHeight <= button.clientHeight,
      buttonOutline: [buttonStyle.outlineStyle, buttonStyle.outlineWidth, buttonStyle.outlineOffset],
      hidden: wrapper.hidden, tableFocused: wrapper === document.activeElement, tableLabel: wrapper.getAttribute("aria-label"),
      tableOutline: [tableStyle.outlineStyle, tableStyle.outlineWidth, tableStyle.outlineOffset],
      tableOverflow: wrapper.scrollWidth > wrapper.clientWidth, scrollLeft: wrapper.scrollLeft,
      caption: wrapper.querySelector("caption")?.textContent,
      heads: [...wrapper.querySelectorAll("th[scope=col]")].map((cell) => cell.textContent),
      rows: [...wrapper.querySelectorAll("tbody tr")].map((row) => [...row.cells].map((cell) => cell.textContent)),
      scrollWidth: document.documentElement.scrollWidth,
    };
  `);
  await browser.js(`document.querySelector(${JSON.stringify(selector + " .results__chart:last-child svg.recharts-surface")}).focus();`);
  await browser.key("Tab", "Tab", 9);
  const closed = await state();
  assert.equal(closed.label, "Xem số liệu");
  assert.equal(closed.expanded, "false");
  assert.ok(closed.hidden && closed.buttonFocused && closed.buttonHeight >= 44 && closed.buttonFits);
  assert.deepEqual(closed.buttonOutline, ["solid", "2px", "2px"]);
  await browser.key("Enter", "Enter", 13);
  const opened = await state();
  assert.equal(opened.label, "Ẩn số liệu");
  assert.equal(opened.expanded, "true");
  assert.ok(!opened.hidden && opened.buttonFocused && opened.buttonHeight >= 44 && opened.buttonFits);
  assert.equal(opened.caption, `Trung vị E2 giai đoạn ${phase.label}, n = 5 lượt VALID mỗi nhóm`);
  assert.deepEqual(opened.heads, ["Kết nối", "Mode", "Thông lượng (req/s)", "p50 (ms)", "p95 (ms)"]);
  assert.deepEqual(opened.rows, rows.map((row) => [
    String(row.connections), row.mode.toUpperCase(), ...metrics.map(({ field }) => number.format(row[field])),
  ]));
  assert.ok(opened.scrollWidth <= width);
  await browser.key("Tab", "Tab", 9);
  const focused = await state();
  assert.ok(focused.tableFocused && focused.tableLabel.includes(phase.label));
  assert.deepEqual(focused.tableOutline, ["solid", "2px", "2px"]);
  if (width < 640) {
    assert.ok(focused.tableOverflow);
    await browser.key("ArrowRight", "ArrowRight", 39);
    await browser.waitFor(`document.querySelector(${JSON.stringify(selector + " .results__table")}).scrollLeft > 0`);
  }
  // Shift+Tab dùng CDP trực tiếp để giữ hành vi bàn phím thật.
  for (const type of ["keyDown", "keyUp"]) {
    await browser.send("Input.dispatchKeyEvent", { type, key: "Tab", code: "Tab", modifiers: 8, windowsVirtualKeyCode: 9 });
  }
  assert.ok((await state()).buttonFocused);
  await browser.key(" ", "Space", 32);
  const again = await state();
  assert.equal(again.label, "Xem số liệu");
  assert.equal(again.expanded, "false");
  assert.ok(again.hidden && again.buttonFocused);
  return { label: phase.label, rows: opened.rows, keyboardScroll: width < 640 };
}

async function auditViewports(browser, results) {
  const diagnostics = [];
  for (const [width, height] of widths) {
    await browser.viewport(width, height);
    await browser.waitFor(`window.innerWidth === ${width} &&
      [...document.querySelectorAll(${JSON.stringify(plotSelector)})].length === 6 &&
      [...document.querySelectorAll(${JSON.stringify(plotSelector)})].every(svg =>
        Math.abs(svg.getBoundingClientRect().width - svg.closest(".results__chart-plot").clientWidth) <= 1)`);
    const view = await viewportSnapshot(browser);
    assert.deepEqual(view.title, [title]);
    assert.equal(view.width, width);
    assert.ok(view.scrollWidth <= view.clientWidth, `Cuộn ngang trang ở ${width}px`);
    assert.deepEqual(view.sections.map(({ label }) => label), phases.map(({ label }) => label));
    assert.ok(view.footer.height >= 44);
    assert.equal(view.footer.label, "Kết quả thí nghiệm");
    assert.equal(view.footer.current, "page");
    const soldOut = results.filter((row) => row.phase === "sold_out" && row.connections === 300);
    const leadFor = (mode) => {
      const row = soldOut.find((result) => result.mode === mode);
      return `${number.format(row.rps)} req/s, p50 ${number.format(row.p50Ms)} ms và p95 ${number.format(row.p95Ms)} ms`;
    };
    assert.ok(view.copy.includes(`Ở giai đoạn hết hàng với 300 kết nối, V2 đạt ${leadFor("v2")}, còn V1 đạt ${leadFor("v1")}.`));
    assert.ok(view.copy.includes(scope));
    if (width < 640) assert.ok(view.leadLines > 1);
    const tables = [];
    for (const [phaseIndex, phase] of phases.entries()) {
      const { charts, gap } = view.sections[phaseIndex];
      assert.equal(gap, "32px");
      assert.equal(charts.length, 3);
      const rows = results.filter((row) => row.phase === phase.id);
      for (const [i, metric] of metrics.entries()) {
        assertChart(charts[i], phase, metric, rows, width, charts[i - 1]?.bounds);
        await assertTooltip(browser, `.results__phase:nth-of-type(${phaseIndex + 1}) [data-metric="${metric.field}"]`,
          phase, metric, rows, width);
      }
      tables.push(await assertDisclosure(browser, phaseIndex, phase, rows, width));
    }
    await browser.js("document.activeElement?.blur(); window.scrollTo(0, 0);");
    await browser.shot(join(artifacts, `results-${width}.png`), true);
    diagnostics.push({ width, height, view, tables });
    console.log(`PASS ${width}×${height}: 6 biểu đồ, tooltip, bảng, bàn phím và cuộn ngang`);
  }
  return diagnostics;
}

async function auditPending(browser, server, chunk) {
  await browser.send("Network.setCacheDisabled", { cacheDisabled: true });
  const release = server.hold(chunk);
  try {
    await browser.send("Page.navigate", { url: server.url + route });
    await browser.waitFor('document.querySelector("main [role=status]")');
    const views = [];
    for (const width of [390, 320]) {
      await browser.viewport(width, 844);
      const view = await browser.js(`
        const status = document.querySelector("main [role=status]");
        return { heading: document.querySelector("main h1").textContent, copy: status.textContent,
          width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth,
          chart: Boolean(document.querySelector(".results__chart")), right: status.getBoundingClientRect().right };
      `);
      assert.equal(view.heading, title);
      assert.equal(view.copy, "Đang tải kết quả thí nghiệm…");
      assert.equal(view.width, width);
      assert.ok(!view.chart && view.right <= width && view.scrollWidth <= width);
      await browser.shot(join(artifacts, `loading-${width}.png`));
      views.push(view);
    }
    return views;
  } finally {
    release();
  }
}

async function auditRejected(browser, url, chunk) {
  await browser.send("Network.setBlockedURLs", { urls: [url + chunk] });
  await browser.goto(url + route);
  await browser.waitFor('document.querySelector("main [role=alert]")');
  const views = [];
  for (const width of [390, 320]) {
    await browser.viewport(width, 844);
    for (let count = 0; count < 12; count += 1) {
      const focused = await browser.js('return document.activeElement.matches(".results__problem a:focus-visible");');
      if (focused) break;
      await browser.key("Tab", "Tab", 9);
    }
    const view = await browser.js(`
      const alert = document.querySelector("main [role=alert]");
      const link = alert.querySelector("a");
      const style = getComputedStyle(link);
      return { copy: [...alert.querySelectorAll("p")].map((p) => p.textContent), link: link.textContent,
        href: link.getAttribute("href"), focused: link.matches(":focus-visible"), height: link.getBoundingClientRect().height,
        outline: [style.outlineStyle, style.outlineWidth, style.outlineOffset],
        width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth,
        chart: Boolean(document.querySelector(".results__chart")), right: alert.getBoundingClientRect().right };
    `);
    assert.deepEqual(view.copy, ["Không tải được trang kết quả thí nghiệm.", "Hãy tải lại trang hoặc về trang chủ."]);
    assert.equal(view.link, "Về trang chủ");
    assert.equal(view.href, "/");
    assert.equal(view.width, width);
    assert.deepEqual(view.outline, ["solid", "2px", "2px"]);
    assert.ok(!view.chart && view.focused && view.height >= 44 && view.right <= width && view.scrollWidth <= width);
    await browser.shot(join(artifacts, `error-${width}.png`));
    views.push(view);
  }
  return views;
}

async function audit(server, chunk, smokeOnly) {
  chromePath();
  // Đặt trình duyệt trước khi nạp helper CDP vì helper chốt executable khi import.
  const { launch: launchChrome } = await import("./cdp.mjs");
  const profile = (suffix = "") => join(root, ".taste-skill", `chrome-0405-results-${process.pid}${suffix}`);
  const browser = await launchChrome(profile());
  let viewports;
  try {
    await smoke(browser, server.url, chunk);
    if (smokeOnly) return;
    mkdirSync(artifacts, { recursive: true });
    const official = await readFile(join(root, "loadtest", "results", "e2.csv"), "utf8");
    viewports = await auditViewports(browser, aggregateOfficialE2(parseCsv(official)).results);
  } finally {
    await browser.close();
  }

  const loadingBrowser = await launchChrome(profile("-loading"), { width: 390, height: 844 });
  let loading;
  try {
    loading = await auditPending(loadingBrowser, server, chunk);
  } finally {
    await loadingBrowser.close();
  }

  const errorBrowser = await launchChrome(profile("-error"), { width: 390, height: 844 });
  try {
    const rejected = await auditRejected(errorBrowser, server.url, chunk);
    writeFileSync(join(artifacts, "report.json"), JSON.stringify({ chunk, viewports, loading, rejected }, null, 2));
    console.log("PASS trạng thái tải chậm và chunk bị chặn tại 390px và 320px");
  } finally {
    await errorBrowser.close();
  }
}

const [mode, ...extra] = process.argv.slice(2);
assert.ok(extra.length === 0 && [undefined, "--smoke", "--taste-gate"].includes(mode),
  "Cách chạy: node scripts/test/ui-browser/results-audit.mjs [--smoke|--taste-gate]");
await build();
const server = await serve();
try {
  if (mode === "--taste-gate") process.exitCode = await tasteGate(server.url + route);
  else await audit(server, getRouteAsset(), mode === "--smoke");
} finally {
  await server.close();
}
