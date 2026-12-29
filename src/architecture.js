import { flats } from './route.js';
import { sides } from './geometry.js';
export function architecture(g, m, random, obstacles) {
  const { at, box, pillar, tube, sheet, oval, panel, flush } = g;
  function hall(name, x, y, z, angle, scale = 1, grey = false) {
    const w = 3.65,
      d = 2.75,
      h = 3.42;
    const brick = grey ? m.paving[1] : m.plaster;
    at(
      x,
      y,
      z,
      angle,
      () => {
        box(m.base, 0, 0.02, 0, 8.5, 0.38, 6.78);
        box(m.stoneRail, 0, 0.24, 0, 8.63, 0.14, 6.97);
        box(brick, 0, 1.85, -0.24, 7.24, 3.13, 4.86);
        // Timberwork facing the cliff.
        box(m.timber, 0, 3.08, -2.78, 7.56, 0.37, 0.29);
        box(m.frame, 0, 0.52, -2.75, 7.54, 0.31, 0.19);
        for (let bay = -3; bay <= 3; bay++) {
          const x = bay * 0.969;
          box(m.frame, x, 2.15, -2.746, 0.81, 1.21, 0.149);
          box(m.glass, x, 2.14, -2.827, 0.685, 1.021, 0.028);
          for (let j = -2; j <= 2; j++)
            box(m.timber, x + j * 0.125, 2.13, -2.871, 0.024, 1.045, 0.059);
          for (let j = -3; j <= 3; j++)
            box(m.timber, x, 2.13 + j * 0.143, -2.86, 0.699, 0.026, 0.033);
          box(m.timber, x, 1.51, -2.84, 0.801, 0.162, 0.17);
          for (const sign of [-1, 1])
            if (sign > 0 || bay === -3) {
              const a = x + sign * 0.486;
              box(m.frame, a, 1.89, -2.813, 0.119, 3.132, 0.173);
              for (let j = 0; j < 3; j++)
                box(
                  m.timber,
                  a,
                  3.06 + j * 0.144,
                  -2.85 - j * 0.118,
                  0.232 + j * 0.1,
                  0.114,
                  0.42 + j * 0.27,
                );
            }
        }
        for (let i = 0; i < 27; i++) {
          const x = (i - 13) * 0.277;
          tube(
            m.frame,
            [
              [x, 3.12, -2.66],
              [x, 3.395, -3.79],
            ],
            0.069,
            5,
          );
        }
        for (const s of sides) {
          at(s * 3.65, 0, -0.15, (s * Math.PI) / 2, () => {
            box(brick, 0, 1.91, 0, 5.82, 3.22, 0.25);
            box(m.timber, 0, 0.54, 0.131, 5.86, 0.161, 0.06);
            for (const d of [-2.61, -1.31, 0, 1.31, 2.61])
              box(m.frame, d, 1.924, 0.126, 0.098, 3.09, 0.133);
            for (const d of [-0.666, 0.666]) box(m.frame, d, 2.06, 0.146, 0.67, 0.919, 0.071);
            if (grey)
              for (let j = 0; j < 12; j++)
                for (let k = 0; k < 10; k++)
                  box(
                    m.paving[Math.floor(4 * random())],
                    -2.58 + k * 0.551 + (j % 2) * 0.244,
                    0.44 + j * 0.254,
                    0.133,
                    0.54,
                    0.239,
                    0.041,
                  );
            for (const t of sides) {
              box(brick, 0, 4.18, 0, 0.41, 1.69, 0.27);
              for (let i = 0; i < 4; i++)
                box(
                  m.paving[2],
                  t * (1.46 - i * 0.17),
                  3.66 + 0.43 * i,
                  0,
                  2.96 - i * 0.66,
                  0.52,
                  0.29,
                );
              tube(
                m.cap,
                [
                  [t * 3, 3.6, 0],
                  [t * 1.21, 4.28, 0],
                  [0, 5.21, 0],
                ],
                0.154,
                8,
              );
            }
          });
          for (let i = 0; i < 4; i++) {
            const X = s * (0.51 + i * 0.84);
            box(m.timber, X, 1.78, 2.225, 0.818, 2.85, 0.18);
            box(m.shade, X, 2.07, 2.33, 0.641, 1.62, 0.04);
            for (let k = -2; k <= 2; k++) box(m.frame, X + k * 0.118, 2.07, 2.36, 0.03, 1.6, 0.047);
            for (let k = -5; k <= 5; k++)
              box(m.timber, X, 2.07 + k * 0.138, 2.389, 0.64, 0.03, 0.033);
            box(m.frame, X, 0.86, 2.34, 0.64, 0.57, 0.06);
            if (!i) oval(m.brass, 0.211 * s, 1.34, 2.4, 0.067, 0.067, 0.054);
          }
          for (let i = 0; i < 2; i++) {
            const X = s * (i ? 3.41 : 1.65);
            pillar(grey ? m.paving[3] : m.timber, X, 1.91, 2.79, 0.128, 0.114, 3.19, 12);
            pillar(m.base, X, 0.46, 2.79, 0.19, 0.145, 0.31);
            for (let j = 0; j < 3; j++)
              box(m.timber, X, 3.08 + j * 0.16, 2.79, 0.46 + 0.29 * j, 0.114, 0.56 + 0.13 * j);
          }
          const W = grey ? 3.81 : 4.42,
            D = grey ? 3.42 : 3.85;
          function roof(u, v) {
            const end = Math.abs(u * 2 - 1),
              X = (u * 2 - 1) * (W - 0.13 * (1 - v));
            return [
              X,
              h + 0.18 + 1.66 * (1 - v) ** 1.55 + (0.16 + 0.35 * v) * end ** 6 * v,
              s * D * v,
            ];
          }
          sheet(m.tile, 34, 13, roof, 5, 2);
          for (let i = 0; i <= 44; i++) {
            const line = Array.from({ length: 10 }, (_, j) => roof(i / 44, j / 9));
            tube(i % 3 ? m.cap : m.tile, line, 0.053, 6);
            const [a, b, c] = line.at(-1);
            at(a, b, c, s === 1 ? 0 : Math.PI, () =>
              oval(m.cap, 0, -0.046, 0, 0.068, 0.075, 0.038, 0, 6, 4),
            );
          }
          tube(
            m.cap,
            Array.from({ length: 25 }, (_, i) => roof(i / 24, 1)),
            0.093,
            7,
          );
          const end = W * s;
          tube(
            m.cap,
            [
              [0, 5.24, 0],
              [end * 0.78, 5.24, 0],
              [end * 0.97, 5.34, 0],
              [end, 5.57, 0],
              [end * 0.97, 5.68, 0],
            ],
            [0.135, 0.134, 0.125, 0.111, 0.069],
            8,
            2,
          );
          for (const side of sides) {
            const line = Array.from({ length: 10 }, (_, j) => roof(side > 0 ? 1 : 0, j / 9));
            tube(m.paving[3], line, 0.12, 8);
            const [a, b, c] = line.at(-1);
            tube(
              m.cap,
              [
                [a, b, c],
                [a + 0.155 * side, b + 0.134, c + 0.096 * s],
                [a + 0.19 * side, b + 0.33, c + 0.19 * s],
              ],
              [0.104, 0.083, 0.05],
              7,
            );
          }
        }
        // Bronze ridge terminals and paired upturned hips on the main shrine.
        if (scale > 1.1) {
          for (const s of sides) {
            tube(
              m.brass,
              [
                [4 * s, 5.27, 0],
                [4.27 * s, 5.53, 0],
                [4.12 * s, 5.87, 0],
                [4.35 * s, 6.05, 0],
              ],
              [0.13, 0.105, 0.066, 0.01],
              8,
              2,
            );
            for (const u of sides) {
              tube(
                m.brass,
                [
                  [4.25 * s, 4.11, u * 3.84],
                  [4.54 * s, 4.41, u * 4.03],
                  [4.68 * s, 4.82, u * 4.16],
                ],
                [0.113, 0.077, 0.012],
                6,
                2,
              );
              for (let i = 0; i < 4; i++)
                oval(
                  m.brass,
                  4.36 * s,
                  3.924 + (0.3 - i * 0.1) ** 2 * 2.3,
                  u * (3.41 - 0.48 * i),
                  0.087,
                  0.16,
                  0.116,
                );
            }
          }
          pillar(m.brass, 0, 5.39, 0, 0.28, 0.135, 0.32, 14);
          oval(m.brass, 0, 5.64, 0, 0.222, 0.223, 0.222);
          pillar(m.brass, 0, 5.94, 0, 0.118, 0.01, 0.48, 12);
        }
        box(m.timber, 0, 3.014, 2.86, 7.44, 0.27, 0.24);
        box(m.frame, 0, 2.993, 3.032, 2.01, 0.62, 0.15);
        panel(m.lettering(name, 'plaque'), 0, 2.995, 3.12, 1.91, 0.566);
        for (let i = 0; i < 2; i++)
          box(m.paving[1], 0, 0.086 + 0.124 * i, 3.96 - 0.31 * i, 2.91, 0.165, 0.37);
      },
      scale,
    );
    flush(name);
    const W = scale * 4.4,
      D = scale * 4.15;
    obstacles.push([x - W, z - D, x + W, z + D, y + 5.68 * scale]);
  }

  for (const [x, y, z, a, b] of flats) {
    box(m.base, x, y - 3.62, z, 2 * a, 6.98, 2 * b);
    for (const s of sides) {
      for (let k = -a + 0.6; k < a; k += 1.24)
        box(m.paving[Math.floor(random() * 4)], x + k, y - 0.46, z + s * b, 1.22, 0.61, 0.13);
      for (let k = -b + 0.6; k < b; k += 1.24)
        box(m.paving[Math.floor(random() * 4)], x + s * a, y - 0.47, z + k, 0.13, 0.61, 1.22);
    }
    box(m.paving[1], x, y - 0.129, z, 2 * a + 0.07, 0.18, 2 * b + 0.07);
  }
  flush('丹霞诸台');
  function sanctuary(name, x, y, z, dir, s) {
    box(m.base, x, y - 8, z, 32, 15.84, 15);
    box(m.paving[2], x, y - 0.134, z, 32.14, 0.19, 15.24);
    for (let i = -8; i <= 8; i++)
      box(m.paving[(i + 8) % 4], x + i * 1.82, y - 1, z + dir * 7.51, 1.807, 1.78, 0.21);
    hall(name, x, y, z, dir === 1 ? 0 : Math.PI, s);
    for (const sign of sides) {
      hall(
        sign > 0 ? '东厢' : '西厢',
        x + sign * 11.25,
        y,
        z + 0.46 * dir,
        dir === 1 ? 0 : Math.PI,
        0.97,
        true,
      );
      at(x + sign * 6.79, y, z + dir * 5.48, 0, () => {
        pillar(m.stoneRail, 0, 0.33, 0, 0.44, 0.32, 0.78, 8);
        pillar(m.base, 0, 1.02, 0, 0.147, 0.102, 0.91);
        pillar(m.paving[0], 0, 1.53, 0, 0.394, 0.344, 0.17, 8);
        box(m.brass, 0, 1.81, 0, 0.38, 0.49, 0.38);
        pillar(m.tile, 0, 2.16, 0, 0.6, 0.12, 0.34, 6);
        oval(m.brass, 0, 2.39, 0, 0.077, 0.136, 0.077);
      });
    }
    flush(name);
  }
  sanctuary('锦石岩寺', 444, 68, -58.9, 1, 1.48);
  sanctuary('别传禅寺', 457, 137, 69.4, -1, 1.54);
  function pavilion(name, x, y, z, r, n = 6, layers = 1) {
    at(x, y, z, 0, () => {
      for (let k = 0; k < n; k++) {
        const angle = (2 * Math.PI * k) / n;
        const s = Math.sin(Math.PI / n),
          c = Math.cos(Math.PI / n);
        at(0, 0, 0, angle, () => {
          const a = r * s,
            b = r * c;
          pillar(m.stoneRail, a, 0.16, b, 0.225, 0.18, 0.37, 10);
          pillar(m.lacquer, a, 1.83, b, 0.152, 0.135, 3.14, 14);
          for (let i = 0; i < 3; i++)
            box(m.timber, a, 3.05 + i * 0.157, b, 0.38 + i * 0.22, 0.138, 0.49 + i * 0.196);
          box(m.frame, 0, 3.24, b, 2 * a, 0.31, 0.184);
          for (let j = 0; j < layers; j++) {
            const base = 3.26 + j * 1.41;
            const R = r + 1.1 - 0.91 * j;
            const top = j === layers - 1;
            const roof = (u, v) => {
              const d = top ? R * v : R * (0.56 + 0.44 * v),
                t = 2 * u - 1;
              return [
                d * s * t,
                base + (top ? 2.23 : 1.23) * (1 - v) ** 1.74 + 0.66 * v * v * t ** 6,
                d * c,
              ];
            };
            sheet(m.tile, 24, 12, roof, 4, 3);
            for (let i = 0; i <= 22; i++)
              tube(
                i === 22 ? m.brass : m.cap,
                Array.from({ length: 9 }, (_, h) => roof(i / 22, h / 8)),
                i === 22 ? 0.091 : 0.039,
                5,
              );
            tube(
              m.tile,
              Array.from({ length: 23 }, (_, i) => roof(i / 22, 1)),
              0.065,
              5,
            );
            const [X, Y, Z] = roof(1, 1);
            tube(
              m.brass,
              [
                [X, Y, Z],
                [X + 0.11, Y + 0.14, Z + 0.18],
                [X + 0.134, Y + 0.4, Z + 0.23],
              ],
              [0.11, 0.074, 0.018],
              6,
            );
            if (!top) box(m.timber, 0, 4.49, 0.59 * R * c, 0.59 * 2 * R * s, 0.52, 0.26);
          }
          if (!k) {
            box(m.frame, 0, 2.94, b + 0.13, 1.84, 0.55, 0.128);
            panel(m.lettering(name, 'plaque'), 0, 2.94, b + 0.2, 1.75, 0.51);
          }
        });
      }
      const h = 5.45 + 1.41 * (layers - 1);
      pillar(m.brass, 0, h + 0.28, 0, 0.137, 0.016, 0.77);
      oval(m.brass, 0, h + 0.22, 0, 0.19, 0.24, 0.19);
    });
    flush(name);
  }
  pavilion('观日亭', 461, 251, 306.8, 3.58, 8, 2);
  pavilion('嘉遁亭', -446, 117, -1494, 2.96, 8);
  pavilion('韶音台', 1050.9, 211, 43, 2.62);
  pavilion('九龙亭', 57, 16, 755.1, 2.96);
  function gateway(name, x, y, z, angle) {
    at(x, y, z, angle, () => {
      for (const sign of sides) {
        box(m.base, sign * 3.03, 2.1, 0, 1.35, 4.21, 1.41);
        for (let k = 0; k < 14; k++)
          box(m.paving[k % 4], sign * 3.03, 0.15 + k * 0.3, 0, k % 2 ? 1.47 : 1.46, 0.28, 1.54);
      }
      box(m.base, 0, 4.31, 0, 7.92, 1.16, 1.71);
      for (const sign of sides) {
        at(0, 0, 0, sign > 0 ? 0 : Math.PI, () => {
          box(m.frame, 0, 4.21, 0.93, 2.94, 0.89, 0.18);
          panel(m.lettering(name, 'plaque'), 0, 4.21, 1.036, 2.78, 0.806);
          const roof = (u, v) => [
            (u - 0.5) * 9.48,
            4.96 + 1.14 * (1 - v) ** 1.41 + 0.46 * (2 * u - 1) ** 6 * v,
            1.84 * v,
          ];
          sheet(m.tile, 28, 8, roof);
          for (let k = 0; k <= 42; k++)
            tube(
              m.cap,
              Array.from({ length: 7 }, (_, i) => roof(k / 42, i / 6)),
              0.062,
              6,
            );
        });
      }
      box(m.cap, 0, 6.12, 0, 9.68, 0.19, 0.33);
    });
    flush(name);
  }
  gateway('长老峰', 542, 10, -347, 0.13);
  gateway('阳元山', 137, 9, -1603, -1.02);
  gateway('细美寨', -554, 130, -1457, -1.16);
  at(783, 11, -955, Math.PI, () => {
    box(m.base, 0, -4, 0, 36, 7.86, 22);
    box(m.weathered, 0, 4.11, 0, 34, 8.62, 19);
    for (const s of sides) {
      box(m.glass, 0, 3.05, s * 9.62, 27, 5.64, 0.26);
      for (let i = -8; i <= 8; i++) box(m.timber, 1.64 * i, 3.1, 9.85, 0.22, 6.02, 0.58);
      box(m.base, 0, 6.09, s * 10, 32, 0.37, 3);
      for (let k = 0; k < 5; k++)
        box(m.edge, 0, 8.56 + 0.28 * k, 0, 35 - k * 3.82, 0.3, 19.9 - 1.79 * k);
    }
    panel(m.lettering('丹霞山博物馆', 'plaque'), 0, 7.24, 9.87, 11.9, 1.64);
  });
  flush('丹霞山博物馆');
  // The bridge is above the shipping channel. Only the piers reach the water.
  box(m.stoneRail, 508.5, -6.51, -1500, 319, 0.57, 9.94);
  for (const s of sides) {
    box(m.base, 508.5, -7, -1500 + 3.06 * s, 319, 0.87, 0.86);
    for (let i = 0; i < 11; i++) {
      const x = 350 + 30 * i;
      pillar(m.paving[1], x, -15.5, -1500 + 3 * s, 1.47, 1.18, 15.96, 14);
      box(m.stoneRail, x, -7.78, -1500, 5.1, 1.11, 9.21);
    }
    for (let i = 0; i < 14; i++) {
      at(360 + 23 * i, -6, -1500 + s * 4.67, 0, () => {
        pillar(m.iron, 0, 1.66, 0, 0.084, 0.054, 3.45);
        pillar(m.iron, 0, 0.39, 0, 0.229, 0.143, 0.78);
        for (const f of sides) {
          tube(
            m.iron,
            [
              [0, 2.98, 0],
              [f * 0.34, 3.24, 0],
              [f * 0.44, 3.5, 0],
            ],
            0.053,
            7,
            3,
          );
          pillar(m.plaster, f * 0.44, 3.68, 0, 0.12, 0.175, 0.43, 6);
          pillar(m.iron, f * 0.44, 3.97, 0, 0.253, 0.011, 0.202, 6);
        }
      });
    }
  }
  flush('阳元山桥');
  for (const [x, y, z] of [
    [653, -8, -1642],
    [249, 15, 801],
    [467, 12, 1037],
  ]) {
    for (let k = -10; k <= 10; k++) box(m.timber, x + k * 0.39, y - 0.14, z, 0.368, 0.19, 9.58);
    for (const s of sides)
      for (const u of sides)
        pillar(m.frame, x + s * 3.88, y - 5.64, z + u * 4.21, 0.236, 0.225, 11.1);
  }
  flush('登船栈台');
}
