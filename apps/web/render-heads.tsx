import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { writeFileSync } from 'node:fs';
import { RACES, PROFESSIONS } from '@hp/content';
import { HeroArt } from './src/HeroArt';
const races = Object.keys(RACES) as any[]; const profs = Object.keys(PROFESSIONS) as any[];
writeFileSync(process.argv[2]!, `<html><body style="margin:0;background:#2a2535">${renderToStaticMarkup(<>{races.map((r, i) => <div key={r} style={{ display: 'flex' }}>{[5, 6].flatMap((h) => [undefined, 'f'].map((sx) => <HeroArt key={h + String(sx)} race={r} profession={profs[i]} look={{ head: h, torso: 1, legs: 1, ...(sx ? { sex: 'f' as const } : {}) }} size={170} />))}</div>)}</>)}</body></html>`);
