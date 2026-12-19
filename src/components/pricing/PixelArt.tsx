import React, { useMemo } from "react";

/* ------------------------------------------------------------------
   Pixel-art illustrations for the pricing section.
   Everything is generated from a seeded random source, so the art is
   identical on every render and needs no image files (CSP-safe).
   ------------------------------------------------------------------ */

type Cell = string | undefined;

function seeded(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Grid {
  cells: Cell[][];
  w: number;
  h: number;
  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.cells = Array.from({ length: h }, () => Array<Cell>(w).fill(undefined));
  }
  set(x: number, y: number, c: string) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.cells[y][x] = c;
  }
  get(x: number, y: number): Cell {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return undefined;
    return this.cells[y][x];
  }
  /** Merge horizontal runs of the same colour into single rects. */
  toRects() {
    const out: { x: number; y: number; w: number; c: string }[] = [];
    for (let y = 0; y < this.h; y++) {
      let x = 0;
      while (x < this.w) {
        const c = this.cells[y][x];
        if (!c) {
          x++;
          continue;
        }
        let run = 1;
        while (x + run < this.w && this.cells[y][x + run] === c) run++;
        out.push({ x, y, w: run, c });
        x += run;
      }
    }
    return out;
  }
}

const PixelSvg: React.FC<{ grid: Grid; className?: string; title?: string }> = ({ grid, className, title }) => {
  const rects = useMemo(() => grid.toRects(), [grid]);
  return (
    <svg
      className={className}
      viewBox={`0 0 ${grid.w} ${grid.h}`}
      shapeRendering="crispEdges"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      preserveAspectRatio="xMaxYMax meet"
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.c} />
      ))}
    </svg>
  );
};

/* ------------------------------ Trees ------------------------------ */

export interface TreePalette {
  leaves: [string, string, string, string, string]; // light → dark
  trunk: [string, string, string]; // light, mid, dark
}

export const GOLDEN_TREE: TreePalette = {
  leaves: ["#FDE68A", "#F8CF4A", "#EDB024", "#CF8A12", "#9C620C"],
  trunk: ["#8C5B34", "#6B4424", "#482C15"],
};

export const BLOSSOM_TREE: TreePalette = {
  leaves: ["#FFE4EE", "#FBBDD3", "#F393B8", "#DC6B9D", "#B34C7F"],
  trunk: ["#86573A", "#654129", "#452A18"],
};

export const MAPLE_TREE: TreePalette = {
  leaves: ["#FFD3B4", "#FFA570", "#F0703F", "#C94A2B", "#8F301D"],
  trunk: ["#83573A", "#624028", "#422917"],
};

function buildTree(p: TreePalette, seed: number) {
  const W = 32;
  const H = 36;
  const g = new Grid(W, H);
  const r = seeded(seed);

  // Trunk with root flare
  for (let y = 18; y <= 33; y++) {
    let x0 = 14;
    let x1 = 17;
    if (y >= 30) { x0 = 13; x1 = 18; }
    if (y >= 32) { x0 = 11; x1 = 20; }
    for (let x = x0; x <= x1; x++) {
      let c = p.trunk[1];
      if (x === x0) c = p.trunk[0];
      if (x === x1) c = p.trunk[2];
      if (r() < 0.15) c = p.trunk[2];
      g.set(x, y, c);
    }
  }
  // Branches
  const branch = (sx: number, sy: number, dx: number, len: number) => {
    for (let i = 0; i < len; i++) {
      g.set(sx + dx * i, sy - i, p.trunk[1]);
      g.set(sx + dx * i, sy - i + 1, p.trunk[2]);
    }
  };
  branch(14, 22, -1, 6);
  branch(17, 21, 1, 6);
  branch(15, 19, 0, 4);

  // Canopy: union of jittered circles, shaded from top-left light
  const blobs: [number, number, number][] = [
    [16, 11, 8.5], [8, 15, 5.5], [24, 15, 5.5], [11, 8, 5.5], [21, 8, 5.5], [16, 16, 6], [16, 5, 4.5],
  ];
  for (let y = 0; y < 26; y++) {
    for (let x = 0; x < W; x++) {
      const inside = blobs.some(([cx, cy, rad]) => {
        const d = Math.hypot(x - cx, (y - cy) * 1.08);
        return d < rad + (r() - 0.5) * 1.8;
      });
      if (!inside) continue;
      // Leave a few gaps in the lower canopy so branches peek through
      if (y > 17 && r() < 0.18) continue;
      const t = ((x - 16) * 0.45 + (y - 11)) / 13 + (r() - 0.5) * 0.7;
      const idx = Math.max(0, Math.min(4, Math.round(((t + 1) / 2) * 4)));
      g.set(x, y, p.leaves[idx]);
    }
  }
  // Fallen leaves on the ground
  for (let x = 4; x < 29; x++) {
    if (r() < 0.32) g.set(x, 34, p.leaves[1 + Math.floor(r() * 3)]);
    if (r() < 0.45) g.set(x, 35, p.leaves[1 + Math.floor(r() * 3)]);
  }
  return g;
}

/** A pixel tree that sways gently and sheds leaves/petals. */
export const PixelTree: React.FC<{ palette: TreePalette; seed?: number; className?: string }> = ({
  palette,
  seed = 7,
  className = "",
}) => {
  const grid = useMemo(() => buildTree(palette, seed), [palette, seed]);
  const particles = useMemo(() => {
    const r = seeded(seed * 31 + 3);
    return Array.from({ length: 9 }, (_, i) => ({
      left: 8 + r() * 72,
      top: 12 + r() * 36,
      delay: -(r() * 7),
      duration: 5 + r() * 4,
      drift: (r() - 0.35) * 40,
      color: palette.leaves[1 + (i % 3)],
    }));
  }, [palette, seed]);

  return (
    <div className={`pk-tree ${className}`} aria-hidden="true">
      <div className="pk-tree-sway">
        <PixelSvg grid={grid} className="pk-pixel" />
      </div>
      {particles.map((pt, i) => (
        <span
          key={i}
          className="pk-leaf"
          style={
            {
              left: `${pt.left}%`,
              top: `${pt.top}%`,
              background: pt.color,
              animationDelay: `${pt.delay}s`,
              animationDuration: `${pt.duration}s`,
              "--pk-drift": `${pt.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};

/* --------------------------- Landscape ---------------------------- */

function buildLandscape(seed: number) {
  const W = 84;
  const H = 36;
  const g = new Grid(W, H);
  const r = seeded(seed);

  const solid = (x: number, y: number) => {
    // ground strip with a stepped left edge
    if (y >= 27 && x >= 4) return true;
    if (y >= 29 && x >= 1) return true;
    // raised block on the left
    if (x >= 10 && x <= 27 && y >= 18) return true;
    if (x >= 12 && x <= 25 && y >= 16) return true;
    // tall pillar on the right
    if (x >= 70 && x <= 81 && y >= 9) return true;
    if (x >= 72 && x <= 80 && y >= 7) return true;
    return false;
  };

  const dirt = ["#9A6634", "#86552A", "#744721"];
  const drip: number[] = Array.from({ length: W }, () => (r() < 0.35 ? 1 + Math.floor(r() * 2) : 0));

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (!solid(x, y)) continue;
      let depth = 0;
      while (depth < 6 && solid(x, y - depth - 1)) depth++;
      let c: string;
      if (depth === 0) c = r() < 0.4 ? "#B5E07A" : "#93CD52";
      else if (depth === 1) c = "#74B63E";
      else if (depth < 2 + drip[x]) c = "#4F9030";
      else {
        c = dirt[Math.floor(r() * 3)];
        if (!solid(x + 1, y)) c = "#5A3616";
        else if (!solid(x - 1, y)) c = "#B07A43";
        if (r() < 0.05) c = "#A89886";
      }
      g.set(x, y, c);
    }
  }

  // Grass tufts on the surfaces
  const tufts = [7, 15, 20, 24, 33, 41, 46, 52, 58, 63, 74, 78];
  for (const tx of tufts) {
    for (let y = 0; y < H; y++) {
      if (solid(tx, y)) {
        g.set(tx, y - 1, "#93CD52");
        if (r() < 0.5) g.set(tx + 1, y - 1, "#B5E07A");
        break;
      }
    }
  }

  // Bush on the ground
  const bushC = ["#A5D86B", "#7CC043", "#5A9E33", "#3F7A26"];
  for (let y = 22; y < 27; y++) {
    for (let x = 40; x < 51; x++) {
      const d = Math.hypot(x - 45, (y - 26) * 1.5);
      if (d < 5.4 + (r() - 0.5)) {
        const t = ((x - 45) * 0.3 + (y - 23)) / 4 + (r() - 0.5) * 0.6;
        g.set(x, y, bushC[Math.max(0, Math.min(3, Math.round(((t + 1) / 2) * 3)))]);
      }
    }
  }

  // Little tree on top of the pillar
  for (let y = 3; y <= 7; y++) {
    g.set(75, y, "#6B4424");
    g.set(76, y, "#482C15");
  }
  const canopy: [number, number, number][] = [[76, 2.5, 3.6], [73, 4, 2.6], [79, 4, 2.6]];
  const leafC = ["#C8EE91", "#98D457", "#6DB33C", "#4A8A2A", "#33661F"];
  for (let y = 0; y < 8; y++) {
    for (let x = 68; x < 84; x++) {
      const inside = canopy.some(([cx, cy, rad]) => Math.hypot(x - cx, y - cy) < rad + (r() - 0.5));
      if (!inside) continue;
      const t = ((x - 76) * 0.4 + (y - 3)) / 4 + (r() - 0.5) * 0.6;
      g.set(x, y, leafC[Math.max(0, Math.min(4, Math.round(((t + 1) / 2) * 4)))]);
    }
  }
  return g;
}

export const PixelLandscape: React.FC<{ className?: string }> = ({ className = "" }) => {
  const grid = useMemo(() => buildLandscape(11), []);
  return (
    <div className={`pk-landscape ${className}`} aria-hidden="true">
      <PixelSvg grid={grid} className="pk-pixel" />
    </div>
  );
};
