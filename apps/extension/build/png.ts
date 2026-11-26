import { deflateSync } from "node:zlib";

function crc32(buffer: Buffer): number {
  let crc = ~0;
  for (const value of buffer) {
    crc ^= value;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return ~crc >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

/** Excised-E monogram on a dark obsidian rounded-square field. */
export function bladePng(size: number): Buffer {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < size; x += 1) {
      const u = (x + 0.5) / size;
      const v = (y + 0.5) / size;
      const offset = row + 1 + x * 4;

      // Rounded square mask (radius = 0.22)
      const dx = Math.max(0, Math.abs(u - 0.5) - 0.28);
      const dy = Math.max(0, Math.abs(v - 0.5) - 0.28);
      if (dx * dx + dy * dy > 0.22 * 0.22) {
        continue;
      }

      // Base obsidian field #09090B
      let r = 0x09;
      let g = 0x09;
      let b = 0x0b;

      // Map pixel into 24x24 emblem coordinate space
      const px = u * 24;
      const py = v * 24;
      const inBoundsX = px >= 3.5 && px <= 20.5;
      const inBoundsY = py >= 4 && py <= 20;

      if (inBoundsX && inBoundsY) {
        const inSpine = px <= 6.8;
        const inBar =
          (py >= 4 && py <= 7.4) ||
          (py >= 10.3 && py <= 13.7) ||
          (py >= 16.6 && py <= 20);

        if (inSpine) {
          r = 0xf4;
          g = 0xf4;
          b = 0xf5;
        } else if (inBar) {
          const cutLeft = 19.6 - 0.45 * (py - 4);
          const cutRight = 22.0 - 0.45 * (py - 4);
          if (px <= cutLeft) {
            r = 0xf4;
            g = 0xf4;
            b = 0xf5;
          } else if (px >= cutRight) {
            r = 0x52;
            g = 0x52;
            b = 0x5b;
          }
        }
      }

      raw[offset] = r;
      raw[offset + 1] = g;
      raw[offset + 2] = b;
      raw[offset + 3] = 0xff;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
