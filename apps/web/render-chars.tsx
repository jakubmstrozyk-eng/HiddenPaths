// Dev tool: renders hero and foe figures to static HTML for screenshots. Run in apps/web: npx tsx render-chars.tsx <out.html> [foeIds...]
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { writeFileSync } from 'node:fs';
import { RACES, PROFESSIONS } from '@hp/content';
import { HeroArt } from './src/HeroArt';
import { FoeArt } from './src/FoeArt';
const out = process.argv[2] ?? '/tmp/shots/chars.html';
const foes = process.argv.slice(3);
const css = '<style>body{margin:0;background:#2a2535;color:#ddd;font:11px sans-serif}.r{display:flex;gap:4px;margin:6px;align-items:flex-end}.r svg{display:block}</style>';
const races = Object.keys(RACES) as any[];
const profs = Object.keys(PROFESSIONS) as any[];
const page = renderToStaticMarkup(
  <div>
    {races.map((race, i) => (
      <div className="r" key={race}>
        {[0, 1, 2, 3, 4].map((o) => <HeroArt key={o} race={race} profession={profs[(i + o) % profs.length]} look={{ head: o, torso: o, legs: o }} size={150} />)}
        {[0, 1, 2].map((o) => <HeroArt key={'f' + o} race={race} profession={profs[(i + o) % profs.length]} look={{ sex: 'f', head: o, torso: o + 1, legs: o }} size={150} />)}
      </div>
    ))}
    {races.map((race, i) => (
      <div className="r" key={'m' + race}>
        {[1, 2, 3, 4, 5].map((o) => <HeroArt key={o} race={race} profession={profs[(i * 2 + o) % profs.length]} look={{ head: o % 5, torso: (o + i) % 5, legs: 0, face: o, acc: o, ...(o === 3 ? { sex: 'f' as const } : {}) }} size={150} />)}
      </div>
    ))}
    <div className="r">{foes.map((f) => <FoeArt key={f} enemy={f} size={150} />)}</div>
  </div>,
);
writeFileSync(out, `<html><body>${css}${page}</body></html>`);
