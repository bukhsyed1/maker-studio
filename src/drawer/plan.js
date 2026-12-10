// Drawer layout maths: how many cells fit, how to split baseplates per printer bed,
// and how to pack everything onto build plates.
import { GRID } from './geom.js';

// Printer presets and the Bambu project settings are shared by every tool.
export { PRINTERS, projectSettings } from '../shared/printers.js';

const BED_MARGIN = 2; // keep parts a little inside the bed edge
export const maxCellsFor = (bedMm) => Math.floor((bedMm - 2 * BED_MARGIN + 0.5) / GRID);
const DRAWER_CLEAR = 1; // total side-to-side clearance in the drawer

export function drawerGrid(drawer) {
  const nx = Math.max(1, Math.floor((drawer.w - DRAWER_CLEAR) / GRID));
  const ny = Math.max(1, Math.floor((drawer.d - DRAWER_CLEAR) / GRID));
  const spareX = Math.max(0, drawer.w - DRAWER_CLEAR - nx * GRID);
  const spareY = Math.max(0, drawer.d - DRAWER_CLEAR - ny * GRID);
  // grid origin in drawer coordinates (front-left inner corner = 0,0)
  return { nx, ny, spareX, spareY, ox: DRAWER_CLEAR / 2 + spareX / 2, oy: DRAWER_CLEAR / 2 + spareY / 2 };
}

function distribute(n, k) {
  const base = Math.floor(n / k);
  const sizes = new Array(k).fill(base);
  let extra = n - base * k;
  // give the extra cells to the middle pieces (edge pieces carry the padding)
  const order = [...sizes.keys()].sort((a, b) => Math.abs(a - (k - 1) / 2) - Math.abs(b - (k - 1) / 2));
  for (const i of order) { if (!extra) break; sizes[i]++; extra--; }
  return sizes;
}

function split1D(n, padA, padB, max) {
  for (let k = 1; k <= n; k++) {
    const sizes = distribute(n, k);
    const ok = sizes.every((s, i) => s * GRID + (i === 0 ? padA : 0) + (i === k - 1 ? padB : 0) <= max);
    if (ok) return sizes;
  }
  return new Array(n).fill(1);
}

export function baseplatePieces(drawer, bed, fill) {
  const g = drawerGrid(drawer);
  const pad = fill ? { L: g.spareX / 2, R: g.spareX / 2, F: g.spareY / 2, B: g.spareY / 2 } : { L: 0, R: 0, F: 0, B: 0 };
  const xs = split1D(g.nx, pad.L, pad.R, bed[0] - BED_MARGIN);
  const ys = split1D(g.ny, pad.F, pad.B, bed[1] - BED_MARGIN);
  const pieces = [];
  let cx = 0;
  xs.forEach((sx, i) => {
    let cy = 0;
    ys.forEach((sy, j) => {
      const p = {
        nx: sx, ny: sy,
        padL: i === 0 ? pad.L : 0, padR: i === xs.length - 1 ? pad.R : 0,
        padF: j === 0 ? pad.F : 0, padB: j === ys.length - 1 ? pad.B : 0,
        round: { bl: i === 0 && j === 0, br: i === xs.length - 1 && j === 0, tl: i === 0 && j === ys.length - 1, tr: i === xs.length - 1 && j === ys.length - 1 },
      };
      const w = sx * GRID + p.padL + p.padR, d = sy * GRID + p.padF + p.padB;
      // centre of this piece in drawer coordinates
      const x0 = g.ox - p.padL + cx * GRID, y0 = g.oy - p.padF + cy * GRID;
      p.center = [x0 + w / 2, y0 + d / 2];
      p.size = [w, d];
      p.name = `Baseplate ${String.fromCharCode(65 + j)}${i + 1}`;
      pieces.push(p);
      cy += sy;
    });
    cx += sx;
  });
  return { pieces, grid: g, cols: xs.length, rows: ys.length };
}

/** Shelf-packs footprints onto as many plates as needed. items: [{ size:[w,d], ...}] */
export function packPlates(items, bed, gap = 6) {
  const usableW = bed[0] - BED_MARGIN * 2, usableD = bed[1] - BED_MARGIN * 2;
  const sorted = items.map((it, i) => ({ it, i })).sort((a, b) => b.it.size[1] - a.it.size[1]);
  const plates = [];
  const tooBig = [];
  let plate = null, x = 0, y = 0, rowH = 0;
  const newPlate = () => { plate = { items: [] }; plates.push(plate); x = 0; y = 0; rowH = 0; };
  for (const { it } of sorted) {
    const [w, d] = it.size;
    if (w > usableW || d > usableD) {
      tooBig.push(it);
      plates.push({ items: [{ ...it, x: bed[0] / 2, y: bed[1] / 2 }], oversize: true });
      continue;
    }
    if (!plate) newPlate();
    if (x + w > usableW) { x = 0; y += rowH + gap; rowH = 0; }
    if (y + d > usableD) newPlate();
    plate.items.push({ ...it, x: BED_MARGIN + x + w / 2, y: BED_MARGIN + y + d / 2 });
    x += w + gap;
    rowH = Math.max(rowH, d);
  }
  return { plates, tooBig };
}
