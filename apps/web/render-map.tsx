// Dev tool: renders the world maps to static HTML for screenshots. Run in apps/web: npx tsx render-map.tsx <out.html>
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync, writeFileSync } from 'node:fs';
import { newWorld } from '@hp/engine';
import { WorldMap, FixedWorldMap } from './src/WorldMap';
const w = newWorld('keepers');
const w2 = { ...w, territories: ['keepers', 'humans', 'nomads'] as typeof w.territories };
const noop = () => {};
const css = readFileSync('src/styles.css', 'utf8');
const page = renderToStaticMarkup(
  <div className="maps">
    <div><WorldMap focus={null} onFocus={noop} /></div>
    <div><FixedWorldMap world={w2} view="world" onTerritory={noop} onLocation={noop} /></div>
    <div><FixedWorldMap world={w2} view="keepers" onTerritory={noop} onLocation={noop} /></div>
    <div><FixedWorldMap world={w2} view="humans" onTerritory={noop} onLocation={noop} /></div>
  </div>,
);
writeFileSync(process.argv[2] ?? '/tmp/shots/map.html', `<html><head><style>${css}</style><style>body{background:#111;margin:0}.maps{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px;width:1600px}.maps>div{min-width:0}</style></head><body>${page}</body></html>`);
