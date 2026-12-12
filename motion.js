/* Motion curves and orbit and arc routines adapted from
 * https://github.com/LBEILC/RhineLabUI
 * src/boot-tracks.ts · src/boot-orbit-tracks.ts · src/boot.ts
 * Adapted for a standalone animated reading background.
 *
MIT License

Copyright (c) 2026 LBEILC

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
(() => {
'use strict';
function track(keys, frame) {
  if (frame <= keys[0][0]) return keys[0][1];
  const last = keys.length - 1;
  if (frame >= keys[last][0]) return keys[last][1];
  const slope = (i) =>
    (keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]);
  const tangent = (i) => {
    if (i === 0) return slope(0);
    if (i === last) return slope(last - 1);
    const a = slope(i - 1),
      b = slope(i);
    if (a * b <= 0) return 0;
    const h0 = keys[i][0] - keys[i - 1][0],
      h1 = keys[i + 1][0] - keys[i][0];
    const w0 = 2 * h1 + h0,
      w1 = h1 + 2 * h0;
    return (w0 + w1) / (w0 / a + w1 / b);
  };
  let i = 0;
  while (frame > keys[i + 1][0]) i++;
  const h = keys[i + 1][0] - keys[i][0],
    p = (frame - keys[i][0]) / h;
  return (
    (2 * p ** 3 - 3 * p ** 2 + 1) * keys[i][1] +
    (p ** 3 - 2 * p ** 2 + p) * h * tangent(i) +
    (-2 * p ** 3 + 3 * p ** 2) * keys[i + 1][1] +
    (p ** 3 - p ** 2) * h * tangent(i + 1)
  );
}


function scanTrack(frame) {
  const value = (keys) => track(keys, frame);
  const rad = Math.PI / 180;
  return {
    radius: value([
      [487, 2000],
      [492, 1540],
      [497, 1095],
      [500, 895.5],
      [505, 650],
      [510, 492],
      [515, 385.5],
      [520, 320.5],
      [524, 287.5],
      [527, 275],
      [530, 270],
      [535, 265.5],
      [540, 262],
      [545, 258],
      [550, 255],
      [555, 252.5],
      [560, 250],
      [568, 246],
    ]),
    whiteRadius: value([
      [487, 1500],
      [492, 1011],
      [493, 955],
      [494, 893],
      [495, 834],
      [496, 783],
      [497, 737],
      [498, 693.5],
      [499, 655],
      [500, 619],
      [505, 470.5],
      [510, 374],
      [515, 310.5],
      [520, 272],
      [524, 253.5],
      [527, 248],
      [530, 246],
      [535, 242],
      [540, 238],
      [545, 235],
      [550, 232.5],
      [555, 230],
      [560, 227.5],
      [568, 224],
    ]),
    outerStart:
      rad *
      value([
        [487, 470],
        [492, 364],
        [497, 276],
        [500, 226],
        [505, 159.75],
        [510, 98.75],
        [515, 49.25],
        [520, 13.25],
        [524, -9],
        [527, -23],
        [530, -36.25],
        [535, -53],
        [540, -66.25],
        [545, -75.75],
        [550, -82.75],
        [560, -89],
        [568, -90],
      ]),
    outerSweep:
      rad *
      value([
        [487, 30],
        [492, 105],
        [497, 170],
        [500, 199],
        [505, 241.5],
        [510, 270.25],
        [515, 295.75],
        [520, 313.25],
        [527, 331],
        [530, 336.75],
        [535, 344.5],
        [540, 350.75],
        [545, 355],
        [550, 358],
        [560, 360],
        [568, 360],
      ]),
    whiteStart:
      rad *
      value([
        [487, -100],
        [492, -30],
        [497, 72],
        [500, 107],
        [505, 140],
        [510, 172],
        [515, 196],
        [520, 213.75],
        [527, 234.5],
        [530, 241],
        [535, 249.75],
        [540, 256.75],
        [545, 262.25],
        [550, 265.75],
        [560, 269.5],
        [568, 270],
      ]),
    whiteSweep:
      rad *
      value([
        [487, 30],
        [492, 105],
        [497, 170],
        [500, 200],
        [505, 241.25],
        [510, 272.75],
        [515, 295.5],
        [520, 313.75],
        [527, 330.5],
        [530, 335.5],
        [535, 343.5],
        [540, 349.5],
        [545, 354],
        [550, 357],
        [560, 360],
        [568, 360],
      ]),
    innerRadius: value([
      [487, 124.5],
      [492, 123],
      [495, 121],
      [500, 117.5],
      [505, 112],
      [510, 107.5],
      [515, 104],
      [520, 101.5],
      [530, 97],
      [540, 94],
      [550, 91.5],
      [560, 90],
      [568, 88.5],
    ]),
    innerStart:
      rad *
      value([
        [487, -20],
        [490, -4.25],
        [492, 14],
        [495, 48.75],
        [497, 69.25],
        [500, 93.25],
        [505, 121.25],
        [510, 141],
        [515, 155.5],
        [520, 166.5],
        [527, 178],
        [530, 181],
        [535, 187.75],
        [540, 192],
        [545, 195.25],
        [550, 197.75],
        [555, 199.75],
        [560, 200.75],
        [568, 201.5],
      ]),
    innerSweep:
      rad *
      value([
        [487, 0],
        [492, 22.5],
        [497, 55.75],
        [500, 70.25],
        [505, 87.25],
        [510, 99],
        [515, 108],
        [520, 115],
        [527, 123.5],
        [530, 127],
        [535, 128],
        [540, 131],
        [550, 134],
        [568, 136],
      ]),
    orbit:
      rad *
      value([
        [487, 70],
        [492, 33],
        [493, 13.2],
        [494, -5.8],
        [495, -24.2],
        [496, -41.4],
        [497, -57.2],
        [498, -71.4],
        [499, -84.2],
        [500, -96],
        [505, -140.8],
        [510, -172.3],
        [515, -195.5],
        [520, -213.5],
        [527, -234],
        [530, -238.8],
        [535, -247.7],
        [540, -254.7],
        [545, -260.1],
        [550, -264],
        [555, -266.9],
        [560, -268.8],
        [568, -270],
      ]),
    orbitRadius: value([
      [487, 270],
      [495, 236],
      [500, 224],
      [505, 214],
      [510, 206],
      [515, 199],
      [520, 193],
      [530, 185],
      [540, 179.5],
      [550, 174.5],
      [560, 171.5],
      [568, 169],
    ]),
    dotRadius: value([
      [487, 0],
      [492, 1],
      [500, 5.6],
      [510, 7],
      [520, 7.8],
      [530, 8],
      [568, 8],
    ]),
    blackCap: value([
      [487, 45],
      [504, 35],
      [510, 20],
      [515, 10],
      [520, 5],
      [525, 2.5],
      [535, 2],
      [550, 0],
      [568, 0],
    ]),
    whiteCap: value([
      [487, 40],
      [492, 30],
      [497, 22],
      [502, 16],
      [507, 10],
      [512, 5],
      [520, 1.5],
      [540, 0],
      [568, 0],
    ]),
  };
}

// Source frames 543–568. Angles are unwrapped: the left arc turns clockwise,
// the right arc counterclockwise. Each grows while its angular speed decays.
// Columns: frame, left x/y, right x/y, radius, left/right start, left/right sweep.
// Early short strokes are manually fitted; longer arcs are measured by
// reference/measure-scan-detail.py. Centers also settle towards y=539.5.
const sides = [
  [543, 827.5, 561, 1091, 518, 38.7, 260, 250, 0, 0],
  [544, 827.5, 561, 1091, 518, 38.7, 260, 250, 3, 3],
  [545, 827.5, 560.5, 1091, 518.5, 38.6, 265, 236, 17, 17],
  [546, 827.5, 559.5, 1091, 519.5, 38.5, 274, 190, 44, 44],
  [547, 827.6, 558.2, 1090.6, 520.8, 38.5, 296, 121, 79, 81],
  [548, 828.06, 556.76, 1090.35, 522.58, 38.38, 332.38, 50.99, 111.73, 113.42],
  [549, 827.84, 555.13, 1090.42, 524.39, 38.34, 367.27, -14.03, 141.56, 145.66],
  [550, 827.89, 553.28, 1090.2, 525.89, 38.44, 396.14, -68.97, 168.88, 172.89],
  [551, 828, 551.68, 1090.21, 527.44, 38.28, 421.62, -113.84, 191.68, 195.3],
  [552, 828.19, 550.24, 1089.94, 528.85, 38.25, 444.24, -152.25, 208.55, 215.7],
  [553, 828.42, 548.83, 1089.7, 530.24, 38.18, 462.76, -184.19, 225.92, 230.73],
  [554, 828.61, 547.64, 1089.53, 531.44, 38.12, 479.15, -212.29, 239.9, 244.63],
  [555, 828.8, 546.47, 1089.37, 532.55, 38.03, 494.23, -237.06, 251.56, 257.75],
  [
    556, 829.06, 545.41, 1089.16, 533.53, 37.91, 508.57, -259.19, 261.49,
    267.63,
  ],
  [557, 829.25, 544.49, 1088.93, 534.52, 37.87, 520.46, -279.2, 271.23, 278.42],
  [558, 829.47, 543.66, 1088.7, 535.37, 37.79, 530.39, -295.86, 280.34, 286.17],
  [559, 829.75, 542.88, 1088.46, 536.12, 37.72, 541.33, -312.5, 287.17, 295.12],
  [
    560, 829.95, 542.16, 1088.26, 536.88, 37.65, 549.47, -326.37, 295.98,
    301.16,
  ],
  [
    561, 830.16, 541.63, 1088.02, 537.41, 37.57, 557.82, -338.78, 302.29,
    307.52,
  ],
  [562, 830.33, 541.08, 1087.81, 537.94, 37.52, 565.1, -350.74, 307.99, 312.58],
  [
    563, 830.59, 540.65, 1087.61, 538.36, 37.43, 571.89, -362.08, 313.78,
    319.28,
  ],
  [
    564, 830.83, 540.28, 1087.38, 538.74, 37.37, 578.93, -371.93, 316.97,
    323.53,
  ],
  [
    565, 831.04, 539.97, 1087.14, 539.04, 37.35, 583.85, -380.51, 322.27,
    327.78,
  ],
  [
    566, 831.25, 539.74, 1086.93, 539.28, 37.27, 589.84, -388.93, 325.61,
    331.62,
  ],
  [567, 831.48, 539.56, 1086.73, 539.4, 37.19, 594, -396.5, 330.93, 335.92],
  [568, 831.61, 539.51, 1086.55, 539.48, 37.15, 599.44, -403.94, 332.25, 338.7],
];
const columns = Array.from({ length: 9 }, (_, i) =>
  sides.map((row) => [row[0], row[i + 1]]),
);
const orbit = [
  [548, 926.33, 554.33],
  [551, 944.38, 572.15],
  [553, 954.92, 575.05],
  [555, 963, 575],
  [558, 971.63, 572.85],
  [561, 977.53, 569.78],
  [564, 981.5, 566.86],
  [568, 984.71, 563.5],
];
const orbitAngle = orbit.map(
  ([f, x, y]) => [f, Math.atan2(y - 539.5, x - 959.5)],
);
const orbitRadius = orbit.map(
  ([f, x, y]) => [f, Math.hypot(x - 959.5, y - 539.5)],
);
const dotGrowth = [
  [-1, 0],
  [0, 0.8],
  [1, 1.7],
  [2, 2.35],
  [3, 2.85],
  [4, 3.15],
  [5, 3.45],
  [7, 3.8],
  [10, 4.1],
  [15, 4.25],
  [20, 4.25],
];

function scanOrbitTrack(frame) {
  const values = columns.map((keys) => track(keys, frame));
  const [lx, ly, rx, ry, radius, leftStart, rightStart, leftSweep, rightSweep] =
    values;
  const angle = track(orbitAngle, frame),
    distance = track(orbitRadius, frame);
  const sourceFrame = Math.floor(frame + 0.00001);
  // Large core flashes are editorial cuts. The small core then grows gently
  // as six satellites appear in three-frame steps, with continuing orbit phase.
  const flash = [546, 547, 549, 550].includes(sourceFrame);
  const coreRadius = flash
    ? track(
        [
          [546, 42.93],
          [550, 42.43],
        ],
        frame,
      )
    : track(
        [
          [545, 0],
          [548, 7.96],
          [551, 9.89],
          [553, 10.63],
          [555, 11.08],
          [559, 11.45],
          [564, 11.45],
          [568, 11.27],
        ],
        frame,
      );
  return {
    sides: [
      {
        x: lx,
        y: ly,
        radius,
        start: (leftStart * Math.PI) / 180,
        sweep: (leftSweep * Math.PI) / 180,
      },
      {
        x: rx,
        y: ry,
        radius,
        start: (rightStart * Math.PI) / 180,
        sweep: (rightSweep * Math.PI) / 180,
      },
    ],
    sideVisible: frame >= 544,
    coreRadius,
    satellites: Array.from({ length: 6 }, (_, i) => {
      const phase = angle + (i * Math.PI) / 3;
      return {
        x: 959.5 + Math.cos(phase) * distance,
        y: 539.5 + Math.sin(phase) * distance,
        radius: track(dotGrowth, frame - 548 - i * 3),
      };
    }),
  };
}

const arc = (r, start, sweep, x = 960, y = 540) => {
  const point = (a) => `${x + Math.cos(a) * r},${y + Math.sin(a) * r}`;
  if (sweep >= Math.PI * 1.999)
    return `M${point(start)}A${r},${r} 0 1 1 ${point(start + Math.PI)}A${r},${r} 0 1 1 ${point(start + Math.PI * 2)}`;
  return `M${point(start)}A${r},${r} 0 ${sweep > Math.PI ? 1 : 0} 1 ${point(start + sweep)}`;
};


window.Motion={arc,scanTrack,scanOrbitTrack};
})();
