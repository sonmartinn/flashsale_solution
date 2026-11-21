import assert from "node:assert/strict";
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const dist = join(root, "frontend", "dist");
const route = "/ket-qua-thi-nghiem";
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
  const server = createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
      const file = resolveAsset(pathname);
      if (!file) {
        response.writeHead(404, { "Content-Type": "application/json" }).end('{"message":"Không có tài nguyên này"}');
        return;
      }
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
  assert.equal(await browser.js('return document.querySelector("main h1").textContent;'), "Kết quả thí nghiệm E2");
}

chromePath();
// Đặt trình duyệt trước khi nạp helper CDP vì helper chốt executable khi import.
const { launch: launchChrome } = await import("./cdp.mjs");
const profile = join(root, ".taste-skill", `chrome-0405-results-${process.pid}`);
mkdirSync(join(root, ".taste-skill"), { recursive: true });
const server = await serve();
let browser;
try {
  const chunk = getRouteAsset();
  browser = await launchChrome(profile);
  await smoke(browser, server.url, chunk);
} finally {
  try {
    if (browser) await browser.close();
  } finally {
    await server.close();
  }
}
