// Dev tool: inn and event card scenes. npx tsx render-scenes.tsx <out.html>
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { writeFileSync } from 'node:fs';
import { TownScene } from './src/TownScene';
import { EventScene } from './src/EventScene';
const ids = [3, 12, 25, 40, 61, 77];
writeFileSync(process.argv[2]!, `<html><body style="margin:0;background:#222;display:flex;flex-wrap:wrap;gap:6px"><div style="width:600px">${renderToStaticMarkup(<TownScene place="inn" chosen={null} onPick={() => {}} name={() => ''} />)}</div>${ids.map((i) => `<div style="width:420px">${renderToStaticMarkup(<EventScene card={i} step="start" terrain="forest" hostile={false} />)}</div>`).join('')}</body></html>`);
