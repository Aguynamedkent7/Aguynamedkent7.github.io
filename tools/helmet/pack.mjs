// Simplify, quantise, delta-code into byte planes, gzip. Decoder: loadHelmet() in src/helmet.js
import fs from 'fs'; import zlib from 'zlib'; import { MeshoptSimplifier as M, MeshoptEncoder as E } from 'meshoptimizer';
await M.ready; await E.ready;
const T = { paint: +process.argv[2] || 120000, visor: 12000, trim: 9000, liner: 6000 }, head = [], bufs = []; let off = 0;
const rd = (k, e, C) => { const b = fs.readFileSync(`sc_${k}.${e}`); return new C(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const zig = v => (v << 1) ^ (v >> 31), planes = (a, n) => { const L = a.length, o = Buffer.alloc(L * n); for (let i = 0; i < L; i++) for (let b = 0; b < n; b++) o[b * L + i] = (a[i] >>> (8 * b)) & 255; return o; };
for (const k in T) {
  const v = rd(k, 'v', Float32Array), n = rd(k, 'n', Float32Array), c = rd(k, 'c', Float32Array), f = rd(k, 'f', Uint32Array), N = v.length / 3;
  const at = new Float32Array(N * 5); for (let i = 0; i < N; i++) { at.set(n.subarray(i * 3, i * 3 + 3), i * 5); at[i * 5 + 3] = c[i * 2]; at[i * 5 + 4] = c[i * 2 + 1]; }
  const [idx, err] = M.simplifyWithAttributes(f, v, 3, at, 5, [.6, .6, .6, .12, .5], null, Math.min(f.length, T[k] * 3), .02);
  const [remap, cnt] = E.reorderMesh(idx, true, true);
  const ch = Array.from({ length: 8 }, () => new Int32Array(cnt));
  for (let i = 0; i < N; i++) { const j = remap[i]; if (j === 0xffffffff) continue; for (let a = 0; a < 3; a++) { ch[a][j] = Math.round(v[i * 3 + a] * 400); ch[3 + a][j] = Math.round(n[i * 3 + a] * 1000); } ch[6][j] = Math.round(c[i * 2] * 63); ch[7][j] = Math.round(c[i * 2 + 1] * 15); }
  const h = { k, v: cnt, t: idx.length, o: off };
  for (let a = 0; a < 8; a++) { let p = 0; const d = ch[a].map(x => { const q = zig(x - p); p = x; return q; }); const b = planes(d, a < 6 ? 2 : 1); bufs.push(b); off += b.length; }
  let p = 0; const d = new Int32Array(idx.length); for (let i = 0; i < idx.length; i++) { d[i] = zig(idx[i] - p); p = idx[i]; } const b = planes(d, 3); bufs.push(b); off += b.length;
  head.push(h); console.log(k, N, '->', cnt, 'verts', idx.length / 3, 'tris', err.toFixed(5));
}
const j = Buffer.from(JSON.stringify(head)), L = Buffer.alloc(4); L.writeUInt32LE(j.length);
const z = zlib.gzipSync(Buffer.concat([L, j, ...bufs]), { level: 9 }); fs.writeFileSync('helmet.bin.gz', z); console.log((z.length / 1024 | 0) + ' KB gz');
