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

/** Refined Pure Ink Excised-E monogram (Proposal A) on a warm deep-ink rounded-square field. */
export function bladePng(size: number): Buffer {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < size; x += 1) {
      const u = (x + 0.5) / size;
      const v = (y + 0.5) / size;
      const offset = row + 1 + x * 4;

      // Rounded square mask (radius = 0.24)
      const dx = Math.max(0, Math.abs(u - 0.5) - 0.26);
      const dy = Math.max(0, Math.abs(v - 0.5) - 0.26);
      if (dx * dx + dy * dy > 0.24 * 0.24) {
        continue;
      }

      // Base warm deep-ink field #1C1C1C
      let r = 0x1c;
      let g = 0x1c;
      let b = 0x1c;

      // Map pixel into 24x24 emblem coordinate space
      const px = u * 24;
      const py = v * 24;
      const inBoundsX = px >= 3.5 && px <= 20.6;
      const inBoundsY = py >= 3.8 && py <= 20.2;

      if (inBoundsX && inBoundsY) {
        const inSpine = px <= 7.1;
        const inBar =
          (py >= 3.8 && py <= 7.2) ||
          (py >= 10.3 && py <= 13.7) ||
          (py >= 16.8 && py <= 20.2);

        if (inSpine) {
          r = 0xfd;
          g = 0xfd;
          b = 0xfc;
        } else if (inBar) {
          // Wider precision diagonal cut matching Proposal A SVG
          const cutLeft = 19.4 - 0.52 * (py - 3.8);
          const cutRight = 22.1 - 0.52 * (py - 3.8);
          if (px <= cutLeft) {
            r = 0xfd;
            g = 0xfd;
            b = 0xfc;
          } else if (px >= cutRight && py >= 10.3) {
            // 50% crisp detached shards (#8E8E8D over #1C1C1C), middle & bottom bars only
            r = 0x8e;
            g = 0x8e;
            b = 0x8d;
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
