// The helmet is one sculpted mesh set, unpacked from /helmet.bin (made by tools/helmet).
import { THREE } from './stage';

export async function loadHelmet(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`helmet model: ${res.status}`);
  const buf = await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = 4 + n, out = {};
  const u8 = new Uint8Array(buf), un = (n, len, by) => { const a = new Int32Array(len); let p = 0; for (let i = 0; i < len; i++) { let v = u8[n + i] | u8[n + len + i] * (by > 1) << 8; if (by > 2) v |= u8[n + 2 * len + i] << 16; p += (v >>> 1) ^ -(v & 1); a[i] = p; } return a; };
  for (const h of head) {
    let q = o + h.o; const ch = []; for (let a = 0; a < 8; a++) { const by = a < 6 ? 2 : 1; ch.push(un(q, h.v, by)); q += h.v * by; }
    const P = new Float32Array(h.v * 3), N = new Float32Array(h.v * 3), B = new Uint8Array(h.v * 4);
    for (let i = 0; i < h.v; i++) { for (let a = 0; a < 3; a++) { P[i * 3 + a] = ch[a][i] / 4000; N[i * 3 + a] = ch[3 + a][i] / 1000; } B[i * 4] = ch[6][i] * 4; B[i * 4 + 1] = ch[7][i] * 17; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('bake', new THREE.BufferAttribute(B, 4, true));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(un(q, h.t, 3)), 1)); out[h.k] = g;
  }
  return out;
}
// Photo-studio lighting: a dark room with long softboxes, so paint picks up sweeping highlights.
export function studio(r) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x0b0f0d);
  const box = (w, h, x, y, z, i, c = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(c).multiplyScalar(i) } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform vec3 c;void main(){vec2 e=smoothstep(0.,.32,u)*smoothstep(0.,.32,1.-u);gl_FragColor=vec4(c*e.x*e.y+vec3(.012),1.);}' })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box(9, 5, -1, 9, 2, 5.5); box(3.2, 11, -9, 2.5, 4, 5); box(2, 10, 9, 2, 3, 3.4, 0xfff4e0); box(8, 3, 3, 3, -9, 4, 0xeaf6ff); box(14, 3, 0, 1.4, 11, .55); box(16, 16, 0, -8, 0, .22, 0x2b8a66);
  const p = new THREE.PMREMGenerator(r), t = p.fromScene(s, .012).texture; p.dispose(); return t;
}
