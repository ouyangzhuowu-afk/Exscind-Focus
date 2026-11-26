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

/** Monochrome split-monolith incision emblem on dark obsidian field. */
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

      // Scale emblem into [0.18, 0.82] box
      const gx = (u - 0.18) / 0.64;
      const gy = (v - 0.18) / 0.64;

      if (gx >= 0 && gx <= 1 && gy >= 0 && gy <= 1) {
        // Upper-left retained core: (gx < 0.27 || gy < 0.27) && (gx + gy < 0.94)
        const inCore = (gx < 0.27 || gy < 0.27) && gx + gy < 0.94;
        // Lower-right excised shard: (gx > 0.73 || gy > 0.73) && (gx + gy > 1.06)
        const inShard = (gx > 0.73 || gy > 0.73) && gx + gy > 1.06;

        if (inCore) {
          r = 0xf4;
          g = 0xf4;
          b = 0xf5;
        } else if (inShard) {
          r = 0x6b;
          g = 0x6b;
          b = 0x73;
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
