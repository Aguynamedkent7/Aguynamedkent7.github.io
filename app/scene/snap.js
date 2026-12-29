// One gesture, one stop. Wheel, swipe and keys each glide the page to the next stop.
import { bus } from './bus';

const glide = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;

/** `stops()` returns the resting scroll positions, top to bottom. `fits()` says whether every stop fits the screen. */
export function startSnap({ stops, fits }) {
  const root = document.documentElement;
  let ys = [0], on = false, run = 0, lastWheel = 0, lastSize = 0, idle = 0, touch = null;
  const near = (y = scrollY) => ys.reduce((b, v, i) => Math.abs(v - y) < Math.abs(ys[b] - y) ? i : b, 0);
  const put = y => scrollTo({ top: y, behavior: 'instant' });

  function to(y) {
    const from = scrollY, far = Math.abs(y - from), id = ++run; if (far < 1) { bus.goal = null; return; }
    const ms = Math.min(1500, 820 + far / innerHeight * 130); let t0 = 0; bus.goal = y;
    const step = now => {
      if (id !== run) return; t0 ||= now; const k = Math.min(1, (now - t0) / ms); put(from + (y - from) * glide(k));
      if (k < 1) requestAnimationFrame(step); else { bus.goal = null; run++; }
    };
    requestAnimationFrame(step);
  }
  const moving = () => bus.goal !== null;
  const by = d => { const i = moving() ? near(bus.goal) : near(); to(ys[Math.min(ys.length - 1, Math.max(0, i + d))]); };

  const measure = () => {
    const i = near(); ys = stops(); on = fits(); root.classList.toggle('snap', on);
    if (on && !moving() && !touch && Math.abs(ys[Math.min(i, ys.length - 1)] - scrollY) > 1) put(ys[Math.min(i, ys.length - 1)]);
  };

  // Too short to snap: mouse wheel steps still glide. Trackpads are already smooth, so they are left alone.
  let aim = null, pos = 0;
  const coast = e => {
    const d = e.deltaY * (e.deltaMode ? 40 : 1); if (Math.abs(d) < 50) { aim = null; return; }
    e.preventDefault(); const idle = aim === null, end = root.scrollHeight - innerHeight; if (idle) pos = scrollY;
    aim = Math.min(end, Math.max(0, (aim ?? pos) + d)); if (!idle) return; let last = 0;
    const step = now => {
      last ||= now;
      // A key, a link or the scrollbar moved the page: let go
      if (on || aim === null || Math.abs(scrollY - pos) > 3) { aim = null; return; }
      pos += (aim - pos) * (1 - Math.exp(-9 * Math.min(.05, (now - last) / 1000))); last = now;
      if (Math.abs(aim - pos) < .5) { put(aim); aim = null; return; } put(pos); requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  addEventListener('wheel', e => {
    if (e.ctrlKey) return; if (!on) { coast(e); return; } e.preventDefault();
    const now = performance.now(), gap = now - lastWheel, size = Math.abs(e.deltaY) * (e.deltaMode ? 40 : 1), was = lastSize; lastWheel = now; lastSize = size;
    // Trackpads keep sending a fading tail after the fingers lift. Only a pause, a push or a steady mouse wheel counts.
    if (moving() || size < 4 || !(gap > 130 || size > was * 1.35 || (size >= 90 && size === was))) return;
    by(Math.sign(e.deltaY));
  }, { passive: false });

  addEventListener('keydown', e => {
    if (!on || e.altKey || e.ctrlKey || e.metaKey) return; const t = e.target.tagName;
    if (/INPUT|TEXTAREA|SELECT/.test(t) || (e.key === ' ' && /BUTTON|A/.test(t))) return;
    const d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key];
    if (d) { e.preventDefault(); if (!moving()) by(d); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); to(e.key === 'Home' ? 0 : ys.at(-1)); }
  });

  // Touch: the page leans with the finger, then glides on release
  addEventListener('touchstart', e => { if (on && e.touches.length === 1 && !moving()) touch = { x: e.touches[0].clientX, y: e.touches[0].clientY, top: scrollY, t: performance.now(), dy: 0, up: null }; else touch = null; }, { passive: true });
  addEventListener('touchmove', e => {
    if (!touch) return; const dx = e.touches[0].clientX - touch.x, dy = e.touches[0].clientY - touch.y;
    if (touch.up === null && Math.hypot(dx, dy) > 9) touch.up = Math.abs(dy) > Math.abs(dx);
    if (touch.up) { touch.dy = dy; put(touch.top - dy * .3); }
  }, { passive: true });
  const lift = () => {
    if (!touch) return; const { dy, t, up, top } = touch; touch = null; if (!up) return;
    const i = near(top), fast = Math.abs(dy) / (performance.now() - t) > .35; to(ys[Math.min(ys.length - 1, Math.max(0, i + (Math.abs(dy) > 46 || (fast && Math.abs(dy) > 16) ? -Math.sign(dy) : 0)))]);
  };
  addEventListener('touchend', lift); addEventListener('touchcancel', lift);

  // Scrollbar drags, find-in-page and tabbing to a link still work: the page settles on the nearest stop after
  addEventListener('scroll', () => { if (!on || moving() || touch) return; clearTimeout(idle); idle = setTimeout(() => { if (on && !moving() && !touch) to(ys[near()]); }, 220); }, { passive: true });

  addEventListener('resize', measure); measure();
  return { to, measure, stop: i => ys[i], get on() { return on; } };
}
