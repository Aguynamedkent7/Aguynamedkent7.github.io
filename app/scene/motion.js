// Page motion: smooth wheel, letter rolls, word reveals, stretching headlines, the sideways
// project drive and the Experience section. Runs once, after hydration.
import Lenis from 'lenis';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };

export function startMotion() {
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const damp = (a, b, k, dt) => RM ? b : mix(a, b, 1 - Math.exp(-k * dt));
  const root = document.documentElement, fine = matchMedia('(pointer:fine)').matches; let lenis = null, vel = 0, ly = scrollY;
  const go = el => lenis ? lenis.scrollTo(el, { duration: 1.5 }) : el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  $$('a[href^="#"]').forEach(a => a.onclick = e => { e.preventDefault(); const t = $(a.hash); if (t) go(t); });
  if (!RM) {
    root.classList.add('fx'); if (fine) lenis = new Lenis({ lerp: .1, wheelMultiplier: 1 });
    $$('[data-roll]').forEach(a => { const t = a.textContent; a.setAttribute('aria-label', t); a.innerHTML = `<span class="roll" aria-hidden="true">${[...t].map((c, i) => `<i style="--i:${i}">${c === ' ' ? '&nbsp;' : c.replace('&', '&amp;')}</i>`).join('')}</span>`; });
    $$('[data-rise]').forEach(e => { let n = 0; const w = document.createTreeWalker(e, 4), t = []; while (w.nextNode()) t.push(w.currentNode); t.forEach(k => { if (!k.data.trim() || k.parentElement.closest('[data-roll]')) return; const f = document.createDocumentFragment(); k.data.split(/(\s+)/).forEach(p => { if (!p.trim()) return f.append(p); const o = document.createElement('span'), i = document.createElement('span'); o.className = 'w'; i.textContent = p; i.style.setProperty('--i', Math.min(n++, 40)); o.append(i); f.append(o); }); k.replaceWith(f); }); });
    const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' }); $$('[data-rise],[data-in]').forEach(e => seen.observe(e));
  }
  // Masthead letters stretch toward the pointer, and open up on load
  const mast = $('.mast'); mast.innerHTML = [...mast.textContent].map((c, i) => `<span><b style="--i:${i}">${c}</b></span>`).join(''); const ls = $$('.mast b').map(e => ({ e, w: 75 })); let mx = -1; addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mx = e.clientX / innerWidth; });
  const heads = $$('[data-stretch]').map(e => ({ e, w: 75 })), lane = $('.lane'), track = $('.track'), roads = $$('.road path'), pans = $$('[data-pan]'), still = $('.still i'), nav = $('nav'), drive = $('.drive');
  roads.forEach(p => { p.style.strokeDasharray = 1; p.style.strokeDashoffset = RM ? 0 : 1; }); let W = 0; const size = () => { W = track.scrollWidth - innerWidth; lane.style.height = `calc(100svh + ${Math.max(0, W)}px)`; }; size(); addEventListener('resize', size); document.fonts.ready.then(size); $$('.track img').forEach(i => i.decode?.().then(size, () => {}));
  const set = (o, to, k, dt) => { const n = damp(o.w, to, k, dt); if (Math.abs(n - o.w) > .04) { o.w = n; o.e.style.fontStretch = n.toFixed(1) + '%'; } };
  let last = performance.now(), cx = 0; const t0 = last;
  const tick = now => {
    requestAnimationFrame(tick); const dt = Math.min(.05, (now - last) / 1000); last = now; lenis?.raf(now);
    vel = damp(vel, (scrollY - ly) / Math.max(dt, .008) / 1000, 7, dt); ly = scrollY; const vh = innerHeight;
    if (scrollY < vh) ls.forEach((o, i) => set(o, RM ? 112 : now - t0 < 500 + i * 70 ? 75 : mx < 0 ? 112 + Math.sin(now / 900 + i * .9) * 9 : 100 + 25 * Math.exp(-(((i + .5) / 6 - mx) ** 2) / .03), 5, dt));
    heads.forEach(o => { const b = o.e.getBoundingClientRect(); if (b.bottom < -80 || b.top > vh + 80) return; set(o, RM ? 125 : mix(75, 125, ease((vh - b.top) / (vh * .7))), 9, dt); });
    const lb = lane.getBoundingClientRect(); if (lb.top < vh && lb.bottom > 0) {
      const k = clamp(-lb.top / Math.max(1, lb.height - vh)); cx = damp(cx, k, 12, dt); track.style.transform = `translate3d(${-cx * W}px,0,0)`; roads.forEach((p, i) => p.style.strokeDashoffset = RM ? 0 : 1 - clamp((innerWidth * .82 + cx * W * 1.02) / track.scrollWidth + .02 - i * .012));
      pans.forEach(e => { const b = e.getBoundingClientRect(), c = (b.left + b.width / 2) / innerWidth - .5, o = RM ? 1 : ease((1.02 - b.left / innerWidth) / .55), s = clamp(vel * 1.6, -9, 9); e.firstElementChild.style.transform = `translate3d(${c * -4}%,0,0) scale(1.08)`; e.style.clipPath = `polygon(${(1 - o) * 78}% 0,100% 0,${100 - (1 - o) * 30}% 100%,${(1 - o) * 46}% 100%)`; e.style.transform = `skewX(${-s}deg)`; }); }
    if (still) { const b = still.parentElement.getBoundingClientRect(); if (b.top < vh && b.bottom > 0) { const k = clamp((vh - b.top) / (vh + b.height)); still.style.transform = `translate3d(${mix(5, -5, k)}%,${mix(-7, 7, k)}%,0) scale(${mix(1.32, 1.12, k)})`; } }
    nav.classList.toggle('off', drive.getBoundingClientRect().bottom < 40);
  };
  requestAnimationFrame(tick);

  // ---- Experience: five roles share one screen, scroll shifts the space between them like gears ----
  const exp = $('.exp'), jobs = $$('.job'), wv = $('#weave'), N = jobs.length, STEP = .8; let act = 0, q = 0;
  if (RM) { exp.classList.add('flat'); jobs.forEach(j => { j.style.setProperty('--o', 1); $('button', j).setAttribute('aria-expanded', 'true'); }); } else exp.style.height = `${100 + (N - 1) * STEP * 100 + 45}svh`;
  const list = $('ol', exp), fitH = () => jobs.forEach(j => j.style.setProperty('--h', $('.more>div', j).offsetHeight + 'px')); fitH(); addEventListener('resize', fitH); document.fonts.ready.then(fitH); setTimeout(fitH, 1500);
  const at = i => exp.getBoundingClientRect().top + scrollY + i * STEP * innerHeight + 2;
  jobs.forEach((j, i) => $('button', j).onclick = () => { if (RM) return; if (lenis) lenis.scrollTo(at(i), { duration: 1.1 }); else scrollTo({ top: at(i), behavior: 'smooth' }); });
  const count = j => $$('.figs b', j).forEach(b => { const m = (b.dataset.v ||= b.textContent).match(/^(~?)(\d{2,})$/); if (!m) return; const t0 = performance.now(), f = now => { const k = Math.min(1, (now - t0) / 1100); b.textContent = m[1] + Math.round(m[2] * (1 - (1 - k) ** 4)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  // Carbon weave with the last of the paint still on it. The pointer sands and throws the light.
  const gl = wv.getContext('webgl', { antialias: false, alpha: true }); let U = null;
  if (gl) {
    const sh = (t, c) => { const s = gl.createShader(t); gl.shaderSource(s, c); gl.compileShader(s); return s; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;uniform vec2 R,M;uniform float P,D,T;
      float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec2 c=gl_FragCoord.xy/D,u=gl_FragCoord.xy/R;float asp=R.x/R.y;vec2 m=(u-M)*vec2(asp,1.);
        vec2 g=c/(asp<1.?15.:21.),i=floor(g),f=fract(g)-.5;float t=mod(i.x+i.y,4.),up=step(t,1.5),s=mix(f.y,f.x,up),a=mix(f.x,f.y,up);
        float round=sqrt(max(0.,1.-3.7*s*s)),th=.86+.14*sin(a*44.)*step(.0,1.);
        float sweep=exp(-pow((u.x*1.1+u.y*.55-M.x*1.05-.28+(up-.5)*.22)*2.3,2.));
        float l=(.35+.65*round)*th;vec3 k=vec3(.03,.034,.036)*(.65+l*.7)+vec3(.105,.115,.115)*l*l*sweep*(.65+.6*up)+vec3(.05)*l*exp(-dot(m,m)*7.);
        float e=u.y+u.x*.5-(asp<1.?.1:0.);float w=(n(c/92.)-.5)*.2+(n(c/27.)-.5)*.065+(n(c/7.)-.5)*.018;
        float d=e+w-P-.16*exp(-dot(m,m)*26.);
        vec3 o=k;float px=1.6/R.y;
        o=mix(o,vec3(.36,.37,.35),smoothstep(-px,px,d));o=mix(o,vec3(.965,.94,.88),smoothstep(-px,px,d-.010));o=mix(o,vec3(.043,.42,.28),smoothstep(-px,px,d-.019));
        float gloss=.96+.1*exp(-pow((u.x-u.y*.4-M.x*.5-.35)*3.,2.));o=mix(o,vec3(1.,.812,.102)*gloss,smoothstep(-px,px,d-.031));gl_FragColor=vec4(o,1.);}`));
    gl.linkProgram(pr); if (gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0); U = Object.fromEntries(['R', 'M', 'P', 'D', 'T'].map(k => [k, gl.getUniformLocation(pr, k)])); }
  }
  const mp = [.3, .6], mt = [.3, .6]; exp.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const b = wv.getBoundingClientRect(); mt[0] = (e.clientX - b.left) / b.width; mt[1] = 1 - (e.clientY - b.top) / b.height; });
  let l2 = performance.now(), first = true, bare = -.5;
  const gear = now => {
    requestAnimationFrame(gear); const dt = Math.min(.05, (now - l2) / 1000); l2 = now; const b = exp.getBoundingClientRect(), vh = innerHeight; if (b.top > vh || b.bottom < 0) return;
    if (!RM) {
      const p = clamp(-b.top / (STEP * vh), 0, N - 1); q = first ? p : damp(q, p, 9, dt); first = false;
      const lo = Math.floor(q), f = ease((q - lo - .28) / .44); jobs.forEach((j, i) => { const o = i === lo ? 1 - f : i === lo + 1 ? f : 0; if (j._o !== o) { j._o = o; j.style.setProperty('--o', o.toFixed(4)); } });
      const n = Math.min(N - 1, lo + (f > .5 ? 1 : 0)); if (n !== act) { act = n; jobs.forEach((j, i) => $('button', j).setAttribute('aria-expanded', i === n)); count(jobs[n]); }
    }
    if (!U) return; const D = Math.min(devicePixelRatio, 1.5), w = Math.round(wv.clientWidth * D), h = Math.round(wv.clientHeight * D); if (wv.width !== w || wv.height !== h) { wv.width = w; wv.height = h; gl.viewport(0, 0, w, h); }
    if (!matchMedia('(pointer:fine)').matches) mt[0] = .5 + Math.sin(now / 2600) * .4; mp[0] = damp(mp[0], mt[0], 5, dt); mp[1] = damp(mp[1], mt[1], 5, dt);
    const come = clamp((vh - b.top) / (vh * 1.05)); if (!RM) $('h2', exp).style.color = come < .62 ? '#0d1f18' : ''; if (!RM) list.style.opacity = ease((come - .5) / .34); bare = damp(bare, mix(-.2, 1.37, ease(come)) + Math.sin(q * 2.1) * .015, 8, dt);
    gl.uniform2f(U.R, w, h); gl.uniform2f(U.M, mp[0], mp[1]); gl.uniform1f(U.P, RM ? 1.37 : bare); gl.uniform1f(U.D, D); gl.uniform1f(U.T, now / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  requestAnimationFrame(gear);
}
