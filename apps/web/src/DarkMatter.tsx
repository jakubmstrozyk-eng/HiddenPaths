import { useEffect, useRef } from 'react';

/**
 * The living void behind the menus: slow drifting specks and soft ripples on black.
 * Kept deliberately light for phones: about 30 frames a second on the menu, and a single
 * still frame behind other screens (`still`). Respects reduced motion.
 */
export function DarkMatter({ still: paused = false }: { still?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let raf = 0;
    let last = 0;
    const specks = Array.from({ length: 90 }, (_, i) => ({
      x: (i * 97.13) % 1,
      y: (i * 53.71) % 1,
      r: 0.4 + ((i * 7) % 10) / 8,
      v: 0.00004 + ((i * 13) % 10) / 120000,
      a: 0.15 + ((i * 11) % 10) / 25,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    // Resizing clears the canvas, so a still background needs one fresh frame.
    const onResize = () => {
      resize();
      if (paused || still) draw();
    };
    window.addEventListener('resize', onResize);

    const draw = (now = 0) => {
      // Half rate is plenty for something this slow, and halves the work.
      if (now && now - last < 30) {
        raf = requestAnimationFrame(draw);
        return;
      }
      last = now;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
      // Ripples: a few large, very faint rings breathing from the centre.
      for (let i = 0; i < 4; i++) {
        const phase = (frame / 900 + i / 4) % 1;
        const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * (0.3 + phase * 0.7));
        g.addColorStop(0, 'rgba(70, 60, 120, 0)');
        g.addColorStop(0.9, 'rgba(90, 80, 160, 0)');
        g.addColorStop(0.96, `rgba(110, 100, 190, ${0.1 * (1 - phase)})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      for (const s of specks) {
        const y = (s.y - frame * s.v + 1) % 1;
        const x = s.x + Math.sin(frame / 400 + s.y * 10) * 0.01;
        ctx.fillStyle = `rgba(190, 180, 255, ${Math.min(1, s.a * 1.3) * (0.6 + 0.4 * Math.sin(frame / 60 + s.x * 20))})`;
        ctx.fillRect(x * w, y * h, s.r, s.r);
      }
      frame += 2;
      if (!still && !paused) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [paused]);

  return <canvas ref={ref} className="dark-matter" aria-hidden="true" />;
}
