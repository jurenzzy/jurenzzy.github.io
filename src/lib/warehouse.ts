/**
 * The warehouse on the home page: its floor plan, route planning and drawing.
 * Used twice, at build time to draw the scene and in the browser to move the robot.
 */

export type Point = readonly [x: number, y: number];
export type Spot = readonly [x: number, y: number, z: number];

const FLOOR: Point = [10, 7.5];
const BAY = 1.15;
const RACK_START = 1.9;
const RACK_NEAR = 0.3;
const RACK_FAR = 1.3;
const AISLE = 2.3;
const CROSS = 5;
const BOX = 0.55;
const PALLET = { x0: 5.2, y0: 5.95, x1: 7, y1: 7.15 };

export const DOCK: Point = [9.2, CROSS];
export const DROP: Point = [6.1, CROSS];
export const DECK = 0.3;

export const RACK_A = ["A1", "A2", "A3", "A4"];
export const RACK_B = ["B1", "B2", "B3", "B4", "B5", "B6"];

/** The part of the drawing that is shown. */
export const VIEW_BOX = { x: 80, y: 6, width: 1040, height: 632 };
const O = { x: 527, y: 104 };
const U = { x: 58, y: 29, z: 62 };

/** Floor position to a place on the screen. */
export const iso = (x: number, y: number, z = 0): Point => [
  O.x + (x - y) * U.x,
  O.y + (x + y) * U.y - z * U.z,
];

/** How far something drawn at the floor origin has to move to stand at a spot. */
export const shift = ([x, y, z = 0]: Point | Spot | readonly number[]): Point => [
  (x - y) * U.x,
  (x + y) * U.y - z * U.z,
];

const middleOf = (bay: string) => RACK_START + BAY * (Number(bay[1]) - 0.5);

export const bayStop = (bay: string): Point =>
  bay[0] === "A" ? [AISLE, middleOf(bay)] : [middleOf(bay), AISLE];

export const bayShelf = (bay: string): Spot => {
  const depth = (RACK_NEAR + RACK_FAR) / 2;
  return bay[0] === "A" ? [depth, middleOf(bay), 0.16] : [middleOf(bay), depth, 0.16];
};

/** Place of the n-th box on the pallet: back to front, two layers. */
export const palletPlace = (n: number): Spot => {
  const [col, row] = [[0, 0], [1, 0], [0, 1], [2, 0], [1, 1], [2, 1]][n % 6];
  return [PALLET.x0 + 0.3 + col * 0.6, PALLET.y0 + 0.3 + row * 0.6, 0.17 + BOX * Math.floor(n / 6)];
};

// --- route planning ---------------------------------------------------------

const key = (p: Point) => p.map((v) => v.toFixed(3)).join();

function guideLines() {
  const lines: Point[][] = [
    [[AISLE, AISLE], [AISLE, CROSS], ...RACK_A.map(bayStop)],
    [[AISLE, AISLE], [DOCK[0], AISLE], ...RACK_B.map(bayStop)],
    [[AISLE, CROSS], DROP, DOCK],
    [[DOCK[0], AISLE], DOCK],
  ];
  const graph = new Map<string, { at: Point; next: { to: Point; far: number }[] }>();
  const node = (p: Point) => {
    if (!graph.has(key(p))) graph.set(key(p), { at: p, next: [] });
    return graph.get(key(p))!;
  };
  for (const line of lines) {
    line.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    for (let i = 1; i < line.length; i++) {
      const [p, q] = [line[i - 1], line[i]];
      const far = Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]);
      node(p).next.push({ to: q, far });
      node(q).next.push({ to: p, far });
    }
  }
  return graph;
}

const graph = guideLines();

/** Dijkstra along the guide lines. Returns only the corners. */
export function route(from: Point, to: Point): Point[] {
  const queue: { cost: number; path: Point[] }[] = [{ cost: 0, path: [from] }];
  const seen = new Set<string>();
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const { cost, path } = queue.shift()!;
    const here = path[path.length - 1];
    if (key(here) === key(to)) {
      return path.filter((p, i) => {
        const [before, after] = [path[i - 1], path[i + 1]];
        if (!before || !after) return true;
        const straight = [0, 1].some((k) => Math.abs(before[k] - p[k]) + Math.abs(after[k] - p[k]) < 1e-6);
        return !straight;
      });
    }
    if (seen.has(key(here))) continue;
    seen.add(key(here));
    for (const { to: next, far } of graph.get(key(here))!.next) {
      if (!seen.has(key(next))) queue.push({ cost: cost + far, path: [...path, next] });
    }
  }
  return [from, to];
}

export const polyline = (path: Point[]) =>
  path.map((p) => iso(...p).map((v) => v.toFixed(1)).join()).join(" ");

// --- drawing. Colours are CSS variables, defined in styles/global.css --------

const at = (corners: (Point | Spot)[]) =>
  corners.map(([x, y, z = 0]: readonly number[]) => iso(x, y, z).map((v) => v.toFixed(1)).join()).join(" ");

const face = (corners: (Point | Spot)[], fill: string, extra = "") =>
  `<polygon points="${at(corners)}" fill="var(--${fill})" ${extra}/>`;

const line = (corners: (Point | Spot)[], stroke: string, width: number, extra = "") =>
  `<polyline points="${at(corners)}" fill="none" stroke="var(--${stroke})" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;

/** A box with a light top, a mid left side and a dark right side. */
const block = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, c: string) =>
  face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], `${c}-left`) +
  face([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], `${c}-right`) +
  face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], `${c}-top`);

/** Drawn at the floor origin, like the robot, and moved into place with a transform. */
const carton = () => {
  const h = BOX / 2;
  return (
    block(-h, -h, 0, h, h, BOX, "box") +
    face([[-h, -0.05, BOX], [h, -0.05, BOX], [h, 0.05, BOX], [-h, 0.05, BOX]], "seal") +
    face([[h, -0.05, BOX], [h, 0.05, BOX], [h, 0.05, BOX - 0.16], [h, -0.05, BOX - 0.16]], "seal", 'opacity="0.7"')
  );
};

const place = (spot: Point | Spot) => `translate(${shift(spot).map((v) => v.toFixed(1)).join(" ")})`;

const robot = () => {
  const [r, s] = [0.42, 0.48];
  return (
    face([[-s, -s], [s, -s], [s, s], [-s, s]], "shadow") +
    block(-r, -r, 0.06, r, r, DECK, "robot") +
    face([[-0.3, -0.3, DECK], [0.3, -0.3, DECK], [0.3, 0.3, DECK], [-0.3, 0.3, DECK]], "plate") +
    line([[-r, r, 0.13], [r, r, 0.13], [r, -r, 0.13]], "ready", 3.5)
  );
};

function floorText(text: string, x: number, y: number, size: number, along: "x" | "y") {
  const [px, py] = iso(x, y);
  const m = along === "x" ? [U.x, U.y, -U.x, U.y] : [U.x, -U.y, U.x, U.y];
  const scale = m.map((v) => (v / 100).toFixed(4)).join(" ");
  return `<text transform="matrix(${scale} ${px.toFixed(1)} ${py.toFixed(1)})" font-size="${size * 140}" text-anchor="middle" dominant-baseline="central">${text}</text>`;
}

function rack(bays: string[], stock: Set<string>) {
  const side = bays[0][0];
  const end = RACK_START + BAY * bays.length;
  const p = 0.045;
  /** a runs along the rack, d is depth. */
  const put = (a0: number, d0: number, z0: number, a1: number, d1: number, z1: number, c: string) =>
    side === "A" ? block(d0, a0, z0, d1, a1, z1, c) : block(a0, d0, z0, a1, d1, z1, c);
  const posts = Array.from({ length: bays.length + 1 }, (_, i) => RACK_START + BAY * i);

  let out = posts.map((a) => put(a - p, RACK_NEAR - p, 0, a + p, RACK_NEAR + p, 2.15, "rack")).join("");
  out += put(RACK_START, RACK_NEAR, 0.08, end, RACK_FAR, 0.16, "deck");
  for (const bay of bays) {
    out += `<g data-shelf="${bay}">`;
    if (stock.has(bay)) out += `<g data-box="${bay}" transform="${place(bayShelf(bay))}">${carton()}</g>`;
    out += "</g>";
  }
  out += put(RACK_START, RACK_NEAR, 1.12, end, RACK_FAR, 1.2, "deck");
  bays.forEach((bay, i) => {
    const m = middleOf(bay);
    const tall = [0.62, 0.5, 0.7, 0.56, 0.66, 0.48][(i + (side === "A" ? 1 : 0)) % 6];
    out += put(m - 0.42, RACK_NEAR + 0.12, 1.2, m + 0.42, RACK_FAR - 0.12, 1.2 + tall, "stock");
  });
  out += put(RACK_START, RACK_FAR - 0.03, 1.02, end, RACK_FAR + 0.03, 1.14, "rack");
  out += posts.map((a) => put(a - p, RACK_FAR - p, 0, a + p, RACK_FAR + p, 2.15, "rack")).join("");
  for (const bay of bays) {
    const m = middleOf(bay);
    const [x, y] = side === "A" ? iso(RACK_FAR + 0.04, m, 1.08) : iso(m, RACK_FAR + 0.04, 1.08);
    out += `<circle class="lamp" data-lamp="${bay}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/>`;
  }
  return out;
}

/** The whole scene. `items` maps a bay to the title of what is stored in it. */
export function drawScene(items: Map<string, string>) {
  const stock = new Set(items.keys());
  let out = block(0, 0, -0.28, ...FLOOR, 0, "floor");
  for (let i = 1; i < FLOOR[0]; i++) out += line([[i, 0], [i, FLOOR[1]]], "grid", 1);
  for (let i = 1; i <= FLOOR[1]; i++) out += line([[0, i], [FLOOR[0], i]], "grid", 1);

  out += line([bayStop("A4"), [AISLE, AISLE], [DOCK[0], AISLE], DOCK, [AISLE, CROSS]], "lane", 5);
  out += `<polyline data-route fill="none" stroke="var(--route)" stroke-width="4" stroke-dasharray="1 10" stroke-linecap="round"/>`;

  const d = 0.62;
  out += line([[DOCK[0] - d, CROSS - d], [DOCK[0] + d, CROSS - d], [DOCK[0] + d, CROSS + d], [DOCK[0] - d, CROSS + d], [DOCK[0] - d, CROSS - d]], "lane", 4);
  const { x0, y0, x1, y1 } = PALLET;
  const g = 0.17;
  out += line([[x0 - g, y0 - g], [x1 + g, y0 - g], [x1 + g, y1 + g], [x0 - g, y1 + g], [x0 - g, y0 - g]], "tape", 8);

  out += '<g class="floor-text">';
  for (const bay of RACK_A) out += floorText(bay, 1.72, middleOf(bay), 0.34, "y");
  for (const bay of RACK_B) out += floorText(bay, middleOf(bay), 1.72, 0.34, "x");
  out += floorText("Dock", DOCK[0], CROSS + 0.98, 0.32, "x");
  out += floorText("Outbound", x0 - 1.68, (y0 + y1) / 2, 0.38, "x");
  out += "</g>";

  out += rack(RACK_B, stock) + rack(RACK_A, stock);

  // The robot never drives in front of the pallet, so this order is always right.
  out += `<g data-robot transform="${place(DOCK)}">${robot()}</g><g data-behind></g>`;
  for (let i = 0; i < 3; i++) out += block(x0, y0 + i * 0.5, 0, x1, y0 + i * 0.5 + 0.2, 0.1, "wood");
  out += block(x0, y0, 0.1, x1, y1, 0.17, "wood");
  for (let i = 1; i < 5; i++) out += line([[x0, y0 + i * 0.24, 0.17], [x1, y0 + i * 0.24, 0.17]], "wood-right", 1.5);
  out += "<g data-front></g>";

  // Generous click areas over the pick level of every bay that holds something.
  for (const [bay] of items) {
    const [m, f, h] = [middleOf(bay), RACK_FAR, BAY / 2];
    const area: Spot[] = bay[0] === "A"
      ? [[f, m - h, 0], [f, m + h, 0], [f, m + h, 1.1], [f, m - h, 1.1]]
      : [[m - h, f, 0], [m + h, f, 0], [m + h, f, 1.1], [m - h, f, 1.1]];
    out += `<polygon data-pick="${bay}" points="${at(area)}" fill="transparent"/>`;
  }
  return out;
}
