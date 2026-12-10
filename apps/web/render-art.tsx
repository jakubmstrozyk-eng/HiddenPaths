// Dev tool: renders world art to static HTML for screenshots. Run in apps/web: npx tsx render-art.tsx <race> <out.html> [thumbs.html]
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { writeFileSync } from 'node:fs';
import { WORLD_LOCATIONS, WORLD_SCENES } from '@hp/content';
import { LocationArt, SceneArtPicture } from './src/WorldArt';
const race = process.argv[2] ?? 'nomads';
const locs = Object.values(WORLD_LOCATIONS).filter((l) => l.territory === race);
const css = '<style>body{margin:0;background:#111;color:#ddd;font:12px sans-serif}.r{display:flex;gap:6px;margin:6px}.r svg{width:320px;height:128px;display:block}.t svg{width:128px;height:100px;display:inline-block;margin:3px}</style>';
// One React tree, so every picture's gradient ids are unique like in the app.
const page = renderToStaticMarkup(
  <div>
    {locs.map((l) => (
      <div className="r" key={l.id}>
        <div><LocationArt location={l.id} />{l.name.pl}</div>
        {l.scenes.map((s) => <div key={s}><SceneArtPicture scene={s} />{WORLD_SCENES[s]!.title.pl}</div>)}
      </div>
    ))}
    <div className="t">{locs.flatMap((l) => l.scenes.map((s) => <SceneArtPicture key={s} scene={s} thumb />))}</div>
  </div>,
);
writeFileSync(process.argv[3] ?? '/tmp/shots/art.html', `<html><body>${css}${page}</body></html>`);
