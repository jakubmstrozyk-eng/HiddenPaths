// Dev tool: renders world art to static HTML for screenshots. Run in apps/web: npx tsx render-art.tsx <race> <out.html>
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { writeFileSync } from 'node:fs';
import { WORLD_LOCATIONS, WORLD_SCENES } from '@hp/content';
import { LocationArt, SceneArtPicture } from './src/WorldArt';
const race = process.argv[2] ?? 'nomads';
const locs = Object.values(WORLD_LOCATIONS).filter((l) => l.territory === race);
let h = '<html><body style="margin:0;background:#111;color:#ddd;font:12px sans-serif"><style>svg{width:320px;height:128px;display:block}.t svg{width:112px;height:88px}.r{display:flex;gap:6px;margin:6px}</style>';
for (const l of locs) {
  h += `<div class="r"><div>${renderToStaticMarkup(<LocationArt location={l.id} />)}${l.name.pl}</div>`;
  for (const s of l.scenes) h += `<div>${renderToStaticMarkup(<SceneArtPicture scene={s} />)}${WORLD_SCENES[s]!.title.pl}</div>`;
  h += '</div>';
}
writeFileSync(process.argv[3] ?? '/tmp/shots/art.html', h + '</body></html>');
let t = '<html><body style="margin:0;background:#111"><style>svg{width:112px;height:88px;display:inline-block;margin:3px}</style>';
for (const l of locs) for (const s of l.scenes) t += renderToStaticMarkup(<SceneArtPicture scene={s} thumb />);
writeFileSync('/tmp/shots/thumbs.html', t + '</body></html>');
