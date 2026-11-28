/* global console */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(webRoot, "dist");
const ssrDir = path.join(webRoot, "dist-ssr");
const assetsDir = path.join(distDir, "assets");
const origin = "https://exscind.app";

const template = readFileSync(path.join(distDir, "index.html"), "utf8");
const { renderPage } = await import(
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

const routes = [
  { out: "index.html", pathname: "/", locale: "zh-CN" },
  { out: "en/index.html", pathname: "/en/", locale: "en-US" },
  { out: "privacy/index.html", pathname: "/privacy/", locale: "zh-CN" },
  { out: "terms/index.html", pathname: "/terms/", locale: "zh-CN" },
  { out: "en/privacy/index.html", pathname: "/en/privacy/", locale: "en-US" },
  { out: "en/terms/index.html", pathname: "/en/terms/", locale: "en-US" },
];

for (const route of routes) {
  const rendered = renderPage(route.pathname, route.locale);
  const canonicalUrl = `${origin}${rendered.canonicalPath}`;
  const zhUrl = `${origin}${rendered.altZhPath}`;
  const enUrl = `${origin}${rendered.altEnPath}`;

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

  const headInject = [
    ...preloads,
    `<link rel="alternate" hreflang="zh-CN" href="${escapeAttr(zhUrl)}" />`,
    `<link rel="alternate" hreflang="en" href="${escapeAttr(enUrl)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${escapeAttr(zhUrl)}" />`,
  ].join("\n    ");

  let pageHtml = template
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
      /<meta name="twitter:title" content="[^"]*" \/>/,
      `<meta name="twitter:title" content="${escapeAttr(rendered.title)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${escapeAttr(rendered.description)}" />`,
    )
    .replace("</head>", `    ${headInject}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${rendered.html}</div>`);

  const target = path.join(distDir, route.out);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, pageHtml, "utf8");
  console.log(`prerendered ${route.out} (${rendered.lang})`);
}

rmSync(ssrDir, { recursive: true, force: true });
