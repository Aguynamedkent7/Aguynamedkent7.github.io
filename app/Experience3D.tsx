'use client';

import { useEffect } from 'react';

let started = false;

/** Starts the page motion and the helmet once the static page has hydrated. The page reads fine without either. */
export default function Experience3D() {
  useEffect(() => {
    if (started) return;
    started = true;
    import('./scene/motion').then((m) => m.startMotion());
    import('./scene/helmet')
      .then((m) => m.startHelmet())
      .catch(() => document.documentElement.classList.add('no3d'));
  }, []);
  return null;
}
