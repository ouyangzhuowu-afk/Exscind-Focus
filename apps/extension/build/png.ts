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

/** Flat sage blade on a transparent field. No gradients. */
export function bladePng(size: number): Buffer {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const sage = [0x3b, 0x6e, 0x5c, 0xff];
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < size; x += 1) {
      const nx = x / size;
      const ny = y / size;
      const onSpine = Math.abs(ny - (1.15 - nx * 0.95)) < 0.06 && nx > 0.22 && nx < 0.78;
      const onEdge = Math.abs(ny - (0.35 + nx * 0.55)) < 0.045 && nx > 0.28 && nx < 0.72;
      const offset = row + 1 + x * 4;
      if (onSpine || onEdge) {
        raw[offset] = sage[0] ?? 0;
        raw[offset + 1] = sage[1] ?? 0;
        raw[offset + 2] = sage[2] ?? 0;
        raw[offset + 3] = sage[3] ?? 255;
      }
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
