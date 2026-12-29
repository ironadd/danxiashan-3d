import * as T from 'three';
import { workshop } from './geometry.js';
import { noise, smooth } from './math.js';
import { river, onBank, lake } from './river.js';
export function boats(scene, m) {
  const base = new T.Group();
  base.name = '锦江游船';
  const g = workshop(base);
  const hull = m.timber.clone(),
    paint = m.timber.clone(),
    fender = m.frame.clone();
  hull.color.setHex(0x603330);
  paint.color.setHex(0xf4deb0);
  fender.color.setHex(0x212025);
  hull.name = '船壳';
  paint.name = '木舱';
  fender.name = '护舷';
  const span = (z) => 1.652 * (1 - 0.836 * (Math.abs(z) / 6.91) ** 4.37);
  const crown = (z) => 0.294 + 0.62 * (Math.abs(z) / 6.91) ** 4.3;
  for (const a of [-1, 1]) {
    g.sheet(
      hull,
      60,
      6,
      (u, v) => {
        const z = 13.82 * (u - 0.5) * -a;
        return [a * span(z) * (0.62 + 0.38 * v), -0.51 + (crown(z) + 0.51) * v, z];
      },
      14,
      1,
    );
    const line = [];
    for (let j = 0; j < 32; j++) {
      const z = 13.82 * (j / 31 - 0.5);
      line.push([a * span(z), crown(z) + 0.041, z]);
    }
    g.tube(paint, line, 0.062, 7);
    for (let j = -4; j <= 4; j++) {
      const z = 1.33 * j,
        x = a * span(z);
      g.pillar(m.timber, x, crown(z) + 0.24, z, 0.039, 0.044, 0.48, 6);
      if (Math.abs(z) < 4.43) g.pillar(m.frame, x * 0.87, 1.35, z, 0.068, 0.051, 2.14, 7);
      if (j % 3 === 1 || j % 3 === -1) {
        const pts = Array.from({ length: 14 }, (_, k) => [
          x * 0.99,
          crown(z) - 0.004 + Math.sin((6.283 * k) / 13) * 0.19,
          z + Math.cos((6.283 * k) / 13) * 0.19,
        ]);
        g.tube(fender, pts, 0.064, 6);
      }
    }
    g.tube(
      m.frame,
      line.map(([x, y, z]) => [x, y + 0.473, z]),
      0.044,
      5,
    );
    for (let i = 0; i < 5; i++) {
      g.box(paint, a * 0.944, 0.678, 1.72 + i * 0.723, 0.816, 0.124, 0.57);
      g.box(hull, a * 0.944, 0.899, 1.97 + i * 0.723, 0.816, 0.484, 0.108);
    }
    g.box(hull, a * 1.36, 2.32, 0, 0.19, 0.23, 9.24);
  }
  g.sheet(
    m.timber,
    22,
    60,
    (u, v) => {
      const z = (0.5 - v) * 13.82;
      return [(2 * u - 1) * span(z), crown(z), z];
    },
    3,
    13.81,
  );
  g.sheet(
    paint,
    41,
    40,
    (u, v) => {
      const z = (0.5 - v) * 9.51;
      return [(u * 2 - 1) * 1.836, 2.38 + 0.563 * Math.sin(u * Math.PI) + 0.184 * (z / 4.8) ** 6, z];
    },
    4,
    12,
  );
  for (const z of [-4.75, 4.75]) g.box(m.lacquer, 0, 2.436, z, 3.65, 0.18, 0.14);
  g.flush('锦江画舫');
  for (let i = 92; i < river.length - 69; i += 87) {
    const p = river[i];
    if (Math.abs(p.z + 1500) < 50) continue;
    const b = base.clone();
    b.position.fromArray(onBank(p, p.w * (i % 2 ? 0.48 : -0.41)));
    b.rotation.y = Math.atan2(-p.tx, -p.tz);
    scene.add(b);
  }
  const player = base.clone();
  player.visible = false;
  if (typeof window !== 'undefined') scene.add(player);
  return function ride(foot, heading) {
    player.visible = !!foot;
    if (!foot) return;
    player.position.set(foot.x, foot.y - 0.25, foot.z);
    player.rotation.y = heading + Math.PI;
  };
}
export function water(scene) {
  const pos = [],
    uv = [],
    color = [],
    ix = [],
    n = 22;
  const deep = new T.Color(0x264f43),
    edge = new T.Color(0x7b8250);
  const time = { value: 0 },
    rgb = new T.Color();
  for (let i = 0; i < river.length; i++) {
    const p = river[i];
    for (let j = 0; j <= n; j++) {
      const t = (j * 2) / n - 1;
      const [x, y, z] = onBank(p, t * (p.w + 6));
      const ripples = Math.sin(p.s * 1.17 + t * 2) * 0.015 + noise(x * 1.6, z * 1.6) * 0.031;
      pos.push(x, y + ripples, z);
      uv.push(t * 6, p.s / 9);
      rgb.copy(deep).lerp(edge, smooth(0.41, 1, Math.abs(t)) * 0.78);
      rgb.multiplyScalar(0.84 + 0.28 * noise(x / 27, z / 20) + 0.14 * noise(x * 0.45, z * 0.36));
      color.push(rgb.r, rgb.g, rgb.b);
      if (i && j) {
        const d = i * (n + 1) + j;
        ix.push(d - n - 2, d - n - 1, d, d - n - 2, d, d - 1);
      }
    }
  }
  const geo = new T.BufferGeometry();
  for (const [key, a, k] of [
    ['position', pos, 3],
    ['color', color, 3],
    ['uv', uv, 2],
  ])
    geo.setAttribute(key, new T.Float32BufferAttribute(a, k));
  geo.setIndex(ix);
  geo.computeVertexNormals();
  const mat = new T.MeshStandardMaterial({
    name: '锦江 · 碧水',
    vertexColors: true,
    roughness: 0.14,
    metalness: 0.26,
    side: T.DoubleSide,
  });
  mat.onBeforeCompile = (s) => {
    s.uniforms.flow = time;
    s.fragmentShader =
      'uniform float flow;\n' +
      s.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
 #include <normal_fragment_maps>
 vec3 a=(vec4(-vViewPosition,0.) * viewMatrix).xyz+cameraPosition;
 a.x += sin(a.z*.16+flow*.17)*1.19+sin(a.z*.87+a.x*.75)*.29;
 a.z += .34*cos(a.x*.42+a.z*.19)+.81*sin(a.x*.64-a.z*.32+flow*.21);
 float b=sin(a.x*2.43+a.z*1.6-flow*2.8+sin(a.z*3.31+flow));
 float d=sin(a.x*6.75-a.z*3.42+flow*1.1+sin(1.51*a.x-flow));
 float c=sin(5.18*a.z+1.03*a.x-flow*2.34+2.43*b);
 vec3 drift=mat3(viewMatrix)*vec3(.039*b+.016*c,0.,.035*c+.021*d);
 normal=normalize(normal+drift);
 float fres=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.048,.146,.134),.47*fres);
 `,
      );
  };
  const o = new T.Mesh(geo, mat);
  o.name = '锦江 · 水上丹霞';
  o.receiveShadow = true;
  scene.add(o);
  // Restrict the calm lake to a clipped grid, a separate water level from the river.
  const v = [],
    cc = [],
    ix2 = [],
    uv2 = [];
  const id = new Map();
  function vertex(x, z) {
    const k = x + 16384 * z;
    if (id.has(k)) return id.get(k);
    const d = v.length / 3;
    id.set(k, d);
    const a = lake(x, z);
    const c = deep
      .clone()
      .lerp(edge, smooth(-39, 3, a.gap))
      .multiplyScalar(1 + 0.31 * noise(x * 0.051, z * 0.069));
    v.push(x, 8, z);
    uv2.push(x * 0.13, z * 0.13);
    cc.push(...c.toArray());
    return d;
  }
  for (let x = -210; x < 580; x += 3)
    for (let z = 691; z < 1325; z += 3) {
      if (lake(x, z)?.gap > 5) continue;
      const i = vertex(x, z),
        j = vertex(x + 3, z),
        k = vertex(x, z + 3),
        l = vertex(x + 3, z + 3);
      ix2.push(i, k, j, j, k, l);
    }
  const lakeMesh = new T.BufferGeometry();
  for (const [key, a, n] of [
    ['position', v, 3],
    ['color', cc, 3],
    ['uv', uv2, 2],
  ])
    lakeMesh.setAttribute(key, new T.Float32BufferAttribute(a, n));
  lakeMesh.setIndex(ix2);
  lakeMesh.computeVertexNormals();
  const surface = new T.Mesh(lakeMesh, mat);
  surface.name = '翔龙湖 · 水面';
  surface.receiveShadow = true;
  scene.add(surface);
  return (t) => {
    time.value = t;
  };
}
