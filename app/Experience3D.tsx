'use client';

// Fetch both parts as soon as this script runs. They only touch the page after hydration.
const motion = typeof window === 'undefined' ? null : import('./scene/motion');
const helmet = typeof window === 'undefined' ? null : import('./scene/helmet');

import { useEffect } from 'react';

let started = false;

/** Starts the page motion and the helmet once the static page has hydrated. The page reads fine without either. */
export default function Experience3D() {
  useEffect(() => {
    if (started) return;
    started = true;
    motion?.then((m) => m.startMotion());
    helmet?.then((m) => m.startHelmet()).catch(() => document.documentElement.classList.add('no3d'));
  }, []);
  return null;
}
