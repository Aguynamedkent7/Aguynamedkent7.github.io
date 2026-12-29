# aguynamedkent7.github.io

Kent Vincent Butaya's portfolio. Next.js static export, deployed to GitHub Pages on every push to `main`.

- `app/content.ts` holds all the copy: projects, roles, stack, contact.
- `app/page.tsx` renders it as plain HTML, so the page reads without JavaScript or 3D.
- `app/scene/helmet.js` is the helmet: liveries, the sanding mask, the visor screens and the scroll poses. Leads in `content.ts` and `LIV` must stay in the same order.
- `app/scene/motion.js` is everything else that moves, including the Experience section.
- `tools/helmet/` is how the model was made. In a scratch folder: `python3 sculpt.py .1`, then `node pack.mjs`, then copy `helmet.bin.gz` to `public/helmet.bin`. Needs numpy, scipy, scikit-image and meshoptimizer.

Visitors without hardware WebGL get a still helmet and plain screenshots. Add `?force3d` to the URL to run the 3D anyway.

```
npm install --legacy-peer-deps
npm run dev
npm run build && npm run test:e2e
```

The previous racing-lap design is on the `race-theme` branch.
