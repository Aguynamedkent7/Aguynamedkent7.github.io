// Shared Three.js helpers: renderer, sizing, render loop.
import * as THREE from 'three';

export { THREE };
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
export const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => RM ? b : mix(a, b, 1 - Math.exp(-k * dt));
// One renderer per page: pixel ratio capped, and it stops drawing while off screen or in a hidden tab.
export function stage(cv, { fov = 30, tone = THREE.NoToneMapping, adapt = true, resize = () => {} } = {}) {
  let r; try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { document.documentElement.classList.add('no3d'); throw e; }
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = tone;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, 1, .1, 400);
  const S = { r, scene, cam, w: 1, h: 1, seen: true, q: 1 };
  // Distance at which a box of half-width hw and half-height hh fits the view.
  S.dist = (hw, hh) => { const t = Math.tan(cam.fov * Math.PI / 360); return Math.max(hh / t, hw / (t * cam.aspect)); };
  // Slide the picture by a fraction of the view, so copy can sit beside or below the object.
  S.slide = (x, y) => cam.setViewOffset(S.w, S.h, -x * S.w, -y * S.h, S.w, S.h);
  const size = () => {
    S.w = cv.clientWidth || 1; S.h = cv.clientHeight || 1;
    r.setPixelRatio(Math.min(devicePixelRatio, S.w < 800 ? 1.5 : 1.75) * S.q); r.setSize(S.w, S.h, false);
    cam.aspect = S.w / S.h; cam.updateProjectionMatrix(); resize(S); S.dirty = true;
  };
  S.run = fn => {
    document.documentElement.classList.add('live'); document.documentElement.classList.remove('no3d');
    size(); new ResizeObserver(size).observe(cv);
    new IntersectionObserver(e => { S.seen = e[0].isIntersecting; }).observe(cv);
    let last = performance.now(), slow = 0, n = 0;
    const tick = now => {
      requestAnimationFrame(tick);
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!S.seen || document.hidden) return;
      // Drop resolution a step whenever 45 frames in a row average under 40 fps
      if (adapt) { slow += dt; if (++n === 45) { if (slow / n > .025 && S.q > .5) { S.q *= .82; size(); } slow = n = 0; } }
      fn(dt, now / 1000); r.render(scene, cam);
    };
    requestAnimationFrame(tick);
  };
  return S;
}
export const sun = (S, x, y, z, i, d = 8, col = 0xffffff) => {
  const l = new THREE.DirectionalLight(col, i); l.position.set(x, y, z); l.castShadow = true;
  l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -d, right: d, top: d, bottom: -d, near: .5, far: 60 });
  l.shadow.bias = -.0006; l.shadow.normalBias = .03; l.shadow.radius = 5; S.scene.add(l, l.target); return l;
};
export const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .45, ...o });
export const mesh = (g, m, x = 0, y = 0, z = 0, p) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p?.add(o); return o; };
export function paint(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
