import { CatmullRomCurve3, Vector3 } from 'three';
// Approximate river centreline and channel half-width in metres.
const bends = [
  [1619, -2720, 76],
  [1298, -2478, 73],
  [963, -2252, 78],
  [766, -2007, 65],
  [643, -1847, 71],
  [546, -1641, 68, '水上丹霞码头'],
  [507, -1468, 63, '阳元山桥'],
  [473, -1321, 67],
  [455, -1189, 76, '碧水丹山'],
  [324, -999, 75],
  [96, -864, 66, '锦江回望'],
  [58, -758, 57],
  [104, -642, 65],
  [229, -521, 72, '赤壁长廊'],
  [309, -408, 72],
  [354, -247, 77, '锦水湾'],
  [304, -90, 77],
  [148, 25, 67, '宝珠峰下'],
  [-50, 128, 63],
  [-289, 231, 62, '锦石岩'],
  [-343, 355, 49],
  [-288, 534, 50, '长老峰西麓'],
  [-284, 640, 54],
  [-387, 765, 61],
  [-682, 812, 69, '丹霞烟雨'],
  [-991, 772, 55],
  [-1331, 772, 61, '江湾浅滩'],
  [-1595, 788, 75],
  [-1752, 941, 67],
  [-1895, 1094, 69, '下游回湾'],
  [-2229, 987, 82],
  [-2389, 729, 90],
  [-2355, 402, 97],
  [-2320, 89, 100],
  [-2289, -285, 114],
  [-2213, -644, 114],
  [-1987, -903, 116],
  [-1972, -1202, 85],
  [-1827, -1436, 65],
];
const curve = new CatmullRomCurve3(bends.map(([x, z, w]) => new Vector3(x, w, z)));
const points = [],
  stops = [];
let length = 0;
for (let i = 1; i < bends.length; i++) {
  const a = bends[i - 1],
    b = bends[i],
    n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 7);
  for (let j = 0; j < n; j++) {
    const v = curve.getPoint((i - 1 + j / n) / (bends.length - 1)),
      prev = points.at(-1);
    if (prev) length += Math.hypot(v.x - prev.x, v.z - prev.z);
    const p = { x: v.x, z: v.z, w: v.y, s: length };
    if (!j && a[3]) stops.push([a[3], points.length]);
    points.push(p);
  }
}
const cells = new Map(),
  key = (i, j) => i + 2048 * j;
for (let k = 0; k < points.length; k++) {
  const p = points[k],
    a = points[Math.max(0, k - 1)],
    b = points[Math.min(points.length - 1, k + 1)];
  const d = Math.hypot(b.x - a.x, b.z - a.z);
  p.y = -15.51 - (0.66 * p.s) / length;
  p.tx = (b.x - a.x) / d;
  p.tz = (b.z - a.z) / d;
  if (k + 1 === points.length) break;
  const next = points[k + 1];
  p.dx = next.x - p.x;
  p.dz = next.z - p.z;
  p.d2 = p.dx ** 2 + p.dz ** 2;
  for (let i = Math.floor((p.x - 219) / 48); i <= Math.floor((p.x + 219) / 48); i++)
    for (let j = Math.floor((p.z - 219) / 48); j <= Math.floor((p.z + 219) / 48); j++) {
      const id = key(i, j);
      if (!cells.has(id)) cells.set(id, []);
      cells.get(id).push(k);
    }
}
export function riverAt(x, z) {
  const group = cells.get(key(Math.floor(x / 48), Math.floor(z / 48)));
  if (!group) return null;
  let best = 210 ** 2,
    index = -1,
    f;
  for (const k of group) {
    const p = points[k];
    const X = x - p.x,
      Z = z - p.z;
    const t = Math.max(0, Math.min(1, (X * p.dx + Z * p.dz) / p.d2));
    const d = (X - p.dx * t) ** 2 + (Z - p.dz * t) ** 2;
    if (d < best) {
      index = k;
      best = d;
      f = t;
    }
  }
  if (index < 0) return null;
  const p = points[index],
    q = points[index + 1],
    w = p.w + (q.w - p.w) * f;
  const d = Math.sqrt(best);
  return { d, w, gap: d - w, y: p.y + (q.y - p.y) * f, index };
}
export const river = points;
export function onBank(p, d, h = 0) {
  return [p.x - p.tz * d, p.y + h, p.z + p.tx * d];
}
export function floatRoute(start, end, name) {
  const a = stops[start][1],
    b = stops[end][1];
  const walk = points.slice(a, b + 1).map((p) => onBank(p, 0, 0.25));
  const marks = stops.slice(start, end + 1).map(([label, k]) => [label, walk[k - a]]);
  return { name, walk, start: marks[0][0], end: marks.at(-1)[0], stops: marks, afloat: true };
}
// Narrow, sheltered lake at the foot of the eastern slopes.
export function lake(x, z) {
  const u = x - 170,
    v = z - 989;
  if (Math.abs(u) > 682 || Math.abs(v) > 440) return;
  const a = 0.924 * u + 0.383 * v,
    b = 0.924 * v - 0.383 * u + 56 * Math.sin(u * 0.011) + 0.052 * u;
  const w = 72 + 23 * Math.cos(u * 0.023) + 29 * Math.sin(u * 0.012);
  const f = Math.sqrt((a / 348) ** 2 + (b / w) ** 2);
  return { gap: (f - 1) * w, w, y: 8, d: Math.abs(b) };
}
export function basin(x, z) {
  const a = lake(x, z),
    b = riverAt(x, z);
  return a && (!b || a.gap < b.gap) ? a : b;
}
