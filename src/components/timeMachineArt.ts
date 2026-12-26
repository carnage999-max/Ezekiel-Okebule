// Pixel art for the /past "time machine" page. Everything is drawn on an
// integer grid and emitted as 1-unit SVG rects, so at any screen size the
// result is chunky pixels. No images, no canvas.

export type Rect = { x: number; y: number; w: number; h: number; c: string };

// ---------- tiny grid + drawing helpers ----------

class Grid {
  private rows = new Map<number, Map<number, string>>();

  set(x: number, y: number, c: string) {
    let row = this.rows.get(y);
    if (!row) this.rows.set(y, (row = new Map()));
    row.set(x, c);
  }
  has(x: number, y: number) {
    return this.rows.get(y)?.has(x) ?? false;
  }
  get(x: number, y: number) {
    return this.rows.get(y)?.get(x);
  }
  cells(): [number, number][] {
    const out: [number, number][] = [];
    this.rows.forEach((row, y) => row.forEach((_c, x) => out.push([x, y])));
    return out;
  }
  /** Merge horizontal runs of the same colour into as few rects as possible. */
  toRects(ox = 0, oy = 0): Rect[] {
    const out: Rect[] = [];
    [...this.rows.keys()]
      .sort((a, b) => a - b)
      .forEach((y) => {
        const row = this.rows.get(y)!;
        const xs = [...row.keys()].sort((a, b) => a - b);
        let i = 0;
        while (i < xs.length) {
          const c = row.get(xs[i])!;
          let j = i;
          while (j + 1 < xs.length && xs[j + 1] === xs[j] + 1 && row.get(xs[j + 1]) === c) j++;
          out.push({ x: xs[i] + ox, y: y + oy, w: xs[j] - xs[i] + 1, h: 1, c });
          i = j + 1;
        }
      });
    return out;
  }
}

function fillRect(g: Grid, x: number, y: number, w: number, h: number, c: string) {
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) g.set(xx, yy, c);
}

type Painter = string | ((x: number, y: number) => string | null);
type Clip = (x: number, y: number) => boolean;

function ellipse(g: Grid, cx: number, cy: number, rx: number, ry: number, paint: Painter, clip?: Clip) {
  for (let y = cy - ry; y <= cy + ry; y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const dx = (x - cx) / (rx + 0.5);
      const dy = (y - cy) / (ry + 0.5);
      if (dx * dx + dy * dy > 1 || (clip && !clip(x, y))) continue;
      const c = typeof paint === "string" ? paint : paint(x, y);
      if (c) g.set(x, y, c);
    }
  }
}

function ellipseRing(g: Grid, cx: number, cy: number, rx: number, ry: number, t: number, paint: Painter, clip?: Clip) {
  for (let y = cy - ry; y <= cy + ry; y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const outer = ((x - cx) / (rx + 0.5)) ** 2 + ((y - cy) / (ry + 0.5)) ** 2;
      const inner = ((x - cx) / (rx - t + 0.5)) ** 2 + ((y - cy) / (ry - t + 0.5)) ** 2;
      if (outer > 1 || inner <= 1 || (clip && !clip(x, y))) continue;
      const c = typeof paint === "string" ? paint : paint(x, y);
      if (c) g.set(x, y, c);
    }
  }
}

function line(g: Grid, x0: number, y0: number, x1: number, y1: number, c: string) {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    g.set(x0, y0, c);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

// ---------- palette ----------

const K = "#1a0f2e"; // outline
const GOLD = "#f2b632";
const GOLD_D = "#b9770e";
const GOLD_L = "#ffe58a";
const TEAL = "#1fb5a5";
const TEAL_D = "#0e7c78";
const TEAL_L = "#5ee6d6";
const GLASS = "#3bbfe8";
const GLASS_L = "#9ff3ff";
const WHITE = "#ffffff";
const RED = "#e8344e";
const ORANGE = "#ff8a1f";
const YELLOW = "#ffd23f";
const SKIN = "#ffb48a";
const HAIR = "#5a3a1a";
const PURPLE = "#8b3fd1";

// ---------- the machine ----------

export const MACHINE_W = 60;
export const MACHINE_H = 37;
const cx = 34;
const cy = 21;

function buildMachine() {
  // body parts that get a dark outline
  const body = new Grid();

  // fin
  fillRect(body, cx - 24, cy - 12, 3, 2, GOLD);
  fillRect(body, cx - 26, cy - 10, 5, 2, GOLD);
  fillRect(body, cx - 28, cy - 8, 7, 3, GOLD_D);

  // hull
  ellipse(body, cx, cy, 20, 8, (_x, y) => (y >= cy + 3 ? TEAL_D : y <= cy - 6 ? TEAL_L : TEAL));
  ellipse(body, cx + 16, cy, 5, 5, (_x, y) => (y >= cy + 3 ? TEAL_D : TEAL));

  // gold belt
  for (let x = cx - 20; x <= cx + 21; x++) {
    if (body.has(x, cy - 1)) body.set(x, cy - 1, GOLD);
    if (body.has(x, cy)) body.set(x, cy, GOLD_D);
  }
  // rivets
  for (let x = cx + 2; x <= cx + 20; x += 4) if (body.has(x, cy - 4)) body.set(x, cy - 4, YELLOW);

  // clock face
  ellipse(body, cx - 8, cy, 6, 6, GOLD);
  ellipse(body, cx - 8, cy, 5, 5, WHITE);
  [[0, -4], [0, 4], [-4, 0], [4, 0]].forEach(([dx, dy]) => body.set(cx - 8 + dx, cy + dy, K));
  body.set(cx - 8, cy, RED);

  // dome
  const dcx = cx + 4;
  const dcy = cy - 8;
  ellipse(body, dcx, dcy, 9, 9, (x, y) => (x < dcx - 2 && y < dcy - 2 ? GLASS_L : GLASS), (_x, y) => y <= dcy);
  [[-6, -4], [-6, -5], [-5, -6], [-4, -7], [-3, -7]].forEach(([dx, dy]) => body.set(dcx + dx, dcy + dy, WHITE));
  // pilot
  ellipse(body, dcx, dcy - 3, 2, 2, SKIN);
  fillRect(body, dcx - 2, dcy - 5, 5, 1, HAIR);
  body.set(dcx - 2, dcy - 4, HAIR);
  body.set(dcx + 2, dcy - 4, HAIR);
  body.set(dcx - 1, dcy - 3, K);
  body.set(dcx + 1, dcy - 3, K);
  fillRect(body, dcx - 3, dcy - 1, 7, 2, PURPLE);
  // dome base
  fillRect(body, dcx - 10, dcy + 1, 21, 1, GOLD);

  // antenna
  fillRect(body, dcx, 2, 1, 3, GOLD_D);

  // nose lamp
  fillRect(body, cx + 20, cy - 1, 3, 3, YELLOW);
  body.set(cx + 21, cy, WHITE);

  // landing legs
  fillRect(body, cx - 10, cy + 8, 2, 4, GOLD);
  fillRect(body, cx - 12, cy + 12, 6, 1, GOLD_D);
  fillRect(body, cx + 8, cy + 8, 2, 4, GOLD);
  fillRect(body, cx + 6, cy + 12, 6, 1, GOLD_D);

  // dark outline: every empty cell touching a filled one
  const hull = new Grid();
  body.cells().forEach(([x, y]) => {
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
      if (!body.has(x + dx, y + dy)) hull.set(x + dx, y + dy, K);
    });
  });
  body.cells().forEach(([x, y]) => hull.set(x, y, body.get(x, y)!));

  // orbit hoop: back half behind the hull, front half in front
  const ringBack = new Grid();
  ellipseRing(ringBack, cx, cy, 23, 11, 1, GOLD_D, (_x, y) => y < cy);
  const ringFront = new Grid();
  ellipseRing(ringFront, cx, cy, 23, 11, 1, (x, y) => ((x + y) % 7 === 0 ? GOLD_L : GOLD), (_x, y) => y >= cy);

  // animated bits
  const handFrames: Rect[][] = [];
  for (let k = 0; k < 8; k++) {
    const a = (-k * Math.PI) / 4; // counter-clockwise: the clock runs backwards
    const g = new Grid();
    line(g, cx - 8, cy, cx - 8 + Math.round(4 * Math.sin(a)), cy - Math.round(4 * Math.cos(a)), RED);
    handFrames.push(g.toRects());
  }

  const flameFrames: Rect[][] = [8, 12, 10].map((len, i) => {
    const g = new Grid();
    const tail = cx - 21; // just left of the hull
    for (let dy = -3; dy <= 3; dy++) {
      const reach = Math.round(len * (1 - Math.abs(dy) / 4));
      for (let d = 0; d <= reach; d++) {
        const x = tail - d;
        const core = Math.abs(dy) <= 1 && d <= reach - 3;
        const mid = d <= reach - 1;
        g.set(x, cy + dy, core ? WHITE : mid ? YELLOW : ORANGE);
      }
    }
    // a couple of sparks that move between frames
    g.set(tail - len - 2 - i, cy - 1 + i, ORANGE);
    g.set(tail - len - 4 - i, cy + 2 - i, YELLOW);
    return g.toRects();
  });

  const blinkFrames: Rect[][] = [RED, YELLOW].map((c) => {
    const g = new Grid();
    g.set(dcx, 1, c);
    g.set(dcx, 0, c);
    return g.toRects();
  });

  return {
    ringBack: ringBack.toRects(),
    hull: hull.toRects(),
    ringFront: ringFront.toRects(),
    handFrames,
    flameFrames,
    blinkFrames,
  };
}

export const machine = buildMachine();

// ---------- pixel text (3x5 font) ----------

const FONT: Record<string, string[]> = {
  "0": ["111", "101", "101", "101", "111"],
  "1": ["010", "110", "010", "010", "111"],
  "2": ["111", "001", "111", "100", "111"],
  "3": ["111", "001", "111", "001", "111"],
  "4": ["101", "101", "111", "001", "001"],
  "5": ["111", "100", "111", "001", "111"],
  "6": ["111", "100", "111", "101", "111"],
  "7": ["111", "001", "010", "010", "010"],
  "8": ["111", "101", "111", "101", "111"],
  "9": ["111", "101", "111", "001", "111"],
  A: ["010", "101", "111", "101", "101"],
  E: ["111", "100", "110", "100", "111"],
  G: ["111", "100", "101", "101", "111"],
  I: ["111", "010", "010", "010", "111"],
  L: ["100", "100", "100", "100", "111"],
  N: ["101", "111", "111", "111", "101"],
  O: ["111", "101", "101", "101", "111"],
  R: ["110", "101", "110", "101", "101"],
  T: ["111", "010", "010", "010", "010"],
  V: ["101", "101", "101", "101", "010"],
  " ": ["000", "000", "000", "000", "000"],
};

export function textWidth(s: string, scale: number) {
  return s.length * 4 * scale - scale;
}

/** Centre-aligned at `cx`. Glyph pixels are `scale` units square. */
export function textRects(s: string, centreX: number, y: number, scale: number, c: string): Rect[] {
  const g = new Grid();
  const x0 = Math.round(centreX - textWidth(s, scale) / 2);
  [...s].forEach((ch, i) => {
    const glyph = FONT[ch] ?? FONT[" "];
    glyph.forEach((row, gy) =>
      [...row].forEach((bit, gx) => {
        if (bit === "1") fillRect(g, x0 + i * 4 * scale + gx * scale, y + gy * scale, scale, scale, c);
      }),
    );
  });
  return g.toRects();
}

// ---------- the world around the machine ----------

function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The scene is designed in a 160x90 box, but the SVG is allowed to overflow
// it, so tall phone screens and wide monitors both get filled.
export const WORLD = { x0: -80, x1: 240, y0: -160, y1: 250 };

const rand = mulberry32(1999);

export const stars = Array.from({ length: 130 }, (_, i) => {
  const size = rand() < 0.15 ? 2 : 1;
  return {
    x: Math.round(WORLD.x0 + rand() * (WORLD.x1 - WORLD.x0)),
    y: Math.round(WORLD.y0 + rand() * (WORLD.y1 - WORLD.y0)),
    size,
    c: ["#ffffff", "#ffe58a", "#9ff3ff", "#ffb3e6"][i % 4],
    twinkle: rand() < 0.45 ? ((i % 3) + 1) : 0,
  };
});

export const TUNNEL_COLOURS = ["#3a1d8f", "#5b21b6", "#7c2bd9", "#a12ad0", "#c026a3", "#5b3df0"];

export const tunnel = Array.from({ length: 15 }, (_, i) => {
  const size = 2 * Math.round(7 * 1.32 ** i);
  return {
    x: 80 - size / 2,
    y: 45 - size / 2,
    size,
    stroke: Math.max(2, Math.round(size * 0.07)),
    colour: TUNNEL_COLOURS[i % TUNNEL_COLOURS.length],
    i,
  };
});

/** Speed lines: one 80-unit-wide tile, repeated and scrolled by the CSS. */
export const STREAK_TILE = 80;
const sr = mulberry32(42);
export const streaks = Array.from({ length: 26 }, (_, i) => ({
  x: Math.round(sr() * 60),
  y: Math.round(WORLD.y0 + sr() * (WORLD.y1 - WORLD.y0)),
  w: 8 + Math.round(sr() * 18),
  c: ["#9ff3ff", "#ffffff", "#ffb3e6"][i % 3],
}));
