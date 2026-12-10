// Dev tool: a few figures large. npx tsx render-zoom.tsx <out.html>
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { writeFileSync } from 'node:fs';
import { HeroArt } from './src/HeroArt';
const L = [
  { race: 'humans', profession: 'warrior', look: { head: 0, torso: 2, legs: 0, face: 1, acc: 2 } },
  { race: 'humans', profession: 'mystic', look: { sex: 'f', head: 1, torso: 3, legs: 0, face: 5, acc: 1 } },
  { race: 'nomads', profession: 'trapper', look: { head: 1, torso: 0, legs: 1, face: 3, acc: 5 } },
  { race: 'sunborn', profession: 'elder', look: { head: 2, torso: 0, legs: 0, face: 4, acc: 4 } },
] as any[];
writeFileSync(process.argv[2]!, `<html><body style="margin:0;background:#2a2535;display:flex">${renderToStaticMarkup(<>{L.map((l, i) => <HeroArt key={i} {...l} size={320} />)}</>)}</body></html>`);
