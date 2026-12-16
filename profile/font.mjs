// Recorta uma fonte TrueType para só as letras usadas e devolve WOFF em base64.
import { readFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const KEEP = ['OS/2', 'cmap', 'glyf', 'head', 'hhea', 'hmtx', 'loca', 'maxp', 'name', 'post'];
const pad4 = (n) => (n + 3) & ~3;

function checksum(buf) {
  let sum = 0;
  for (let i = 0; i < buf.length; i += 4) {
    let v = 0;
    for (let j = 0; j < 4; j++) v = v * 256 + (buf[i + j] ?? 0);
    sum = (sum + v) >>> 0;
  }
  return sum;
}

function readCmap(t) {
  for (let i = 0, n = t.readUInt16BE(2); i < n; i++) {
    const o = t.readUInt32BE(8 + i * 8);
    if (t.readUInt16BE(o) !== 4) continue;
    const sc = t.readUInt16BE(o + 6), end = o + 14, start = end + sc + 2, delta = start + sc, range = delta + sc;
    return (code) => {
      for (let s = 0; s < sc; s += 2) {
        if (code > t.readUInt16BE(end + s)) continue;
        const a = t.readUInt16BE(start + s);
        if (code < a) return 0;
        const r = t.readUInt16BE(range + s), d = t.readUInt16BE(delta + s);
        if (!r) return (code + d) & 0xffff;
        const g = t.readUInt16BE(range + s + r + (code - a) * 2);
        return g ? (g + d) & 0xffff : 0;
      }
      return 0;
    };
  }
  throw new Error('cmap formato 4 não encontrado');
}

export function loadFont(url) {
  const f = readFileSync(url), tables = {};
  for (let i = 0, n = f.readUInt16BE(4); i < n; i++) {
    const o = 12 + i * 16, off = f.readUInt32BE(o + 8);
    tables[f.toString('latin1', o, o + 4)] = f.subarray(off, off + f.readUInt32BE(o + 12));
  }
  const gid = readCmap(tables.cmap), count = tables.maxp.readUInt16BE(4), long = tables.head.readInt16BE(50) === 1;
  const at = (i) => (long ? tables.loca.readUInt32BE(i * 4) : tables.loca.readUInt16BE(i * 2) * 2);

  return function subset(text) {
    const used = new Set([0]);
    for (const ch of text) {
      const g = gid(ch.codePointAt(0));
      if (!g) throw new Error(`A fonte não tem o caractere "${ch}"`);
      used.add(g);
    }
    const loca = Buffer.alloc((count + 1) * 4), parts = [];
    let pos = 0;
    for (let i = 0; i < count; i++) {
      loca.writeUInt32BE(pos, i * 4);
      if (!used.has(i)) continue;
      const g = tables.glyf.subarray(at(i), at(i + 1)), p = Buffer.alloc(pad4(g.length));
      g.copy(p); parts.push(p); pos += p.length;
    }
    loca.writeUInt32BE(pos, count * 4);
    const head = Buffer.from(tables.head);
    head.writeInt16BE(1, 50); head.writeUInt32BE(0, 8);
    const out = { ...tables, head, loca, glyf: Buffer.concat(parts) };
    const tags = KEEP.filter((t) => out[t]).sort((a, b) => (a < b ? -1 : 1));

    const header = Buffer.alloc(44 + tags.length * 20), body = [];
    let offset = header.length, sfnt = 12 + tags.length * 16;
    tags.forEach((tag, i) => {
      const raw = out[tag], z = deflateSync(raw, { level: 9 }), use = z.length < raw.length ? z : raw;
      const p = Buffer.alloc(pad4(use.length)); use.copy(p); body.push(p);
      const o = 44 + i * 20;
      header.write(tag, o, 'latin1');
      [offset, use.length, raw.length, checksum(raw)].forEach((v, k) => header.writeUInt32BE(v, o + 4 + k * 4));
      offset += p.length; sfnt += pad4(raw.length);
    });
    header.write('wOFF', 0, 'latin1');
    header.writeUInt32BE(0x00010000, 4); header.writeUInt32BE(offset, 8);
    header.writeUInt16BE(tags.length, 12); header.writeUInt32BE(sfnt, 16); header.writeUInt16BE(1, 20);
    return Buffer.concat([header, ...body]).toString('base64');
  };
}
