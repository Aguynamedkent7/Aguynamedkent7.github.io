// Page motion: snapping between stops, letter rolls, word reveals, stretching headlines, the
// sideways project drive and the Experience section. Runs once, after hydration.
import { startSnap } from './snap';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };

export function startMotion() {
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const damp = (a, b, k, dt) => RM ? b : mix(a, b, 1 - Math.exp(-k * dt));
  const root = document.documentElement; let snap = null, vel = 0, ly = scrollY;
  if (!RM) {
    root.classList.add('fx');
    $$('[data-roll]').forEach(a => { const t = a.textContent; a.setAttribute('aria-label', t); a.innerHTML = `<span class="roll" aria-hidden="true">${[...t].map((c, i) => `<i style="--i:${i}">${c === ' ' ? '&nbsp;' : c.replace('&', '&amp;')}</i>`).join('')}</span>`; });
    $$('[data-rise]').forEach(e => { let n = 0; const w = document.createTreeWalker(e, 4), t = []; while (w.nextNode()) t.push(w.currentNode); t.forEach(k => { if (!k.data.trim() || k.parentElement.closest('[data-roll]')) return; const f = document.createDocumentFragment(); k.data.split(/(\s+)/).forEach(p => { if (!p.trim()) return f.append(p); const o = document.createElement('span'), i = document.createElement('span'); o.className = 'w'; i.textContent = p; i.style.setProperty('--i', Math.min(n++, 40)); o.append(i); f.append(o); }); k.replaceWith(f); }); });
    const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' }); $$('[data-rise],[data-in]').forEach(e => seen.observe(e));
  }
  // Masthead letters open up on load, then stretch toward the pointer. Layout only runs while they move.
  const mast = $('.mast'); mast.innerHTML = [...mast.textContent].map((c, i) => `<span><b style="--i:${i}">${c}</b></span>`).join(''); const ls = $$('.mast b').map((e, i) => ({ e, w: 75, to: 75, rest: [118, 106, 114, 106, 116, 112][i % 6] }));
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && scrollY < innerHeight * .5) { const mx = e.clientX / innerWidth; ls.forEach((o, i) => { o.to = 100 + 25 * Math.exp(-(((i + .5) / 6 - mx) ** 2) / .03); }); } });
  ls.forEach((o, i) => setTimeout(() => { o.to = o.rest; }, RM ? 0 : 350 + i * 60));
  const lane = $('.lane'), view = $('.view'), track = $('.track'), roads = $$('.road path'), pans = $$('[data-pan]'), end = $('.end'), rig = $('.rig'), bars = $$('.glass i'), nav = $('nav'), drive = $('.drive'), exp = $('.exp');
  const heads = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('wide'); }), { rootMargin: '0px 0px -25% 0px' }); $$('[data-stretch]').forEach(e => heads.observe(e));
  roads.forEach(p => { p.style.strokeDasharray = 1; p.style.strokeDashoffset = RM ? 0 : 1; });

  // Every position the frame loop needs is measured here, never while animating
  const box = {}, N = $$('.job').length, STEP = .6;
  const measure = () => {
    box.vw = innerWidth; box.vh = view.offsetHeight; box.track = track.scrollWidth; box.W = Math.max(0, box.track - box.vw); lane.style.height = `${box.vh + box.W}px`; if (!RM) exp.style.height = `${box.vh * (1 + (N - 1) * STEP)}px`;
    const top = e => e.getBoundingClientRect().top + scrollY; box.drive = top(drive) + drive.offsetHeight; box.lane = top(lane); box.exp = top(exp); box.contact = top(end); box.end = root.scrollHeight - innerHeight;
    box.pans = pans.map(e => { let x = 0, n = e; while (n && n !== track) { x += n.offsetLeft; n = n.offsetParent; } return { e, x, w: e.offsetWidth }; });
    box.legs = [...track.children].filter(e => e.matches('h2,.leg,.solo')).map((e, i) => i ? Math.min(box.W, Math.max(0, e.offsetLeft + e.offsetWidth / 2 - box.vw / 2)) : 0);
  };
  const set = (o, dt) => { if (Math.abs(o.to - o.w) < .3) return; o.w = damp(o.w, o.to, 7, dt); o.e.style.fontStretch = o.w.toFixed(1) + '%'; };
  let last = performance.now(), cx = 0, gx = 0, px = .5; end.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') px = e.clientX / innerWidth; });
  const tick = now => {
    requestAnimationFrame(tick); const dt = Math.min(.05, (now - last) / 1000), y = scrollY, vh = box.vh; last = now;
    vel = damp(vel, (y - ly) / Math.max(dt, .008) / 1000, 9, dt); ly = y;
    if (y < vh) ls.forEach(o => set(o, dt));
    if (y > box.lane - vh && y < box.lane + box.W + vh) {
      const k = clamp((y - box.lane) / Math.max(1, box.W)); cx = snap?.on ? k : damp(cx, k, 14, dt); const x = cx * box.W; track.style.transform = `translate3d(${-x}px,0,0)`;
      if (!RM) roads.forEach((p, i) => { p.style.strokeDashoffset = 1 - clamp((box.vw * .82 + x * 1.02) / box.track + .02 - i * .012); });
      const s = clamp(vel * 1.2, -7, 7); box.pans.forEach(({ e, x: px, w }) => { const left = px - x; if (left > box.vw || left + w < 0) return; const c = (left + w / 2) / box.vw - .5, o = RM ? 1 : ease((1.02 - left / box.vw) / .55); e.firstElementChild.style.transform = `translate3d(${c * -4}%,0,0) scale(1.08)`; e.style.clipPath = o > .999 ? 'none' : `polygon(${(1 - o) * 78}% 0,100% 0,${100 - (1 - o) * 30}% 100%,${(1 - o) * 46}% 100%)`; e.style.transform = `skewX(${-s}deg)`; });
    }
    // Contact: the helmet settles in front of you, then a sweep of light writes the words on the visor
    if (y + vh > box.contact) {
      const k = clamp((y + vh - box.contact) / end.offsetHeight); if (k !== box.k) { box.k = k; if (!RM) rig.style.transform = `scale(${mix(1.45, 1, ease(k))})`; if (k > .8) end.classList.add('lit'); else if (k < .15) end.classList.remove('lit'); }
      gx = damp(gx, px - .5, 4, dt); if (Math.abs(gx - box.gx) > .0005 || box.gx === undefined) { box.gx = gx; bars.forEach((b, i) => { b.style.transform = `translate3d(${gx * (i ? 420 : 300)}%,0,0)`; }); }
    }
    const off = y > box.drive - 40; if (off !== box.off) { box.off = off; nav.classList.toggle('off', off); }
  };

  // ---- Experience: five roles share one screen, scroll shifts the space between them like gears ----
  const jobs = $$('.job'), wv = $('#weave'); let act = 0, q = 0;
  if (RM) { exp.classList.add('flat'); jobs.forEach(j => { j.style.setProperty('--o', 1); $('button', j).setAttribute('aria-expanded', 'true'); }); }
  const list = $('ol', exp), fitH = () => jobs.forEach(j => j.style.setProperty('--h', $('.more>div', j).offsetHeight + 'px')); fitH(); addEventListener('resize', fitH); document.fonts.ready.then(fitH); setTimeout(fitH, 1500);
  jobs.forEach((j, i) => { $('button', j).onclick = () => { if (!RM) go(box.exp + i * STEP * box.vh); }; });
  const count = j => $$('.figs b', j).forEach(b => { const m = (b.dataset.v ||= b.textContent).match(/^(~?)(\d{2,})$/); if (!m) return; const t0 = performance.now(), f = now => { const k = Math.min(1, (now - t0) / 1100); b.textContent = m[1] + Math.round(m[2] * (1 - (1 - k) ** 4)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  // Carbon weave with the last of the paint still on it. The pointer sands and throws the light.
  const gl = wv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true }); let U = null;
  if (gl) {
    const sh = (t, c) => { const s = gl.createShader(t); gl.shaderSource(s, c); gl.compileShader(s); return s; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;uniform vec2 R,M;uniform float P,D;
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
    gl.linkProgram(pr); if (gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0); U = Object.fromEntries(['R', 'M', 'P', 'D'].map(k => [k, gl.getUniformLocation(pr, k)])); }
  }
  const mp = [.3, .6], mt = [.3, .6]; exp.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const b = wv.getBoundingClientRect(); mt[0] = (e.clientX - b.left) / b.width; mt[1] = 1 - (e.clientY - b.top) / b.height; });
  const title = $('h2', exp), fine = matchMedia('(pointer:fine)').matches; let l2 = performance.now(), first = true, bare = -.5, seen = '';
  const gear = now => {
    requestAnimationFrame(gear); const dt = Math.min(.05, (now - l2) / 1000); l2 = now; const vh = box.vh, top = box.exp - scrollY; if (top > vh || scrollY > box.contact) return;
    if (!RM) {
      const p = clamp((scrollY - box.exp) / (STEP * vh), 0, N - 1); q = first || snap?.on ? p : damp(q, p, 10, dt); first = false;
      const lo = Math.floor(q), f = ease((q - lo - .28) / .44); jobs.forEach((j, i) => { const o = i === lo ? 1 - f : i === lo + 1 ? f : 0; if (j._o !== o) { j._o = o; j.style.setProperty('--o', o.toFixed(4)); } });
      const n = Math.min(N - 1, lo + (f > .5 ? 1 : 0)); if (n !== act) { act = n; jobs.forEach((j, i) => $('button', j).setAttribute('aria-expanded', i === n)); count(jobs[n]); }
    }
    const come = clamp((vh - top) / (vh * 1.05)); if (!RM && come !== box.come) { box.come = come; title.style.color = come < .62 ? '#0d1f18' : ''; list.style.opacity = ease((come - .5) / .34); }
    if (!U) return; mp[0] = damp(mp[0], mt[0], 5, dt); mp[1] = damp(mp[1], mt[1], 5, dt); bare = damp(bare, RM ? 1.37 : mix(-.2, 1.37, ease(come)), 12, dt); if (!fine) mt[0] = .15 + q / (N - 1) * .7;
    // The weave only redraws when the light or the paint has moved. Software renderers get its resting state.
    const key = `${mp[0].toFixed(3)} ${mp[1].toFixed(3)} ${(root.classList.contains('no3d') ? 1.37 : bare).toFixed(3)} ${wv.clientWidth} ${wv.clientHeight}`; if (key === seen) return; seen = key;
    const w = wv.clientWidth, h = wv.clientHeight; if (wv.width !== w || wv.height !== h) { wv.width = w; wv.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(U.R, w, h); gl.uniform2f(U.M, mp[0], mp[1]); gl.uniform1f(U.P, root.classList.contains('no3d') ? 1.37 : bare); gl.uniform1f(U.D, 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  requestAnimationFrame(gear); requestAnimationFrame(tick);

  // ---- Stops: cover, each project, each card in the drive, each role, contact ----
  measure();
  if (!RM) {
    const rooms = $$('.room');
    snap = startSnap({
      stops: () => { measure(); return [0, ...rooms.map(r => r.getBoundingClientRect().top + scrollY), ...box.legs.map(x => box.lane + x), ...jobs.map((_, i) => box.exp + i * STEP * box.vh), box.end].map(Math.round).filter((y, i, a) => !i || y - a[i - 1] > 8); },
      // Windows too short for a stop glide freely instead, so nothing can be cut off
      fits: () => innerHeight >= (innerWidth > 820 ? 400 : 540) && rooms.every(r => r.firstElementChild.scrollHeight <= box.vh + 2) && end.offsetHeight <= innerHeight && $('.v').offsetHeight <= innerHeight * .66 && [...$$('.leg,.solo')].every(e => e.offsetHeight <= box.vh),
    });
  } else addEventListener('resize', measure);
  const copy = $('[data-copy]'), says = $('span', copy); let back = 0;
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(copy.dataset.copy); says.textContent = 'Copied'; } catch { getSelection().selectAllChildren($('.mail')); says.textContent = 'Email selected'; }
    copy.classList.add('ok'); clearTimeout(back); back = setTimeout(() => { says.textContent = 'Copy email'; copy.classList.remove('ok'); }, 2200);
  };
  const again = () => (snap ? snap.measure() : measure()); document.fonts.ready.then(again); addEventListener('load', again);
  const go = y => (snap?.on ? snap.to(Math.min(y, box.end)) : scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' }));
  $$('a[href^="#"]').forEach(a => { a.onclick = e => { e.preventDefault(); go({ '#projects': $('#projects').getBoundingClientRect().top + scrollY, '#experience': box.exp, '#contact': box.end }[a.hash]); }; });
}
