// Force-directed layout for the term graph. It has no data imports, so the page's script can
// run it again in the browser to fit the layout to the shape of the screen.

export interface LayoutLink {
  a: number;
  b: number;
  /** 1 for terms the glossary lists as related, less for terms that only share news. */
  strength: number;
}

export interface LayoutOptions {
  /** Width / height of the box the layout should fill. */
  aspect?: number;
  iterations?: number;
  /** Starting positions in 0..1 (otherwise a circle). */
  start?: { x: number; y: number }[];
  /** Node sizes, used to keep circles from overlapping. */
  radius?: number[];
}

/** Small deterministic PRNG so every run draws the same layout for the same data. */
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

/** Returns positions scaled to 0..1 on both axes. */
export function forceLayout(n: number, links: LayoutLink[], opts: LayoutOptions = {}): { x: number; y: number }[] {
  const aspect = opts.aspect ?? 1.35;
  const iterations = opts.iterations ?? 600;
  const rand = rng(910);
  const sx = 300 * Math.sqrt(aspect);
  const sy = 300 / Math.sqrt(aspect);
  const x = opts.start
    ? opts.start.map((p) => (p.x - 0.5) * sx)
    : Array.from({ length: n }, (_, i) => Math.cos((2 * Math.PI * i) / n) * 100 + rand() * 10);
  const y = opts.start
    ? opts.start.map((p) => (p.y - 0.5) * sy)
    : Array.from({ length: n }, (_, i) => Math.sin((2 * Math.PI * i) / n) * 100 + rand() * 10);
  const r = opts.radius ?? new Array(n).fill(8);
  // Gravity is stronger across the short side, so the layout takes the box's shape.
  const gx = 0.03 / Math.sqrt(aspect);
  const gy = 0.03 * Math.sqrt(aspect);
  for (let step = 0; step < iterations; step++) {
    const cool = 1 - step / iterations;
    const fx = new Array(n).fill(0);
    const fy = new Array(n).fill(0);
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const dx = x[i] - x[j] || (rand() - 0.5) * 0.1;
        const dy = y[i] - y[j] || (rand() - 0.5) * 0.1;
        const d2 = Math.max(dx * dx + dy * dy, 1);
        let f = 5000 / d2;
        // keep a gap between circles (and room for a label)
        const min = r[i] + r[j] + 30;
        if (d2 < min * min) f += ((min - Math.sqrt(d2)) * 0.25) / Math.sqrt(d2);
        fx[i] += dx * f;
        fy[i] += dy * f;
        fx[j] -= dx * f;
        fy[j] -= dy * f;
      }
    for (const { a, b, strength } of links) {
      const dx = x[b] - x[a];
      const dy = y[b] - y[a];
      const d = Math.sqrt(dx * dx + dy * dy) || 0.01;
      const f = ((d - 50) / d) * 0.05 * Math.min(strength, 2);
      fx[a] += dx * f;
      fy[a] += dy * f;
      fx[b] -= dx * f;
      fy[b] -= dy * f;
    }
    const cap = 10 * cool + 0.3;
    for (let i = 0; i < n; i++) {
      fx[i] -= x[i] * gx;
      fy[i] -= y[i] * gy;
      const m = Math.sqrt(fx[i] * fx[i] + fy[i] * fy[i]);
      const s = m > cap ? cap / m : 1;
      x[i] += fx[i] * s;
      y[i] += fy[i] * s;
    }
  }
  const [minX, maxX] = [Math.min(...x), Math.max(...x)];
  const [minY, maxY] = [Math.min(...y), Math.max(...y)];
  return x.map((_, i) => ({
    x: Math.round(((x[i] - minX) / (maxX - minX || 1)) * 1000) / 1000,
    y: Math.round(((y[i] - minY) / (maxY - minY || 1)) * 1000) / 1000,
  }));
}
