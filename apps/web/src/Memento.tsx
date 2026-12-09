import { useState } from 'react';
import { useT } from './i18n';

/**
 * "Zapisz obraz" (Jacob, 2026-12-09, proposal 4.2): turns the victory picture and the game's numbers
 * into a PNG on the player's own device. Nothing is sent anywhere; no server, no new rules.
 */
const W = 1080;
const H = 1350;

function svgImage(svg: SVGSVGElement): Promise<HTMLImageElement> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const box = svg.getBoundingClientRect();
  clone.setAttribute('width', `${Math.round(box.width)}`);
  clone.setAttribute('height', `${Math.round(box.height)}`);
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('svg'));
    img.src = url;
  });
}

async function render(title: string, name: string, sub: string, rows: [string, string | number][]): Promise<Blob> {
  await Promise.all([document.fonts.load('64px Metamorphous'), document.fonts.load('32px Inter')]).catch(() => undefined);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d')!;
  g.fillStyle = '#0a0a0c';
  g.fillRect(0, 0, W, H);
  g.textAlign = 'center';
  g.fillStyle = '#e2b23a';
  g.font = '64px Metamorphous, Georgia, serif';
  g.fillText(title, W / 2, 110);
  // The scene: the background picture, then the hero standing on it.
  const scene = document.querySelector('.victory-scene') as HTMLElement | null;
  const top = 170;
  const sceneH = 600;
  if (scene) {
    const area = scene.getBoundingClientRect();
    const k = (W - 120) / area.width;
    const x0 = 60;
    g.save();
    g.beginPath();
    g.rect(x0, top, area.width * k, Math.min(sceneH, area.height * k));
    g.clip();
    for (const svg of scene.querySelectorAll('svg')) {
      const r = svg.getBoundingClientRect();
      try {
        g.drawImage(await svgImage(svg as SVGSVGElement), x0 + (r.left - area.left) * k, top + (r.top - area.top) * k, r.width * k, r.height * k);
      } catch { /* a layer that fails to draw is just left out */ }
    }
    g.restore();
    g.strokeStyle = '#6b4a24';
    g.lineWidth = 4;
    g.strokeRect(x0, top, area.width * k, Math.min(sceneH, area.height * k));
  }
  g.fillStyle = '#f1e8d4';
  g.font = '56px Metamorphous, Georgia, serif';
  g.fillText(name, W / 2, top + sceneH + 90);
  g.fillStyle = 'rgba(241,232,212,0.7)';
  g.font = '32px Inter, system-ui, sans-serif';
  g.fillText(sub, W / 2, top + sceneH + 140);
  g.font = '34px Inter, system-ui, sans-serif';
  rows.forEach(([k, v], i) => {
    const y = top + sceneH + 220 + Math.floor(i / 2) * 100;
    const x = i % 2 === 0 ? W / 2 - 250 : W / 2 + 250;
    g.fillStyle = 'rgba(241,232,212,0.6)';
    g.fillText(k, x, y);
    g.fillStyle = '#e2b23a';
    g.fillText(`${v}`, x, y + 34);
  });
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png'))), 'image/png'));
}

export function SaveImage({ name, sub, rows }: { name: string; sub: string; rows: [string, string | number][] }) {
  const { tx } = useT();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const save = async () => {
    setBusy(true);
    setFailed(false);
    try {
      const blob = await render('Hidden Paths', name, sub, rows);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `hidden-paths-${name.toLowerCase().replace(/[^a-z0-9ąćęłńóśźż]+/gi, '-')}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <button className="ghost" disabled={busy} onClick={save}>🖼 {tx({ pl: 'Zapisz obraz', en: 'Save image' })}</button>
      {failed && <p className="error">{tx({ pl: 'Nie udało się zapisać obrazu.', en: 'The image could not be saved.' })}</p>}
    </>
  );
}
