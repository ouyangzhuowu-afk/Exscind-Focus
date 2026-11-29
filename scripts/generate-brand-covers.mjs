import { chromium } from "@playwright/test";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const webRequire = createRequire(path.join(root, "apps/web/package.json"));

const interWoff2 = fs.readFileSync(
  webRequire.resolve("@fontsource-variable/inter/files/inter-latin-wght-normal.woff2"),
).toString("base64");
const serifItalicWoff2 = fs.readFileSync(
  webRequire.resolve("@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2"),
).toString("base64");
const serifNormalWoff2 = fs.readFileSync(
  webRequire.resolve("@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2"),
).toString("base64");

const FONT_CSS = `
@font-face {
  font-family: "InterCover";
  src: url("data:font/woff2;base64,${interWoff2}") format("woff2");
  font-weight: 100 900;
  font-style: normal;
  font-display: block;
}
@font-face {
  font-family: "InstrumentSerifCover";
  src: url("data:font/woff2;base64,${serifItalicWoff2}") format("woff2");
  font-weight: 400;
  font-style: italic;
  font-display: block;
}
@font-face {
  font-family: "InstrumentSerifCover";
  src: url("data:font/woff2;base64,${serifNormalWoff2}") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: block;
}
`;

// True macOS/Linear continuous-curvature squircle path (straight facets + smooth G2-like cubic corners)
const SQUIRCLE_OUTER =
  "M 34,5 L 86,5 C 103.5,5 115,16.5 115,34 L 115,86 C 115,103.5 103.5,115 86,115 L 34,115 C 16.5,115 5,103.5 5,86 L 5,34 C 5,16.5 16.5,5 34,5 Z";
const SQUIRCLE_RIM =
  "M 34,5.7 L 86,5.7 C 103,5.7 114.3,17 114.3,34 L 114.3,86 C 114.3,103 103,114.3 86,114.3 L 34,114.3 C 17,114.3 5.7,103 5.7,86 L 5.7,34 C 5.7,17 17,5.7 34,5.7 Z";

function sculptedMonolithIcon({ size, uid, variant = "obsidian" }) {
  const isLightSlab = variant === "limestone-invert";
  return `
  <svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <clipPath id="${uid}-squircle">
        <path d="${SQUIRCLE_OUTER}"/>
      </clipPath>

      <linearGradient id="${uid}-slab" x1="12" y1="8" x2="108" y2="114" gradientUnits="userSpaceOnUse">
        ${
          isLightSlab
            ? `<stop offset="0%" stop-color="#202328"/>
               <stop offset="52%" stop-color="#121418"/>
               <stop offset="100%" stop-color="#08090B"/>`
            : variant === "glass"
              ? `<stop offset="0%" stop-color="#1E232B"/>
                 <stop offset="48%" stop-color="#0F1318"/>
                 <stop offset="100%" stop-color="#07090C"/>`
              : `<stop offset="0%" stop-color="#1B1E23"/>
                 <stop offset="48%" stop-color="#0D0F13"/>
                 <stop offset="100%" stop-color="#060709"/>`
        }
      </linearGradient>

      <radialGradient id="${uid}-topglow" cx="24%" cy="16%" r="68%">
        <stop offset="0%" stop-color="rgba(247,246,242,0.10)"/>
        <stop offset="58%" stop-color="rgba(247,246,242,0.02)"/>
        <stop offset="100%" stop-color="rgba(247,246,242,0)"/>
      </radialGradient>

      <linearGradient id="${uid}-rim" x1="8" y1="6" x2="112" y2="114" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="rgba(247,246,242,0.30)"/>
        <stop offset="45%" stop-color="rgba(247,246,242,0.09)"/>
        <stop offset="80%" stop-color="rgba(95,163,135,0.20)"/>
        <stop offset="100%" stop-color="rgba(255,255,255,0.05)"/>
      </linearGradient>

      <linearGradient id="${uid}-limestone" x1="22" y1="20" x2="86" y2="98" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FCFBF9"/>
        <stop offset="62%" stop-color="#F2F0E8"/>
        <stop offset="100%" stop-color="#E1DED4"/>
      </linearGradient>

      <linearGradient id="${uid}-shard" x1="74" y1="50" x2="104" y2="98" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#A6B3AE" stop-opacity="0.42"/>
        <stop offset="100%" stop-color="#64706B" stop-opacity="0.24"/>
      </linearGradient>

      <linearGradient id="${uid}-cut-silver" x1="99.6" y1="5" x2="50" y2="115" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="rgba(247,246,242,0.06)"/>
        <stop offset="36%" stop-color="rgba(247,246,242,0.52)"/>
        <stop offset="70%" stop-color="rgba(247,246,242,0.28)"/>
        <stop offset="100%" stop-color="rgba(247,246,242,0.04)"/>
      </linearGradient>

      <linearGradient id="${uid}-cut-sage" x1="108.8" y1="5" x2="59.2" y2="115" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="rgba(95,163,135,0)"/>
        <stop offset="48%" stop-color="rgba(95,163,135,0.44)"/>
        <stop offset="100%" stop-color="rgba(95,163,135,0)"/>
      </linearGradient>

      <filter id="${uid}-relief" x="-15%" y="-15%" width="135%" height="140%">
        <feDropShadow dx="0" dy="2.5" stdDeviation="2.2" flood-color="#000000" flood-opacity="0.72"/>
        <feDropShadow dx="0" dy="0.7" stdDeviation="0.5" flood-color="#000000" flood-opacity="0.52"/>
      </filter>
    </defs>

    <g clip-path="url(#${uid}-squircle)">
      <rect x="5" y="5" width="110" height="110" fill="url(#${uid}-slab)"/>
      <rect x="5" y="5" width="110" height="110" fill="url(#${uid}-topglow)"/>

      <!-- Recessed surgical vacuum trench along exact dx/dy = -0.45 plane -->
      <polygon points="99.2,5 108.8,5 59.3,115 49.7,115" fill="#030405" fill-opacity="0.90"/>
      <line x1="99.2" y1="5" x2="49.7" y2="115" stroke="url(#${uid}-cut-silver)" stroke-width="0.9"/>
      <line x1="108.4" y1="5" x2="58.9" y2="115" stroke="url(#${uid}-cut-sage)" stroke-width="1.35"/>

      <!-- Machined bottom inner thickness shadow -->
      <path d="M 5,82 L 5,86 C 5,103.5 16.5,115 34,115 L 86,115 C 103.5,115 115,103.5 115,86 L 115,82"
        stroke="rgba(0,0,0,0.62)" stroke-width="2.6" fill="none"/>

      <!-- Raised Carved Limestone E + Recessed Excised Shards (24x24 -> 3.85x scale + centered offset) -->
      <g transform="translate(13.8, 13.8) scale(3.85)">
        <path d="M19.17 10.3H20.5V13.7H17.64L19.17 10.3Z" fill="url(#${uid}-shard)"/>
        <path d="M16.33 16.6H20.5V20H14.8L16.33 16.6Z" fill="url(#${uid}-shard)"/>

        <g filter="url(#${uid}-relief)">
          <path d="M3.5 4H19.6L18.07 7.4H6.8V10.3H16.77L15.24 13.7H6.8V16.6H13.93L12.4 20H3.5V4Z" fill="url(#${uid}-limestone)"/>
          <path d="M3.5 4.12H19.52M6.8 10.42H16.70M6.8 16.72H13.86" stroke="#FFFFFF" stroke-width="0.22" stroke-opacity="0.88"/>
        </g>
      </g>
    </g>

    <path d="${SQUIRCLE_RIM}" stroke="url(#${uid}-rim)" stroke-width="1.25"/>
  </svg>`;
}

function proceduralBackdropScript(config) {
  return `
  (function() {
    const canvas = document.getElementById("bg-canvas");
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const mode = ${JSON.stringify(config.mode)};
    const hasCut = ${Boolean(config.hasCut)};
    const cutTopX = W * ${config.cutTopRatio ?? 0.94};
    const slope = -0.45; // Exact BladeMark dx/dy slope
    const trenchW = W * ${config.trenchRatio ?? 0.04};
    const cutX = (y) => cutTopX + slope * y;

    // 1. Base surface
    if (mode === "limestone") {
      const base = ctx.createLinearGradient(0, 0, W, H);
      base.addColorStop(0, "#F6F4EE");
      base.addColorStop(0.58, "#EFECE3");
      base.addColorStop(1, "#E6E2D7");
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);

      if (hasCut) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cutX(0) + trenchW, 0);
        ctx.lineTo(W, 0);
        ctx.lineTo(W, H);
        ctx.lineTo(cutX(H) + trenchW, H);
        ctx.closePath();
        const calmGrad = ctx.createLinearGradient(cutX(H * 0.5), 0, W, H * 0.85);
        calmGrad.addColorStop(0, "#FBF9F5");
        calmGrad.addColorStop(1, "#F4F1EA");
        ctx.fillStyle = calmGrad;
        ctx.fill();
        ctx.restore();
      }
    } else if (mode === "crest") {
      const cx = W * ${config.crestCenterXRatio ?? 0.5};
      const cy = H * ${config.crestCenterYRatio ?? 0.43};
      const base = ctx.createRadialGradient(cx, cy, W * 0.03, cx, H * 0.5, W * 0.76);
      base.addColorStop(0, "#15191F");
      base.addColorStop(0.48, "#0B0D11");
      base.addColorStop(1, "#050608");
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);

      // Subtle sage atmospheric rim in upper-right
      const sageMist = ctx.createRadialGradient(W * 0.86, H * 0.18, 10, W * 0.86, H * 0.18, W * 0.52);
      sageMist.addColorStop(0, "rgba(95, 163, 135, 0.075)");
      sageMist.addColorStop(1, "rgba(95, 163, 135, 0)");
      ctx.fillStyle = sageMist;
      ctx.fillRect(0, 0, W, H);

      // Precision optical aperture rings + architectural crosshairs
      for (const [idx, r] of [W * 0.17, W * 0.27, W * 0.39].entries()) {
        ctx.strokeStyle = idx === 0 ? "rgba(247, 246, 242, 0.055)" : "rgba(247, 246, 242, 0.032)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      // Edition A: Excised Monolith (Flagship)
      const base = ctx.createLinearGradient(0, 0, W, H);
      base.addColorStop(0, "#060709");
      base.addColorStop(0.55, "#0A0C10");
      base.addColorStop(1, "#0E1115");
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);

      const leftGlow = ctx.createRadialGradient(W * 0.18, H * 0.20, 10, W * 0.18, H * 0.20, W * 0.54);
      leftGlow.addColorStop(0, "rgba(247, 246, 242, 0.042)");
      leftGlow.addColorStop(1, "rgba(247, 246, 242, 0)");
      ctx.fillStyle = leftGlow;
      ctx.fillRect(0, 0, W, H);

      if (hasCut) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cutX(0) + trenchW, 0);
        ctx.lineTo(W, 0);
        ctx.lineTo(W, H);
        ctx.lineTo(cutX(H) + trenchW, H);
        ctx.closePath();
        const sanctuary = ctx.createRadialGradient(W * 0.86, H * 0.34, W * 0.03, W * 0.82, H * 0.48, W * 0.52);
        sanctuary.addColorStop(0, "rgba(236, 235, 228, 0.095)");
        sanctuary.addColorStop(0.48, "rgba(95, 163, 135, 0.055)");
        sanctuary.addColorStop(1, "rgba(12, 15, 18, 0.02)");
        ctx.fillStyle = sanctuary;
        ctx.fill();
        ctx.restore();
      }
    }

    if (hasCut) {
      // 2. Compressed architectural "feed strata" on the left that stop RAZOR-CLEAN at the surgical cut
      const rowCount = ${config.strataRows ?? 22};
      const startZoneX = W * ${config.strataStartRatio ?? 0.38};
      for (let i = 0; i < rowCount; i++) {
        const t = (i + 0.5) / rowCount;
        const y = Math.round(H * (0.08 + t * 0.84)) + 0.5;
        const xEnd = cutX(y);
        const seed = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
        const frac = seed - Math.floor(seed);
        const xStart = startZoneX + frac * (W * 0.14);
        if (xEnd <= xStart + 18) continue;

        const lineGrad = ctx.createLinearGradient(xStart, y, xEnd, y);
        if (mode === "limestone") {
          lineGrad.addColorStop(0, "rgba(24, 24, 27, 0)");
          lineGrad.addColorStop(0.55, "rgba(24, 24, 27, 0.05)");
          lineGrad.addColorStop(1, "rgba(24, 24, 27, 0.13)");
        } else {
          const peakAlpha = mode === "crest" ? 0.055 : 0.085;
          lineGrad.addColorStop(0, "rgba(247, 246, 242, 0)");
          lineGrad.addColorStop(0.5, "rgba(247, 246, 242, " + (peakAlpha * 0.42).toFixed(3) + ")");
          lineGrad.addColorStop(1, "rgba(247, 246, 242, " + peakAlpha.toFixed(3) + ")");
        }
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = (i % 4 === 0) ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(xStart, y);
        ctx.lineTo(xEnd, y);
        ctx.stroke();
      }

      // 3. Surgical Vacuum Trench — gradient vector STRICTLY PERPENDICULAR (1, 0.45) to the diagonal cut!
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cutX(0), 0);
      ctx.lineTo(cutX(0) + trenchW, 0);
      ctx.lineTo(cutX(H) + trenchW, H);
      ctx.lineTo(cutX(H), H);
      ctx.closePath();

      // Normal vector to line x - (-0.45)*y = c is n = (1, 0.45), |n|^2 = 1.2025.
      // Horizontal shift dx = trenchW projects along n by delta = trenchW / 1.2025 * (1, 0.45).
      const anchorY = H * 0.5;
      const ax0 = cutX(anchorY);
      const ay0 = anchorY;
      const proj = trenchW / 1.2025;
      const ax1 = ax0 + proj;
      const ay1 = ay0 + proj * 0.45;

      const trenchGrad = ctx.createLinearGradient(ax0, ay0, ax1, ay1);
      if (mode === "limestone") {
        trenchGrad.addColorStop(0, "rgba(24, 24, 27, 0.11)");
        trenchGrad.addColorStop(0.32, "rgba(24, 24, 27, 0.045)");
        trenchGrad.addColorStop(0.84, "rgba(59, 110, 92, 0.08)");
        trenchGrad.addColorStop(1, "rgba(255, 255, 255, 0.65)");
      } else {
        trenchGrad.addColorStop(0, "#020304");
        trenchGrad.addColorStop(0.68, "#050709");
        trenchGrad.addColorStop(0.92, "rgba(95, 163, 135, 0.16)");
        trenchGrad.addColorStop(1, "rgba(95, 163, 135, 0.04)");
      }
      ctx.fillStyle = trenchGrad;
      ctx.fill();
      ctx.restore();

      // Left knife-edge silver-limestone specular highlight
      const knifeEdge = ctx.createLinearGradient(cutX(0), 0, cutX(H), H);
      if (mode === "limestone") {
        knifeEdge.addColorStop(0, "rgba(24, 24, 27, 0.04)");
        knifeEdge.addColorStop(0.45, "rgba(24, 24, 27, 0.22)");
        knifeEdge.addColorStop(1, "rgba(24, 24, 27, 0.05)");
      } else {
        knifeEdge.addColorStop(0, "rgba(247, 246, 242, 0.05)");
        knifeEdge.addColorStop(0.38, "rgba(247, 246, 242, 0.44)");
        knifeEdge.addColorStop(0.68, "rgba(247, 246, 242, 0.24)");
        knifeEdge.addColorStop(1, "rgba(247, 246, 242, 0.04)");
      }
      ctx.strokeStyle = knifeEdge;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cutX(0), 0);
      ctx.lineTo(cutX(H), H);
      ctx.stroke();

      // Right mineral Sage refraction edge
      const sageEdge = ctx.createLinearGradient(cutX(0) + trenchW, 0, cutX(H) + trenchW, H);
      sageEdge.addColorStop(0, "rgba(95, 163, 135, 0)");
      sageEdge.addColorStop(0.48, mode === "limestone" ? "rgba(59, 110, 92, 0.34)" : "rgba(95, 163, 135, 0.38)");
      sageEdge.addColorStop(1, "rgba(95, 163, 135, 0)");
      ctx.strokeStyle = sageEdge;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cutX(0) + trenchW, 0);
      ctx.lineTo(cutX(H) + trenchW, H);
      ctx.stroke();

      // 4. Sculpted excised shards ONLY on wide 1400x560 Marquee where there is generous gallery space
      if (${Boolean(config.showShards)}) {
        const shards = [
          { yTop: H * 0.43, h: H * 0.105, w: W * 0.082, gap: trenchW * 1.5, alpha: 0.042 },
          { yTop: H * 0.59, h: H * 0.105, w: W * 0.112, gap: trenchW * 1.5, alpha: 0.032 },
        ];
        for (const s of shards) {
          const xTL = cutX(s.yTop) + s.gap;
          const xBL = cutX(s.yTop + s.h) + s.gap;
          const xRight = xTL + s.w;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(xTL, s.yTop);
          ctx.lineTo(xRight, s.yTop);
          ctx.lineTo(xRight, s.yTop + s.h);
          ctx.lineTo(xBL, s.yTop + s.h);
          ctx.closePath();
          ctx.fillStyle = mode === "limestone"
            ? "rgba(24, 24, 27, " + s.alpha + ")"
            : "rgba(236, 235, 228, " + s.alpha + ")";
          ctx.fill();
          ctx.strokeStyle = mode === "limestone"
            ? "rgba(24, 24, 27, 0.065)"
            : "rgba(247, 246, 242, 0.065)";
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        }

        const hy = Math.round(H * 0.50) + 0.5;
        const hxStart = cutX(hy) + trenchW * 2.1;
        const hGrad = ctx.createLinearGradient(hxStart, hy, W * 0.93, hy);
        hGrad.addColorStop(0, mode === "limestone" ? "rgba(24,24,27,0.11)" : "rgba(247,246,242,0.11)");
        hGrad.addColorStop(1, "rgba(247,246,242,0)");
        ctx.strokeStyle = hGrad;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(hxStart, hy);
        ctx.lineTo(W * 0.93, hy);
        ctx.stroke();
      }
    }

    // 5. Tactile micro mineral grain
    const img = ctx.getImageData(0, 0, W, H);
    const d = img.data;
    let rng = 1337;
    const amp = mode === "limestone" ? 3.8 : 3.2;
    for (let i = 0; i < d.length; i += 4) {
      rng = (rng * 1664525 + 1013904223) >>> 0;
      const n = ((rng >>> 16) / 65535 - 0.5) * amp;
      d[i] = Math.max(0, Math.min(255, d[i] + n));
      d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
      d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
    }
    ctx.putImageData(img, 0, 0);
  })();
  `;
}

function buildTile440x280(edition) {
  const isLight = edition === "C";
  const isCrest = edition === "B";
  const mode = edition === "C" ? "limestone" : edition === "B" ? "crest" : "monolith";

  const iconShadow = isLight
    ? "drop-shadow(0 3px 6px rgba(24,24,27,0.14)) drop-shadow(0 18px 30px rgba(24,24,27,0.20))"
    : "drop-shadow(0 4px 8px rgba(0,0,0,0.55)) drop-shadow(0 20px 38px rgba(0,0,0,0.78))";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  ${FONT_CSS}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 440px;
    height: 280px;
    overflow: hidden;
    font-family: "InterCover", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .frame {
    position: relative;
    width: 440px;
    height: 280px;
  }
  #bg-canvas {
    position: absolute;
    inset: 0;
    width: 440px;
    height: 280px;
  }
  .lockup-horizontal {
    position: relative;
    z-index: 2;
    width: 100%;
    height: 100%;
    padding: 0 38px;
    display: flex;
    align-items: center;
    gap: 19px;
  }
  .lockup-crest {
    position: relative;
    z-index: 2;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 15px;
    padding-bottom: 2px;
  }
  .icon-wrap {
    display: inline-flex;
    flex-shrink: 0;
    filter: ${iconShadow};
  }
  .wordmark {
    font-family: "InterCover", sans-serif;
    font-size: ${isCrest ? "32px" : "39px"};
    font-weight: 600;
    letter-spacing: -0.035em;
    line-height: 1;
    color: ${isLight ? "#141416" : "#F7F6F2"};
  }
</style>
</head>
<body>
  <div class="frame">
    <canvas id="bg-canvas" width="1320" height="840"></canvas>
    ${
      isCrest
        ? `<div class="lockup-crest">
             <div class="icon-wrap">${sculptedMonolithIcon({ size: 90, uid: "tile-b", variant: "glass" })}</div>
             <div class="wordmark">Exscind</div>
           </div>`
        : `<div class="lockup-horizontal">
             <div class="icon-wrap">${sculptedMonolithIcon({
               size: 88,
               uid: isLight ? "tile-c" : "tile-a",
               variant: isLight ? "limestone-invert" : "obsidian",
             })}</div>
             <div class="wordmark">Exscind</div>
           </div>`
    }
  </div>
  <script>
    ${proceduralBackdropScript({
      mode,
      hasCut: !isCrest,
      cutTopRatio: 0.96,
      trenchRatio: 0.040,
      strataRows: 20,
      strataStartRatio: 0.44,
      showShards: false,
      crestCenterXRatio: 0.5,
      crestCenterYRatio: 0.42,
    })}
  </script>
</body>
</html>`;
}

function buildMarquee1400x560(edition) {
  const isLight = edition === "C";
  const mode = edition === "C" ? "limestone" : edition === "B" ? "crest" : "monolith";

  const iconShadow = isLight
    ? "drop-shadow(0 6px 12px rgba(24,24,27,0.14)) drop-shadow(0 28px 52px rgba(24,24,27,0.20))"
    : "drop-shadow(0 6px 14px rgba(0,0,0,0.58)) drop-shadow(0 30px 60px rgba(0,0,0,0.78))";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  ${FONT_CSS}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1400px;
    height: 560px;
    overflow: hidden;
    font-family: "InterCover", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .frame {
    position: relative;
    width: 1400px;
    height: 560px;
  }
  #bg-canvas {
    position: absolute;
    inset: 0;
    width: 1400px;
    height: 560px;
  }
  .content {
    position: relative;
    z-index: 2;
    width: 100%;
    height: 100%;
    padding: 0 112px;
    display: flex;
    align-items: center;
  }
  .brand-cluster {
    display: flex;
    align-items: center;
    gap: 32px;
  }
  .icon-wrap {
    display: inline-flex;
    flex-shrink: 0;
    filter: ${iconShadow};
  }
  .text-col {
    display: flex;
    flex-direction: column;
  }
  .wordmark {
    font-family: "InterCover", sans-serif;
    font-size: 74px;
    font-weight: 650;
    letter-spacing: -0.038em;
    line-height: 1;
    color: ${isLight ? "#141416" : "#F7F6F2"};
  }
  .tagline {
    margin-top: 18px;
    font-size: 31px;
    line-height: 1.22;
    color: ${isLight ? "rgba(24, 24, 27, 0.78)" : "rgba(247, 246, 242, 0.78)"};
    display: flex;
    align-items: baseline;
    gap: 9px;
  }
  .tagline-sans {
    font-family: "InterCover", sans-serif;
    font-size: 25px;
    font-weight: 450;
    letter-spacing: -0.02em;
  }
  .tagline-serif {
    font-family: "InstrumentSerifCover", Georgia, serif;
    font-style: italic;
    font-size: 34px;
    font-weight: 400;
    letter-spacing: -0.005em;
    color: ${isLight ? "#141416" : "#F7F6F2"};
  }
  .rule {
    margin-top: 24px;
    display: flex;
    align-items: center;
  }
  .rule-main {
    width: 108px;
    height: 1px;
    background: ${isLight ? "rgba(24, 24, 27, 0.22)" : "rgba(247, 246, 242, 0.22)"};
  }
  .rule-sage {
    width: 18px;
    height: 1.5px;
    background: ${isLight ? "#3B6E5C" : "#5FA387"};
  }
</style>
</head>
<body>
  <div class="frame">
    <canvas id="bg-canvas" width="4200" height="1680"></canvas>
    <div class="content">
      <div class="brand-cluster">
        <div class="icon-wrap">${sculptedMonolithIcon({
          size: 138,
          uid: "mq-" + edition.toLowerCase(),
          variant: isLight ? "limestone-invert" : edition === "B" ? "glass" : "obsidian",
        })}</div>
        <div class="text-col">
          <div class="wordmark">Exscind</div>
          <div class="tagline">
            <span class="tagline-sans">Keep the sites.</span>
            <span class="tagline-serif">Cut the algorithm.</span>
          </div>
          <div class="rule">
            <span class="rule-main"></span>
            <span class="rule-sage"></span>
          </div>
        </div>
      </div>
    </div>
  </div>
  <script>
    ${proceduralBackdropScript({
      mode,
      hasCut: true,
      cutTopRatio: 0.72,
      trenchRatio: 0.036,
      strataRows: 26,
      strataStartRatio: 0.39,
      showShards: true,
      crestCenterXRatio: 0.13,
      crestCenterYRatio: 0.5,
    })}
  </script>
</body>
</html>`;
}

async function renderSupersampled(browser, html, width, height, outPath) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 3,
  });
  const page = await ctx.newPage();
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const hiResBuf = await page.screenshot({ type: "png" });
  await ctx.close();

  const downCtx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });
  const downPage = await downCtx.newPage();
  const dataUri = `data:image/png;base64,${hiResBuf.toString("base64")}`;
  await downPage.setContent(
    `<!doctype html><html><body style="margin:0;padding:0;overflow:hidden;background:#000;">
      <canvas id="out" width="${width}" height="${height}"></canvas>
      <script>
        window.__ready = new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            const c = document.getElementById("out");
            const g = c.getContext("2d");
            g.imageSmoothingEnabled = true;
            g.imageSmoothingQuality = "high";
            g.drawImage(img, 0, 0, ${width}, ${height});
            resolve(true);
          };
          img.src = ${JSON.stringify(dataUri)};
        });
      </script>
    </body></html>`,
    { waitUntil: "load" },
  );
  await downPage.evaluate(() => window.__ready);
  await downPage.screenshot({ path: outPath, type: "png" });
  await downCtx.close();
}

export async function generateBrandCovers({
  storeScreenshotsDir = path.join(root, "store-kit", "screenshots"),
  previewOutDir = null,
  activeEdition = "A",
} = {}) {
  fs.mkdirSync(storeScreenshotsDir, { recursive: true });
  if (previewOutDir) fs.mkdirSync(previewOutDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  try {
    const editions = previewOutDir ? ["A", "B", "C"] : [activeEdition];
    const tileUris = {};

    for (const ed of editions) {
      const tileHtml = buildTile440x280(ed);
      const marqueeHtml = buildMarquee1400x560(ed);

      if (previewOutDir) {
        const tileOut = path.join(previewOutDir, `cover-edition-${ed.toLowerCase()}-440x280.png`);
        const mqOut = path.join(previewOutDir, `cover-edition-${ed.toLowerCase()}-1400x560.png`);
        await renderSupersampled(browser, tileHtml, 440, 280, tileOut);
        await renderSupersampled(browser, marqueeHtml, 1400, 560, mqOut);
        tileUris[ed] = `data:image/png;base64,${fs.readFileSync(tileOut).toString("base64")}`;

        if (ed === activeEdition) {
          fs.copyFileSync(tileOut, path.join(storeScreenshotsDir, "promo-tile-440x280.png"));
          fs.copyFileSync(mqOut, path.join(storeScreenshotsDir, "marquee-promo-1400x560.png"));
        }
      } else if (ed === activeEdition) {
        await renderSupersampled(
          browser,
          tileHtml,
          440,
          280,
          path.join(storeScreenshotsDir, "promo-tile-440x280.png"),
        );
        await renderSupersampled(
          browser,
          marqueeHtml,
          1400,
          560,
          path.join(storeScreenshotsDir, "marquee-promo-1400x560.png"),
        );
      }
    }

    if (previewOutDir && Object.keys(tileUris).length === 3) {
      const simPage = await browser.newPage({ viewport: { width: 920, height: 340 }, deviceScaleFactor: 2 });
      const labels = {
        A: "Edition A (Flagship) · Excised Monolith",
        B: "Edition B · Centered Studio Crest",
        C: "Edition C · Limestone Gallery Relief",
      };
      await simPage.setContent(`<!doctype html><html><head><style>
        ${FONT_CSS}
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          background: #F8F9FA;
          font-family: "InterCover", sans-serif;
          padding: 28px 32px;
          color: #202124;
        }
        .title { font-size: 13px; font-weight: 600; color: #5F6368; margin-bottom: 16px; }
        .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }
        .cws-card {
          background: #FFFFFF;
          border-radius: 14px;
          border: 1px solid #E8EAED;
          padding: 12px;
          box-shadow: 0 1px 3px rgba(60,64,67,0.08);
        }
        .cws-card img {
          width: 100%;
          aspect-ratio: 440 / 280;
          border-radius: 10px;
          display: block;
          border: 1px solid rgba(0,0,0,0.06);
        }
        .cws-name { margin-top: 10px; font-size: 14px; font-weight: 600; color: #202124; }
        .cws-meta { margin-top: 4px; font-size: 11.5px; color: #5F6368; }
      </style></head><body>
        <div class="title">Chrome Web Store Actual Card Scale Preview (260px card width on light store canvas)</div>
        <div class="grid">
          ${["A", "B", "C"]
            .map(
              (k) => `<div class="cws-card">
                <img src="${tileUris[k]}" />
                <div class="cws-name">Exscind — Hide YouTube Feeds</div>
                <div class="cws-meta">${labels[k]}</div>
              </div>`,
            )
            .join("")}
        </div>
      </body></html>`);
      await simPage.evaluate(() => document.fonts.ready);
      await simPage.screenshot({ path: path.join(previewOutDir, "cws-card-scale-preview.png") });
      await simPage.close();
    }
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const previewArg = process.argv.find((a) => a.startsWith("--preview-dir="));
  const editionArg = process.argv.find((a) => a.startsWith("--edition="));
  await generateBrandCovers({
    previewOutDir: previewArg ? path.resolve(previewArg.slice("--preview-dir=".length)) : null,
    activeEdition: editionArg ? editionArg.slice("--edition=".length).toUpperCase() : "A",
  });
  console.log("Brand covers generated successfully.");
}
