export * from './math.js';
import { clamp, smooth, noise } from './math.js';
export function createHeight(buffer) {
  const data = new Int16Array(buffer),
    size = 1537;
  if (data.length !== size * size) throw Error('高程文件不完整');
  function raw(x, z) {
    const a = clamp(x / 24 + 768, 0, 1535.99999),
      b = clamp(z / 24 + 768, 0, 1535.99999);
    const i = a | 0,
      j = b | 0,
      p = j * size + i,
      u = a - i,
      v = b - j;
    return (
      0.25 *
      ((data[p] * (1 - u) + data[p + 1] * u) * (1 - v) +
        (data[p + size] * (1 - u) + data[p + size + 1] * u) * v)
    );
  }
  function height(x, z) {
    let h = raw(x, z);
    const basinInfo = basin(x, z);
    const rough =
      noise(x * 0.022, z * 0.027) * 4.76 +
      noise(x * 0.061, z * 0.074) * 1.64 +
      noise(x * 0.159, z * 0.16) * 0.43;

    // Exaggerate the break between ironstone risers and wooded benches
    // within the central outcrop. Leave the outer DEM at its original scale.
    const influence = 1 - smooth(1750, 3650, Math.hypot(x, z));
    const terrace = h + 1.75 * rough;
    h +=
      rough * 0.73 +
      influence *
        smooth(10, 56, h) *
        (7.1 * Math.tanh(4 * Math.sin(0.132 * terrace + z * 0.006)) +
          2.1 * noise(x * 0.14, h * 0.18));
    if (basinInfo) {
      const { y, gap } = basinInfo;
      const bed = y - 3.4 + 0.18 * rough + smooth(-6, 5, gap) * 4.84 + Math.max(0, gap) * 0.18;
      h += (bed - h) * (1 - smooth(5, 51, gap));
    }
    // Foundation of Yangyuan Stone. The slender pinnacle and the higher,
    // forested shoulder behind it are authored as independent rock meshes.
    const foot = Math.hypot(x + 312, z + 1481);
    if (foot < 69) h += (44.87 + rough * 0.34 - h) * (1 - smooth(14, 69, foot));
    const q = near(x, z);
    if (q && q.style !== 'bridge') {
      if (q.style === 'climb') {
        const e = q.d - q.width;
        const shelf = smooth(3.2, 7, e) * (1 - smooth(15, 32, e));
        h += shelf * (Math.min(1, Math.abs(q.y - h) / 14) * (0.55 * (q.y - h)) + rough * 0.512);
      }
      const gap = q.d - q.width;
      const bank = q.style === 'climb' ? 16 : 22;
      const top = q.y - 0.89;
      const local = Math.max(q.y - 1.16, Math.min(h, top));
      h += (local - h) * (1 - smooth(3.1, bank, gap));
    }
    for (const [u, v, w, a, b] of flats) {
      const dist = Math.max(Math.abs(x - u) - a, Math.abs(z - w) - b);
      if (dist < 10)
        h += (Math.min(v - 0.85, Math.max(h, v - 1.93)) - h) * (1 - smooth(0.5, 10, dist));
    }
    if (q?.style === 'bridge' && q.d < q.width + 4) h = Math.min(h, q.y - 1.8);
    return h;
  }
  return { height, raw };
}
import { near, flats } from './route.js';
import { basin } from './river.js';
