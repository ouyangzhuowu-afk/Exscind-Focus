/* global console, process */
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { emitGeoFiles } from "./emit-geo.mjs";

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(webRoot, "../..");
const distDir = path.join(webRoot, "dist");
const ssrDir = path.join(webRoot, "dist-ssr");
const assetsDir = path.join(distDir, "assets");
const origin = "https://exscind.app";

function resolveLastMod() {
  const fromEnv = (process.env.BUILD_LASTMOD ?? "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(fromEnv)) return fromEnv;
  try {
    const gitDate = execSync("git log -1 --format=%cs", {
      cwd: repoRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(gitDate)) return gitDate;
  } catch {
    // Fallback when .git metadata is unavailable.
  }
  return new Date().toISOString().slice(0, 10);
}

const lastMod = resolveLastMod();

const template = readFileSync(path.join(distDir, "index.html"), "utf8");
const { PRERENDER_ROUTES, renderPage, getGeoBuildPayload } = await import(
  pathToFileURL(path.join(ssrDir, "entry-server.js")).href
);

const assetFiles = readdirSync(assetsDir);
const interLatin = assetFiles.find((name) => /^inter-latin-wght-normal-.*\.woff2$/.test(name));
const serifLatin = assetFiles.find((name) =>
  /^instrument-serif-latin-400-italic-.*\.woff2$/.test(name),
);

function escapeAttr(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

const sitemapUrls = [];

for (const route of PRERENDER_ROUTES) {
  const rendered = renderPage(route.pathname, route.locale, lastMod);
  const canonicalUrl = `${origin}${rendered.canonicalPath}`;
  const ogImageUrl = `${origin}${rendered.ogImagePath}`;
  const zhUrl = rendered.altZhPath ? `${origin}${rendered.altZhPath}` : null;
  const enUrl = rendered.altEnPath ? `${origin}${rendered.altEnPath}` : null;
  if (!route.noindex) {
    sitemapUrls.push({ loc: canonicalUrl, priority: route.priority });
  }

  const preloads = [];
  if (interLatin) {
    preloads.push(
      `<link rel="preload" as="font" type="font/woff2" href="/assets/${interLatin}" crossorigin />`,
    );
  }
  if (route.locale === "en-US" && serifLatin) {
    preloads.push(
      `<link rel="preload" as="font" type="font/woff2" href="/assets/${serifLatin}" crossorigin />`,
    );
  }

  const alternates = [];
  if (zhUrl) {
    alternates.push(`<link rel="alternate" hreflang="zh-CN" href="${escapeAttr(zhUrl)}" />`);
  }
  if (enUrl) {
    alternates.push(`<link rel="alternate" hreflang="en" href="${escapeAttr(enUrl)}" />`);
  }
  alternates.push(`<link rel="alternate" hreflang="x-default" href="${escapeAttr(zhUrl ?? enUrl ?? canonicalUrl)}" />`);

  const jsonLdScripts = (rendered.jsonLd ?? []).map(
    (entry) =>
      `<script type="application/ld+json">${JSON.stringify(entry).replaceAll("</", "<\\/")}</script>`,
  );

  const robotsMeta = route.noindex ? ['<meta name="robots" content="noindex, nofollow" />'] : [];
  const headInject = [...robotsMeta, ...preloads, ...alternates, ...jsonLdScripts].join("\n    ");

  const pageHtml = template
    .replace(/<html lang="[^"]*"/, `<html lang="${rendered.lang}"`)
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(rendered.title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${escapeAttr(rendered.description)}" />`,
    )
    .replace(
      /<link rel="canonical" href="[^"]*" \/>/,
      `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`,
    )
    .replace(
      /<meta property="og:locale" content="[^"]*" \/>/,
      `<meta property="og:locale" content="${rendered.ogLocale}" />`,
    )
    .replace(
      /<meta property="og:site_name" content="[^"]*" \/>/,
      `<meta property="og:site_name" content="${escapeAttr(rendered.ogSiteName)}" />`,
    )
    .replace(
      /<meta property="og:title" content="[^"]*" \/>/,
      `<meta property="og:title" content="${escapeAttr(rendered.title)}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${escapeAttr(rendered.description)}" />`,
    )
    .replace(
      /<meta property="og:url" content="[^"]*" \/>/,
      `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`,
    )
    .replace(
      /<meta property="og:image" content="[^"]*" \/>/,
      `<meta property="og:image" content="${escapeAttr(ogImageUrl)}" />`,
    )
    .replace(
      /<meta name="twitter:title" content="[^"]*" \/>/,
      `<meta name="twitter:title" content="${escapeAttr(rendered.title)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${escapeAttr(rendered.description)}" />`,
    )
    .replace(
      /<meta name="twitter:image" content="[^"]*" \/>/,
      `<meta name="twitter:image" content="${escapeAttr(ogImageUrl)}" />`,
    )
    .replace("</head>", `    ${headInject}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${rendered.html}</div>`);

  const target = path.join(distDir, route.out);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, pageHtml, "utf8");
  console.log(`prerendered ${route.out} (${rendered.lang})`);
}

const sitemapXml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sitemapUrls.map(
    (u) =>
      `  <url><loc>${escapeXml(u.loc)}</loc><lastmod>${lastMod}</lastmod><priority>${u.priority}</priority></url>`,
  ),
  "</urlset>",
  "",
].join("\n");

writeFileSync(path.join(distDir, "sitemap.xml"), sitemapXml, "utf8");
console.log(`generated sitemap.xml (${sitemapUrls.length} urls, lastmod ${lastMod})`);

emitGeoFiles({
  distDir,
  repoRoot,
  origin,
  lastMod,
  geoPayload: getGeoBuildPayload(),
});

rmSync(ssrDir, { recursive: true, force: true });
