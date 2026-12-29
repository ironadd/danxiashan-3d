import * as T from 'three';
import { canopy, crownMaterial } from './canopy.js';
import { near, flats } from './route.js';
import { basin, river, onBank } from './river.js';
import { mesas, crown } from './sandstone.js';
import { noise, seedRandom } from './height.js';
import { levelAt } from './terrain.js';

export function addFlora(scene, height, views = [], site = null) {
  const ceil = new Map(),
    id = (x, z) => x + 8192 * z;
  const block = (x, y, z, w, h) => {
    for (let u = Math.floor((x - w) / 5); u <= Math.floor((x + w) / 5); u++)
      for (let v = Math.floor((z - w) / 5); v <= Math.floor((z + w) / 5); v++) {
        const key = id(u, v);
        ceil.set(key, Math.max(ceil.get(key) ?? -1000, y + h));
      }
  };
  if (site)
    site.flightCeiling = (x, z) => ceil.get(id(Math.floor(x / 5), Math.floor(z / 5))) ?? -1000;
  for (const m of scene.children)
    if (m.isMesh && m.userData.landmark && !m.name.startsWith('丹霞山径')) {
      const v = m.geometry.attributes.position;
      for (let k = 0; k < v.count; k++) block(v.getX(k), v.getY(k), v.getZ(k), 1.41, 0);
    }
  function vista(x, z, y, size) {
    for (const v of views) {
      const [X, Y, Z] = v.eye;
      if (Math.abs(x - X) > 95 || Math.abs(z - Z) > 95 || Y > y + size * 1.8 + 15) continue;
      const [a, b, c] = v.target,
        dx = a - X,
        dz = c - Z;
      const t = Math.min(1, Math.max(0, ((x - X) * dx + (z - Z) * dz) / (dx * dx + dz * dz || 1)));
      if (
        (x - X - t * dx) ** 2 + (z - Z - t * dz) ** 2 < (size * 0.82 + 4) ** 2 &&
        Y + t * (b - Y) < y + size * 1.15 + 3
      )
        return true;
    }
    return false;
  }
  const detailed = (x, z) =>
    Math.hypot(x + 312, z + 1481) < 162 ||
    Math.hypot(x - 430, z - 270) < 187 ||
    Math.hypot(x - 453, z - 37) < 111 ||
    Math.hypot(x - 1046, z - 43) < 92 ||
    Math.hypot(x - 783, z + 935) < 80 ||
    Math.hypot(x + 500, z + 1480) < 64;
  const rand = seedRandom(912),
    map = new Map(),
    dummy = new T.Object3D();
  const bark = [0x263e2d, 0x304c2a, 0x1d3728, 0x414e20, 0x3a5a27];
  const fall = [
    0x426629, 0x305528, 0x244727, 0x3d5f21, 0x536b35, 0x627835, 0x324a22, 0x51652b, 0x38512a,
  ];
  const hardwood = canopy(1111),
    spruce = canopy(3446, true);
  const under = canopy(77);
  // Distant trees. Offset whorls with deep roots, shaded under each tier.
  function copse(needle) {
    const g = new T.BufferGeometry(),
      v = [],
      c = [],
      faces = [];
    function tuft(x, y, z, w, h, phase, segments = 4) {
      const base = v.length / 3;
      for (let i = 0; i < segments; i++) {
        const a = phase + (i * 2 * Math.PI) / segments;
        const j = 0.96 + 0.23 * Math.sin(3.84 * a + phase);
        v.push(x + w * j * Math.cos(a), y + 0.11 * h * Math.cos(a * 5.73), z + w * j * Math.sin(a));
        const t = 0.6 + 0.21 * Math.sin(phase + 3 * a);
        c.push(t, t * 1.03, t * 0.86);
        const l = base + i,
          r = base + ((i + 1) % segments);
        faces.push(l, base + segments, r, r, base + segments + 1, l);
      }
      v.push(x + 0.041 * w, y + h, z + 0.04 * w, x, y - 0.31 * h, z);
      c.push(1, 1, 0.9, 0.22, 0.24, 0.2);
    }
    tuft(0, 0.04, 0, 0.027, 0.53, 1.4, 3);
    if (needle) {
      for (let k = 0; k < 4; k++)
        tuft(0, 0.19 + k * 0.192, 0, 0.28 - 0.051 * k, 0.367 - 0.026 * k, k * 2.34, 5);
    } else {
      for (let k = 0; k < 4; k++)
        tuft(
          0.17 * Math.cos(k * 2.4),
          0.31 + 0.13 * k,
          0.17 * Math.sin(k * 2.4),
          0.248 - 0.019 * k,
          0.345,
          k * 2.4,
        );
    }
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.setIndex(faces);
    g.computeVertexNormals();
    return g;
  }
  const low = copse(false),
    lowPine = copse(true);
  const rich = canopy(932, false, true);
  const materials = Array.from({ length: 6 }, () => crownMaterial());
  const pick = (a) => a[Math.floor(rand() * a.length)];
  function plant(x, z, outer = false, top = null) {
    const w = basin(x, z);
    if (w && w.gap < 1.82) return;
    if (
      (Math.abs(x - 451) < 28 && Math.abs(z + 57) < 17) ||
      (Math.abs(x - 457) < 27 && Math.abs(z - 69) < 16) ||
      (Math.abs(x - 783) < 25 && Math.abs(z + 955) < 19) ||
      Math.hypot(x + 312, z + 1481) < 7.12
    )
      return;
    const h = top == null ? levelAt(x, z, height) : top,
      q = near(x, z);
    if (
      h > 460 ||
      q?.d < 10.4 ||
      flats.some(([u, , v, a, b]) => Math.abs(x - u) < a + 7 && Math.abs(z - v) < b + 7)
    )
      return;
    const nearShore = w && w.gap < 13;
    if (w && w.gap < 15 && h < w.y - 0.5) return;
    if (
      top == null &&
      (Math.abs(height(x + 2, z) - h) > 4.1 || Math.abs(height(x, z + 1) - h) > 3.82)
    )
      return;
    const group = noise(x * 0.0063, z * 0.0094) + 0.43 * noise(x * 0.044, z * 0.041);
    const pine = !detailed(x, z) && (group < -0.72 || rand() < (nearShore ? 0.021 : 0.043));
    const small =
      top != null ? rand() < 0.41 : (nearShore && rand() < 0.27) || (detailed(x, z) && rand() < 0.53);
    const n = detailed(x, z) ? 5 : small ? 2 : pine ? 1 : 0;
    const size =
      (small ? 1.94 + rand() * 3.49 : pine ? 9.1 + rand() * 12.8 : 6.2 + rand() * 9.36) *
      (top != null ? 0.62 : outer ? 1.34 : 1);
    if (q?.d < size * 1.12 + 2.88 || vista(x, z, h, size)) return;
    const color = new T.Color(pick(pine ? bark : fall));
    if (n === 0 && group < 0.09) color.lerp(new T.Color(0x567627), 0.48);
    color.multiplyScalar(1.27 + rand() * 0.69);
    const key = [n, x >> 9, z >> 9].join('.');
    if (!map.has(key)) map.set(key, { n, rows: [] });

    dummy.rotation.set((rand() - 0.5) * 0.14, rand() * 6.283, (rand() - 0.5) * 0.09);
    dummy.position.set(x, h - 0.177 * size, z);
    const r = size * (0.86 + rand() * 0.46) * (small ? 1.6 : pine ? 0.96 : 1.21);
    block(x, h, z, r * 0.49, size);
    dummy.scale.set(r, size, r * 0.98);
    dummy.updateMatrix();
    map.get(key).rows.push([dummy.matrix.clone(), color]);
  }

  for (let i = 0; i < 12500; i++) {
    const p = river[Math.floor(rand() * Math.min(992, river.length))];
    const [x, , z] = onBank(p, (i % 2 ? 1 : -1) * (p.w + rand() ** 1.46 * 127 + 1.9));
    plant(x, z);
  }
  for (let i = 0; i < mesas.length; i++) {
    const [, , , w, d] = mesas[i];
    for (let k = 0; k < w * d * 0.038; k++) {
      const [x, h, z] = crown(i, rand(), Math.sqrt(rand()) * 0.986);
      if (h < height(x, z) - 1.38) continue;
      plant(x, z, false, h);
    }
  }
  for (let i = 0; i < 3140; i++) plant(410 + (rand() - 0.5) * 833, 170 + (rand() - 0.5) * 907, true);
  for (const [cx, cz, N, w, d] of [
    [-317, -1481, 1407, 219, 191],
    [444, 268, 1440, 308, 201],
    [448, 48, 561, 166, 170],
    [1046, 43, 385, 144, 151],
    [783, -935, 228, 122, 133],
    [-500, -1480, 280, 120, 132],
  ]) {
    for (let i = 0; i < N; i++) plant(cx + (rand() - 0.5) * w, cz + (rand() - 0.5) * d);
  }
  for (const [x0, z0, w, d, count] of [
    [385, 375, 2185, 1831, 27400],
    [-468, -712, 2378, 1941, 27920],
    [-1552, 693, 1386, 1263, 9700],
    [1263, -693, 1324, 1736, 10300],
  ]) {
    for (let i = 0; i < count; i++) {
      const x = x0 + (rand() - 0.5) * w,
        z = z0 + (rand() - 0.5) * d;
      if (near(x, z)?.d < 15.2 || detailed(x, z)) continue;
      const b = basin(x, z);
      if (b && b.gap < 8) continue;
      if (
        (Math.abs(x - 451) < 28 && Math.abs(z + 57) < 17) ||
        (Math.abs(x - 457) < 27 && Math.abs(z - 69) < 16) ||
        (Math.abs(x - 783) < 25 && Math.abs(z + 955) < 19) ||
        Math.hypot(x + 312, z + 1481) < 7.12
      )
        continue;
      const h = levelAt(x, z, height);
      if (h > 510 || Math.abs(h - height(x + 1, z)) > 3.2 || Math.abs(h - height(x, z + 1.5)) > 3.4)
        continue;
      if (flats.some(([u, , v, a, b]) => Math.abs(x - u) < a + 9 && Math.abs(z - v) < b + 9))
        continue;
      const shade = noise(x * 0.0094, z * 0.0085) + noise(x * 0.022, z * 0.041) * 0.26;
      const cold = shade < -0.711 || h > 403;
      const color = new T.Color(pick(cold ? bark : fall)).multiplyScalar(
        (cold ? 0.93 : 0.74) + rand() * 0.55,
      );
      const s = 8.3 + rand() * 10.9;
      if (vista(x, z, h, s)) continue;
      block(x, h, z, s * 0.53, s * 1.12);
      const n = cold ? 4 : 3;
      const key = [n, x >> 9, z >> 9].join('.');
      if (!map.has(key)) map.set(key, { n, rows: [] });
      dummy.position.set(x, h - s * 0.1, z);
      dummy.scale.set(s * 1.28, s * (cold ? 1.04 : 0.79), s * 1.22);
      dummy.rotation.set((rand() - 0.5) * 0.24, rand() * 6.28, 0);
      dummy.updateMatrix();
      map.get(key).rows.push([dummy.matrix.clone(), color]);
    }
  }
  for (const { n, rows } of map.values()) {
    const mesh = new T.InstancedMesh(
      [hardwood, spruce, under, low, lowPine, rich][n],
      materials[n],
      rows.length,
    );
    mesh.name = ['阔叶常绿林', '马尾松', '水畔灌木', '层林', '远山松林', '榕树与灌丛'][n];
    rows.forEach(([a, c], i) => {
      mesh.setMatrixAt(i, a);
      mesh.setColorAt(i, c);
    });
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    mesh.computeBoundingSphere();
    scene.add(mesh);
  }
  return (winter) => {
    for (const a of materials) a.color.setScalar(winter ? 1.58 : 1);
  };
}
