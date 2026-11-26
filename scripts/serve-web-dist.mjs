import http from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const HOST = "127.0.0.1";
const PORT = Number(process.env.PLAYWRIGHT_PORT || process.env.PORT || 14173);
const ROOT = path.resolve(process.cwd(), "apps/web/dist");

const MIME = new Map([
  [".html", "text/html; charset=utf-8"],
  [".js", "application/javascript; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".png", "image/png"],
  [".json", "application/json; charset=utf-8"],
  [".zip", "application/zip"],
  [".txt", "text/plain; charset=utf-8"],
  [".ico", "image/x-icon"],
]);

function resolveSafe(urlPath) {
  const clean = decodeURIComponent((urlPath || "/").split("?")[0]);
  let rel = clean.replace(/^\/+/, "");
  if (!rel || rel.endsWith("/")) {
    rel = `${rel}index.html`;
  }
  const candidate = path.resolve(ROOT, rel);
  if (!candidate.startsWith(ROOT)) return null;
  if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  const withIndex = path.resolve(ROOT, rel, "index.html");
  if (withIndex.startsWith(ROOT) && existsSync(withIndex) && statSync(withIndex).isFile()) {
    return withIndex;
  }
  return null;
}

const server = http.createServer((req, res) => {
  const filePath = resolveSafe(req.url);
  if (!filePath) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { "content-type": MIME.get(ext) || "application/octet-stream" });
  res.end(readFileSync(filePath));
});

server.listen(PORT, HOST, () => {
  console.log(`Serving apps/web/dist at http://${HOST}:${PORT}`);
});
