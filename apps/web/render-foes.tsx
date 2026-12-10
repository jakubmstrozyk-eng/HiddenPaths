import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { writeFileSync } from 'node:fs';
import { FoeArt } from './src/FoeArt';
const ids = process.argv.slice(3);
writeFileSync(process.argv[2]!, `<html><body style="margin:0;background:#2a2535;display:flex;flex-wrap:wrap">${renderToStaticMarkup(<>{ids.map((f) => <FoeArt key={f} enemy={f} size={300} />)}</>)}</body></html>`);
