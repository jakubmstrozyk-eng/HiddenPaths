// Packs the built web app (apps/web/dist) into ONE html file, fonts included.
// Run: pnpm -C apps/web build && node scripts/single-file.mjs [out.html]
// Only the latin and latin-ext font files are embedded (they carry the Polish letters); other subsets are dropped.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'apps/web/dist';
const out = process.argv[2] ?? 'hidden-paths.html';
let html = readFileSync(join(dist, 'index.html'), 'utf8');
const file = (p) => readFileSync(join(dist, p.replace(/^\//, '')));

const cssHref = html.match(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/);
const jsSrc = html.match(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/);
let css = file(cssHref[1]).toString('utf8');

// Drop every @font-face that is not latin / latin-ext, embed the rest as data URIs.
css = css.replace(/@font-face\s*\{[^}]*\}/g, (rule) => {
  const m = rule.match(/url\(["']?([^)"']+\.woff2)["']?\)/);
  if (!m) return rule;
  if (!/-latin(-ext)?-/.test(m[1])) return '';
  const data = file(m[1]).toString('base64');
  return rule
    .replace(/url\(["']?[^)"']+\.woff2["']?\)\s*format\(["']woff2(-variations)?["']\)\s*,?/g, (_, v) => `url(data:font/woff2;base64,${data}) format("woff2${v ?? ''}")`)
    .replace(/,?\s*url\([^)]*\.woff\)\s*format\(["']woff["']\)/g, '');
});

const js = file(jsSrc[1]).toString('utf8').replace(/<\/script/gi, '<\\/script');
html = html.replace(cssHref[0], '').replace(jsSrc[0], '');
html = html.replace('</head>', () => `<style>${css}</style></head>`).replace('</body>', () => `<script type="module">${js}</script></body>`);
writeFileSync(out, html);
console.log(`${out}: ${(html.length / 1048576).toFixed(2)} MB`);
