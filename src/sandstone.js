import { near, flats } from './route.js';
import { basin } from './river.js';
import { noise, smooth, clamp } from './math.js';
import { Float32BufferAttribute, Color } from 'three';
const TAU = Math.PI * 2;
const G = (a, b) => Math.exp(-((a / b) ** 2));
// Crown elevation, two semi-axes, bearing of the longer axis in plan.
// The younger, steeper scarps sit below an older belt of wooded summits.
export const mesas = [
  [-499, -1432, 125, 95, 53, -0.14],
  [-556, -1494, 112, 75, 34, -0.41],
  [-428, -1467, 115, 65, 47, -1.17],
  [-740, -1347, 103, 112, 79, -0.17],
  [-341, -1168, 103, 136, 82, -0.48],
  [-203, -555, 114, 162, 88, 0.21],
  [-52, -449, 89, 83, 52, 1.05],
  [-370, -368, 137, 152, 83, 0.8],
  [-411, -168, 125, 166, 95, -0.18],
  [-98, -125, 96, 178, 99, -0.53],
  [84, -186, 81, 92, 53, 0.3],
  [190, -251, 64, 69, 46, 1.23],
  [-695, 147, 102, 195, 80, -0.87],
  [-556, 404, 86, 147, 61, 1.29],
  [-1002, 548, 123, 124, 67, -0.21],
  [-1556, 575, 100, 171, 86, 0.28],
  [-1342, 1079, 95, 142, 57, -0.76],
  [358, 263, 230, 95, 64, -1.12],
  [465, 278, 244, 89, 72, -0.58],
  [512, 155, 215, 108, 63, -0.4],
  [624, 61, 215, 145, 88, -0.64],
  [799, -5, 216, 153, 96, -0.54],
  [991, -71, 235, 126, 74, -0.29],
  [1187, -284, 273, 147, 79, -0.72],
  [1358, -443, 294, 113, 68, -0.81],
  [249, 508, 148, 64, 29, 0.92],
  [384, 541, 136, 84, 40, 1.42],
  [428, 649, 83, 76, 33, 0.19],
  [182, 628, 90, 72, 54, 0.52],
  [-91, 718, 61, 66, 48, 0.49],
  [795, 725, 148, 178, 92, -0.76],
  [1054, 1059, 117, 106, 79, 0.53],
];
// Clearance bands cut the footpath into the strata. Use the same function on
// the rim, interior and roots of the small broadleaf colonies.
function roof(x, z, index) {
  const [cx, cz, h] = mesas[index];
  const q = near(x, z);
  let y =
    h +
    0.046 * (x - cx) -
    0.033 * (z - cz) +
    noise(0.036 * x, 0.044 * z) * 3.5 +
    noise(0.134 * x, 0.136 * z) * 1.13;
  if (q) y += Math.min(0, q.y - 2.71 - y) * (1 - smooth(8.1, 32, q.d));
  for (const [a, b, c, w, d] of flats) {
    const e = Math.max(Math.abs(x - a) - w, Math.abs(z - c) - d);
    if (e < 20) y += Math.min(0, b - 2.02 - y) * (1 - smooth(4, 20, e));
  }
  const water = basin(x, z);
  if (water) y += Math.min(0, water.y - 6 - y) * (1 - smooth(-14, 12, water.gap));
  return y;
}
export function crown(index, u, f = 1) {
  const [x, z, , w, d, a] = mesas[index],
    t = TAU * u;
  const r =
    0.882 +
    0.078 * Math.sin(3 * t + index) +
    0.056 * Math.cos(6 * t - index) +
    0.047 * Math.cos(2 * t + index) +
    0.028 * Math.sin(11 * t + 0.27 * index) +
    0.017 * Math.cos(19 * t);
  const X = w * Math.sin(t) * f * r,
    Z = d * Math.cos(t) * f * r;
  const xx = x + X * Math.cos(a) - Z * Math.sin(a),
    zz = z + X * Math.sin(a) + Z * Math.cos(a);
  return [xx, roof(xx, zz, index), zz];
}
export function sandstone(g, m, obstacles) {
  const rock = m.rock.clone();
  rock.color.setHex(0xf9f3e5);
  rock.vertexColors = true;
  rock.name = '丹霞岩壁 · 赤层与雨痕';
  const mat = m.moss.clone();
  mat.color.setHex(0x698345);
  function paint(geo, material) {
    if (material !== rock) return;
    const v = geo.attributes.position,
      rgb = [],
      c = new Color(),
      cap = new Color(0.318, 0.236, 0.123);
    for (let k = 0; k < v.count; k++) {
      const x = v.getX(k),
        z = v.getZ(k),
        y = v.getY(k);
      const f = y - 0.027 * x + 0.031 * z + noise(x * 0.016, z * 0.016) * 1.3;
      const bands = noise(f * 0.49, 4.2) + 0.74 * noise(1.1, f * 1.54) + 0.53 * noise(85, f * 4);
      const runoff =
        noise(0.27 * x + 0.002 * y, 0.255 * z - 0.007 * y) + 0.57 * noise(0.61 * x, 0.72 * z);
      const streak = smooth(0.1, 0.66, runoff + 0.26 * noise(x * 0.076 + y * 0.017, z * 0.09));
      const patches = noise(x * 0.053 + 0.027 * y, z * 0.061) + 0.58 * noise(x * 0.531, z * 0.413);
      const bloom = smooth(0.09, 0.68, patches + bands * 0.16);
      c.setRGB(0.91, 0.304 + 0.095 * bloom, 0.184 + 0.094 * bloom).lerp(cap, 0.83 * streak);
      const factor = clamp(0.951 + 0.175 * bands + 0.143 * patches - 0.51 * streak, 0.15, 1.085);
      c.multiplyScalar(factor);
      rgb.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new Float32BufferAttribute(rgb, 3));
  }
  for (let i = 0; i < mesas.length; i++) {
    const [x, z, h, w, d, a] = mesas[i],
      close = Math.hypot(x, z) < 1480 || i < 4;
    const n = close ? 182 : 116,
      b = close ? 104 : 64;
    const r0 = Array.from({ length: n + 1 }, (_, k) => crown(i, k / n));
    const foot = h > 155 ? h - 185 : -26;
    g.sheet(
      rock,
      n,
      b,
      (u, v, k) => {
        const [U, H, V] = r0[k];
        const Y = foot + (H - foot) * v;
        const w1 = noise(U * 0.072, V * 0.067);
        const stratum = Y - U * 0.027 + V * 0.031 + noise(U * 0.016, V * 0.016) * 1.3;
        const ribs =
          0.043 * Math.sin(0.218 * stratum + 0.57 * i) +
          0.024 * Math.sin(1.17 * stratum) +
          0.018 * Math.sin(2 * stratum);
        const fracture = Math.abs(noise(U * 0.093, V * 0.11 + 0.001 * Y));
        const face =
          0.97 +
          0.08 * (1 - v) +
          0.24 * (1 - smooth(0.08, 0.41, v)) +
          0.049 * w1 +
          ribs * 0.49 +
          0.049 * Math.tanh(4.7 * Math.sin(0.111 * stratum + i)) -
          0.073 * G(fracture, 0.049) -
          0.052 * G(v - 0.751, 0.028) +
          0.025 * noise(0.38 * U + Y * 0.11, 0.37 * V);
        const radius = face + (1 - face) * smooth(0.93, 1, v);
        const X = x + (U - x) * radius,
          Z = z + (V - z) * radius;
        return [X, Math.min(Y, roof(X, Z, i)), Z];
      },
      Math.round((w + d) * 0.13),
      Math.max(1.1, (h - foot) / 23),
    );
    g.sheet(mat, n, 34, (u, v) => crown(i, u, 1 - 0.9999 * v), w * 0.24, d * 0.13);
    g.flush('赤壁 ' + (i + 1), paint);
  }
  // Low buttresses below the hanging stairs. Their lips are buried
  // where the path enters a tighter cut in the cliff.
  for (const [x, z, w, d, H] of [
    [-392, -1448, 39, 32, 91],
    [-408, -1436, 37, 28, 95],
    [-366, -1427, 31, 28, 68],
    [-402, -1477, 40, 24, 108],
    [-581, -1441, 37, 24, 116],
    [382, 143, 31, 29, 176],
    [389, 117, 25, 23, 159],
    [395, 92, 23, 23, 139],
    [284, 397, 46, 35, 154],
    [217, 514, 21, 27, 118],
    [350, 546, 35, 37, 87],
    [506, -108, 30, 24, 44],
    [478, -185, 31, 28, 31],
  ]) {
    g.sheet(
      rock,
      103,
      72,
      (u, v) => {
        const a = TAU * u;
        const f = v * 0.76 + 0.1 * Math.sin(19 * v) + 0.021 * Math.sin(41 * v);
        const r =
          (1.29 -
            0.4 * f +
            0.046 * Math.cos(9 * a) +
            0.085 * Math.sin(3 * a) +
            0.067 * Math.sin(4 * a + v) +
            0.019 * Math.cos(29 * a)) *
          Math.sqrt(1 - 0.99999 * smooth(0.873, 1, v));
        const X = x + w * r * Math.sin(a),
          Z = z + d * r * Math.cos(a);
        let y = H - 67 * (1 - v) + 0.81 * noise(0.31 * X, 0.28 * Z) + 2.6 * noise(0.14 * X, 0.13 * Z);
        const q = near(X, Z);
        if (q) y += Math.min(0, q.y - 1.58 - y) * (1 - smooth(5.3, 22, q.d));
        return [X, y, Z];
      },
      9,
      4,
    );
  }
  g.flush('崖栈下方岩肩', paint);
  // One unbroken surface for the 28 m residual column at Yangyuanshan.
  g.sheet(
    rock,
    162,
    168,
    (u, v) => {
      const a = TAU * u;
      const y = 40.1 + 32.77 * v;
      const r =
        4.04 +
        4.1 * (1 - smooth(0.06, 0.41, v)) -
        0.46 * G(v - 0.58, 0.101) +
        0.62 * G(v - 0.82, 0.092) -
        0.27 * G(v - 0.756, 0.013) -
        0.163 * G(v - 0.398, 0.018) +
        0.187 * Math.sin(34 * v + Math.sin(a)) +
        0.247 * Math.cos(a * 4 + 0.53) +
        0.18 * Math.sin(7 * a + v) +
        0.071 * Math.sin(a * 17 + 0.38 * v) +
        0.124 * noise(28 * u, 21 * v) * Math.sin(Math.PI * u);
      const R = r * Math.sqrt(Math.max(0.000001, 1 - smooth(0.931, 1, v)));
      return [
        -312 - 3.54 * v * v + R * Math.sin(a),
        y + 0.087 * R * Math.sin(2 * a + 0.4),
        -1481 + 0.51 * v + 0.926 * R * Math.cos(a),
      ];
    },
    2,
    3,
  );
  obstacles.push([-321, -1489, -305, -1473, 73.5]);
  g.flush('阳元石', paint);
}
