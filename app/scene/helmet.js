// The Helmet. Scroll spins and repaints it, the pointer sands it back to bare carbon,
// and project screenshots play inside the visor.
import { $, $$, RM, THREE, clamp, damp, ease, mat, mesh, mix, paint, stage, sun } from './stage';
import { loadHelmet, studio } from './model';
import { bus } from './bus';

const software = () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2'), x = gl?.getExtension('WEBGL_debug_renderer_info');
    const name = x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ''; gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !gl || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch { return true; }
};

/** Resolves once the scene is running. Throws when 3D cannot run, so the caller can show the still version. */
export async function startHelmet() {
  const force = location.search.includes('force3d'); // for the tests, which render in software
  if (!force && software()) throw new Error('no hardware WebGL');
  const model = loadHelmet('/helmet.bin'); // start the download before anything else
  const FONT = getComputedStyle(document.body).fontFamily.split(',')[0];
  await Promise.race([Promise.all([document.fonts.load(`850 80px ${FONT}`), document.fonts.load(`750 80px ${FONT}`)]), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  const S = stage($('#c'), { fov: 22, adapt: !force, tone: THREE.ACESFilmicToneMapping }), { scene, cam, r } = S, rad = Math.PI / 180, cv = $('#c');
  r.toneMappingExposure = 1.12; const G = await model;
  scene.environment = studio(r); scene.environmentIntensity = 1.15;
  sun(S, -5, 8, 6, 1.7);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9fb5aa, .55));
  const H = new THREE.Group(); scene.add(H);

  // base, band, line, page background, page ink
  const LIV = [
    ['#f3ead3', '#0b6b47', '#ffcf1a', '#0c4a35', '#f7f1e1', ''],
    ['#f6f3ee', '#17171a', '#e0243c', '#c4213a', '#ffffff', 'Karsayo'],
    ['#c4dde8', '#15191d', '#ffc61a', '#8fbdd2', '#10181d', 'NaviSayo'],
    ['#17181a', '#f4c21c', '#f8f4e8', '#f4bd14', '#17181a', 'GastoSayo'],
    ['#c51f2c', '#121214', '#f3efe8', '#1b1a1d', '#f6f1ea', 'HRIS'],
    ['#f2f5f8', '#1263b8', '#59c4ff', '#0a2486', '#ffffff', 'Wi-Fi Portal'],
    ['#2a1d63', '#8d78ff', '#ffffff', '#5a40cf', '#ffffff', 'Deezcord'],
  ];
  // ---- print: words are projected straight on to the shell, so they never stretch ----
  const sheet = (n, fn) => paint(n, n, (x, w, h) => { x.clearRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; fn(x, w, h); }), flatTex = t => { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; };
  const fit = (x, t, px, py, wide, max, font) => { x.font = font.replace('#', 100); const s = Math.min(max, 100 * wide / x.measureText(t).width); x.font = font.replace('#', s); x.fillStyle = '#fff'; x.fillText(t, px, py); };
  const J = `750 #px ${FONT},sans-serif`, B = `850 #px ${FONT},sans-serif`;
  // one side is 34 cm of shell across 1024 px: front of the helmet at u=0 on the left tile
  const under = flatTex(sheet(2048, x => {
    const tile = (ox, oy, list) => list.forEach(([t, u, v, w, m = 150]) => fit(x, t, ox + u * 1024, oy + v * 1024, w * 1024, m, J));
    tile(0, 0, [['React', .55, .19, .3], ['Next.js', .685, .345, .24], ['TypeScript', .57, .66, .56], ['Svelte', .5, .79, .26], ['Astro', .77, .775, .18]]);
    tile(1024, 0, [['Supabase', .45, .19, .36], ['Prisma', .3, .345, .22], ['PostgreSQL', .43, .66, .56], ['MySQL', .5, .79, .23], ['Drizzle', .245, .775, .19]]);
    tile(0, 1024, [['Playwright', .5, .5, .4], ['Claude Code', .5, .62, .42], ['Vitest', .5, .71, .2]]);
    tile(1024, 1024, [['07', .5, .16, .2, 190]]);
  }));
  const over = LIV.map(l => flatTex(paint(1024, 512, (x) => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.clearRect(0, 0, 1024, 512); fit(x, l[5] || '07', 512, 268, 940, l[5] ? 330 : 470, B); })));
  const strip = paint(1024, 160, x => { x.textAlign = 'center'; x.textBaseline = 'middle'; fit(x, 'Kent Vincent', 512, 90, 900, 118, B); });

  // ---- the sanding mask: a small feedback buffer that grows where the pointer goes and heals slowly ----
  const rt = () => new THREE.WebGLRenderTarget(256, 256, { type: THREE.HalfFloatType, depthBuffer: false }); let ma = rt(), mb = rt();
  const flat = new THREE.Scene(), fc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const mm = new THREE.ShaderMaterial({ depthTest: false, uniforms: { t: { value: null }, a: { value: new THREE.Vector2(-9, -9) }, b: { value: new THREE.Vector2(-9, -9) }, asp: { value: 1 }, rad: { value: .1 }, dt: { value: .016 }, on: { value: 0 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 u;uniform sampler2D t;uniform vec2 a,b;uniform float asp,rad,dt,on;
      void main(){float s=1./256.,m=texture2D(t,u).r*.6+(texture2D(t,u+vec2(s,0.)).r+texture2D(t,u-vec2(s,0.)).r+texture2D(t,u+vec2(0.,s)).r+texture2D(t,u-vec2(0.,s)).r)*.1;
      vec2 k=vec2(asp,1.),p=u*k,q=a*k,d=b*k-q;float h=clamp(dot(p-q,d)/max(dot(d,d),1e-6),0.,1.);float l=length(p-q-d*h);
      m=max(m-dt*.2,0.);m=min(1.,m+on*dt*9.*smoothstep(rad,rad*.15,l));gl_FragColor=vec4(m,0.,0.,1.);}` });
  flat.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mm));

  const col = h => new THREE.Color(h), U = { A: { value: [0, 1, 2].map(i => col(LIV[0][i])) }, N: { value: [0, 1, 2].map(i => col(LIV[0][i])) }, dA: { value: over[0] }, dN: { value: over[0] }, dU: { value: under }, dS: { value: strip }, sA: { value: null }, sB: { value: null }, aA: { value: 1.6 }, aB: { value: 1.6 }, scr: { value: 0 }, flip: { value: 1 }, pan: { value: 0 }, mask: { value: null }, res: { value: new THREE.Vector2(1, 1) }, sweep: { value: 0 }, dirty: { value: 0 } };
  const COMMON = `uniform vec3 A[3],N[3];uniform sampler2D dA,dN,dU,dS,mask;uniform vec2 res;uniform float sweep,dirty,aA,aB,scr,flip,pan;uniform sampler2D sA,sB;varying vec3 vP;varying vec3 vQ;varying vec4 vB;
    float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
    float ab(float e){float w=max(fwidth(e),1e-4)*.8;return smoothstep(-w,w,e);}
    float line(float v,float a,float b){return ab(v-a)*ab(b-v);}
    float turn(vec3 p){return atan(abs(p.x),p.z);}
    float edge(vec3 p){return turn(p)/3.1416*.8+(p.y+14.)/28.*.2+(ns(p.yz*.35)-.5)*.05;}
    // Racing lines: one sweeping path from the chin to the tail, with ribbons running beside it
    vec3 livery(vec3 p,vec3 c[3],sampler2D d){float h=turn(p),g=smoothstep(.5,2.2,h);
      float L=mix(-9.4,10.5,smoothstep(.12,3.3,h))+1.3*sin(h*2.5+.3),v=p.y-L;vec3 o=c[0];
      o=mix(o,c[1],ab(-v));o=mix(o,c[2],line(v,.35,.35+.75*g));o=mix(o,c[1],line(v,1.55,1.55+.5*g));o=mix(o,c[2],line(v,2.6,2.6+.26*g));o=mix(o,c[1],line(v,3.4,3.4+.13*g));
      o=mix(o,c[0],line(v,-.95,-.95+.2*g));
      float s=sign(p.x);vec2 u=vec2(-(p.z+2.4)*s/13.+.5,(p.y+9.)/6.5+.5);
      if(abs(vQ.x)>.4&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)o=mix(o,c[0],texture2D(d,u).a);
      return o;}
    float weave(vec3 p){vec3 a=abs(vQ);vec2 q=(a.x>a.y&&a.x>a.z?p.zy:a.y>a.z?p.xz:p.xy)*2.6;vec2 i=floor(q),f=fract(q)-.5;float t=mod(i.x+i.y,4.);float s=t<2.?f.x:f.y;return (t<2.?.55:.25)+.45*sqrt(max(0.,1.-4.*s*s*.9));}
    // Visor as a screen: cover-fit, drifting slowly down the page like someone is scrolling it
    vec3 shotAt(sampler2D t,vec2 u,float a){float A0=1.97,h=a/A0;vec2 q=u;if(h<1.)q.x=(u.x-.5)*h/h+.5;if(a<A0){q.y=(1.-h)*(1.-pan)+u.y*h;}else{q.x=(u.x-.5)*A0/a+.5;}return texture2D(t,clamp(q,.002,.998)).rgb;}
    vec3 screen(vec3 p){vec2 u=vec2(p.x/22.8+.5,(p.y+5.05)/11.6);vec2 c=(u-.5)*vec2(1.97,1.);float l=length(c),f=flip*1.45,r=exp(-pow((l-f)*7.,2.))*step(.001,flip)*step(flip,.999);vec2 w=u-normalize(c+1e-4)*r*.055;
      vec3 o=mix(shotAt(sA,w,aA),shotAt(sB,w,aB),smoothstep(-.02,.02,f-l));return o*(1.+r*.5);}
    float print(vec3 p){float s=sign(p.x);vec2 u;vec2 o;vec3 a=abs(vQ);if(p.z<-6.&&a.z>.62){u=vec2(-p.x/26.+.5,(p.y+14.5)/29.);o=vec2(0.,0.);}else if(a.x>.42){u=vec2(-p.z*s/34.+.5,(p.y+14.5)/29.);o=s>0.?vec2(0.,.5):vec2(.5,.5);}else return 0.;
      if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 0.;return texture2D(dU,o+u*.5).a;}`;
  const hook = (m, frag, lit = 0) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 bake;varying vec4 vB;varying vec3 vP;varying vec3 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=bake;vP=position*10.;vQ=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + COMMON).replace('#include <map_fragment>', 'float rgh=roughness,coat=1.,met=metalness;' + frag).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rgh;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=met;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=coat;\n#endif')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectSpecular*=vB.x;reflectedLight.indirectDiffuse*=vB.x;\n#ifdef USE_CLEARCOAT\nclearcoatSpecularIndirect*=vB.x;\n#endif'); if (lit) s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif(scr>.001){vec3 im=linearToOutputTexel(vec4(screen(vP),1.)).rgb;float fc=smoothstep(0.,.5,vQ.z);gl_FragColor.rgb=mix(gl_FragColor.rgb,im*mix(.3,1.,fc)+min(gl_FragColor.rgb,vec3(.6))*.13,scr);}'); }; m.customProgramCacheKey = () => frag; return m; };
  const shell = hook(mat(0xffffff, { roughness: .32, clearcoat: 1, clearcoatRoughness: .035 }), `
    vec3 o=livery(vP,A,dA);if(sweep>0.){float k=sweep*1.16-.08-edge(vP);o=mix(o,livery(vP,N,dN),ab(k));o=mix(o,N[2],line(k,-.012,.004));}
    if(dirty>.5){vec2 q=gl_FragCoord.xy/res;float m=texture2D(mask,q).r;m+=(ns(vP.zy*.9+vP.x)-.5)*.3*smoothstep(.03,.4,m)+(ns(vP.zy*4.+vP.x*3.)-.5)*.07*smoothstep(.1,.4,m);
    float w=weave(vP);vec3 cf=vec3(.012,.014,.015)+w*w*vec3(.045,.05,.052);cf=mix(cf,vec3(.83,.78,.66),print(vP));
    o=mix(o,N[2],ab(m-.36));o=mix(o,vec3(.62,.62,.58),ab(m-.4));o=mix(o,cf,ab(m-.455));float bare=ab(m-.455),mid=ab(m-.36)*(1.-bare);rgh=mix(rgh,mix(.5,.28,w),bare);coat=mix(1.,.75,bare)*(1.-mid*.9);}
    float dk=smoothstep(.35,.65,vB.y);o=mix(o,vec3(.018),dk);rgh=mix(rgh,.62,dk);coat*=1.-dk;diffuseColor.rgb=o*mix(.55,1.,vB.x);`);
  const lens = hook(mat(0xffffff, { roughness: .06, metalness: .82 }), `
    vec3 b=A[1],t=A[2],i=A[0];if(sweep>0.){float k=ab(sweep*1.16-.08-edge(vP));b=mix(b,N[1],k);t=mix(t,N[2],k);i=mix(i,N[0],k);}
    vec3 o=mix(vec3(.05,.035,.02),vec3(.02,.045,.06),smoothstep(-4.,5.,vP.y));float top=4.55-.012*vP.x*vP.x*.35;float s=ab(vP.y-top)*(1.-scr);o=mix(o,b*.9,s);o=mix(o,t,line(vP.y,top-.16,top)*(1.-scr));
    vec2 u=vec2(vP.x/15.+.5,(vP.y-4.75)/2.0);if(vP.z>4.&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)o=mix(o,i,texture2D(dS,u).a*(1.-scr));rgh=mix(.06,.35,s);met*=1.-s;diffuseColor.rgb=mix(o,vec3(.012),scr);`, 1);
  const rubber = hook(mat(0x101211, { roughness: .72 }), 'diffuseColor.rgb*=vB.x;rgh=.72;');
  for (const [k, m] of [['paint', shell], ['visor', lens], ['trim', rubber]]) mesh(G[k], m, 0, 0, 0, H);
  // A soft painted shadow: a real one would mean drawing the helmet twice every frame
  const shade = flatTex(paint(256, 256, x => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.45, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }));
  const ground = mesh(new THREE.PlaneGeometry(4.6, 3.4), new THREE.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false, toneMapped: false }), .35, -1.42, -.1, scene); ground.rotation.x = -Math.PI / 2; ground.renderOrder = -1;

  // ---- scroll states ----
  const rooms = $$('[data-liv]'), root = document.documentElement, btns = $$('.turns button'), wash = $('.wash'), rows = $$('.big i'), big = $('.big');
  const shots = $$('[data-shot]').map(im => { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); im.decode().then(() => { t.needsUpdate = true; }, () => {}); return { t, a: im.getAttribute('width') / im.getAttribute('height') }; });
  U.sA.value = U.sB.value = shots[0].t; U.aA.value = U.aB.value = shots[0].a;
  let cur = 0, busy = false, extra = 0, ex = 0, spin = 0, drag = null, still = 0, scr = 0, shown = 0;
  // Every change of project is one full turn, so the new livery arrives facing you
  const SIDE = [-34, -100, 180, 100], turnFor = i => i ? i * 360 : SIDE[0]; let yaw = turnFor(0), tilt = .05, clean = 9, tops = [];
  const measure = () => { tops = rooms.map(s => s.getBoundingClientRect().top + scrollY); }; measure(); addEventListener('resize', measure);
  let lx = 0, ly = 0;
  const wear = i => {
    if (i === cur || busy) return; busy = true; cur = i; extra = 0; U.dN.value = over[i]; LIV[i].slice(0, 3).forEach((h, j) => U.N.value[j].set(h)); U.sweep.value = .0011;
    wash.style.background = LIV[i][3]; wash.classList.remove('go'); void wash.offsetWidth; wash.classList.add('go'); root.style.setProperty('--ink', LIV[i][4]);
    setTimeout(() => { root.style.setProperty('--bg', LIV[cur][3]); wash.classList.remove('go'); }, RM ? 0 : 900);
    if (i) { rows.forEach(e => e.textContent = (LIV[i][5] + ' ').repeat(3)); U.sA.value = U.sB.value; U.aA.value = U.aB.value; U.sB.value = shots[i - 1].t; U.aB.value = shots[i - 1].a; U.flip.value = scr < .05 ? 1 : 0; if (scr < .05) { U.sA.value = U.sB.value; U.aA.value = U.aB.value; } shown = 0; } big.classList.toggle('on', i > 0);
  };
  btns.forEach((b, i) => b.onclick = () => { extra = ((SIDE[i] - SIDE[0] + 540) % 360) - 180; still = -5; });
  // Pointer: the helmet follows it, hovering sands, dragging turns. On touch, one swipe does both.
  const pt = new THREE.Vector2(-9, -9), pp = new THREE.Vector2(-9, -9), look = new THREE.Vector2(); let heat = 0;
  const place = e => { const b = cv.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width, 1 - (e.clientY - b.top) / b.height); };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') look.set(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5); if (e.pointerType === 'mouse' || drag !== null) { const f = heat <= 0; place(e); if (f) pp.copy(pt); heat = .12; still = -3; } if (drag !== null) { const dx = e.clientX - drag; extra += dx * (S.w < 820 ? .55 : .3); spin = dx; drag = e.clientX; } });
  cv.addEventListener('pointerdown', e => { drag = e.clientX; place(e); pp.copy(pt); heat = .12; cv.setPointerCapture(e.pointerId); }); const end = () => { if (drag !== null) extra += spin * 2; drag = null; spin = 0; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);

  let lit = -1;
  await S.run((dt, t) => {
    const y = bus.goal ?? scrollY; let pick = 0; tops.forEach((v, i) => { if (v - y < innerHeight * .5) pick = i; }); wear(pick);
    if (busy) { U.sweep.value = RM ? 1 : Math.min(1, U.sweep.value + dt * 1.15); if (U.sweep.value >= 1) { U.A.value.forEach((c, j) => c.copy(U.N.value[j])); U.dA.value = U.dN.value; U.sweep.value = 0; busy = false; } }
    still += dt; heat -= dt; shown += dt; let on = heat > 0 ? 1 : 0;
    if (!RM && cur === 0 && still > 1.8) { const a = (still - 1.8) % 7.5; if (a < 2.1) { const k = a / 2.1, w0 = S.w > 820; pt.set(mix(w0 ? .4 : .22, w0 ? .64 : .82, k), (w0 ? .43 : .57) + Math.sin(k * 7.5) * .09); if (a < .05) pp.copy(pt); on = .85; } }
    // The sanding pass only runs while there is something sanded
    if (on) clean = 0; else clean += dt; U.dirty.value = clean < 6 ? 1 : 0;
    if (U.dirty.value) { mm.uniforms.t.value = ma.texture; mm.uniforms.a.value.copy(pp); mm.uniforms.b.value.copy(pt); mm.uniforms.on.value = on; mm.uniforms.dt.value = dt; mm.uniforms.asp.value = S.w / S.h; mm.uniforms.rad.value = S.w > 820 ? .15 : .085; r.setRenderTarget(mb); r.render(flat, fc); r.setRenderTarget(null); [ma, mb] = [mb, ma]; pp.copy(pt); U.mask.value = ma.texture; } else pp.copy(pt); r.getDrawingBufferSize(U.res.value);

    const wide = S.w > 820, top = scrollY / innerHeight, go = ease(clamp((top - .12) / .75));
    ex = damp(ex, extra, 6, dt); lx = damp(lx, look.x, 5, dt); ly = damp(ly, look.y, 5, dt);
    yaw = damp(yaw, turnFor(cur), cur ? 4.2 : 3, dt); const sway = RM || still < 0 ? 0 : Math.sin(t * .5) * (cur ? 2.5 : 4);
    tilt = damp(tilt, cur ? .015 : .05, 3, dt); const whirl = Math.min(1, Math.abs(turnFor(cur) - yaw) / 180);
    H.rotation.set(tilt + ly * .16 * (cur ? 1 : .5), (yaw + ex + sway + lx * (cur ? 16 : 10)) * rad, Math.sin(Math.min(1, whirl) * Math.PI) * -.07);
    // the screen lights once the visor has come round, then the page inside it drifts
    scr = damp(scr, cur && whirl < .8 ? 1 : cur ? scr : 0, 5, dt); U.scr.value = RM ? +(cur > 0) : scr; if (U.flip.value < 1 && whirl < .42) U.flip.value = RM ? 1 : Math.min(1, U.flip.value + dt * 1.05); U.pan.value = RM ? 0 : .5 - .5 * Math.cos(Math.max(0, shown - 2.2) * .42);
    const n = (((yaw + ex) % 360) + 360) % 360, near = SIDE.map(s => { const d = Math.abs(((s + 360) % 360) - n); return Math.min(d, 360 - d); }), i = near.indexOf(Math.min(...near)); if (i !== lit) { lit = i; btns.forEach((b, j) => b.classList.toggle('on', j === i)); }
    const d = wide ? mix(S.dist(2.8, 2.14), S.dist(2.1, 1.56), go) : mix(S.dist(1.72, 2.7), S.dist(1.38, 2.0), go); cam.position.set(0, mix(.75, .12, go), d * (1 + Math.sin(whirl * Math.PI) * .07)); cam.lookAt(0, 0, 0);
    S.slide(wide ? mix(0, .185, go) : 0, wide ? mix(.07, .03, go) : mix(-.1, -.175, go));
  });
}
