/**
 * Builds the (fixed) layout of the city scene in the Snapshot section.
 * The scene is drawn in a 1200 x 300 SVG viewBox:
 *   - buildings stand on y = 240, with a grid of windows
 *   - a quay strip at y = 238–245, the sea below it
 *   - 5 container ships, 5 rooftop cranes, 6 planes
 *
 * A seeded pseudo-random generator keeps the skyline identical on every load.
 * The order of the random calls matters: it is part of the design.
 */

const SCENE_WIDTH = 1200;
const GROUND_Y = 240;

/** Linear congruential generator, seeded with 7. Returns numbers in [0, 1). */
function createRandom(seed = 7) {
  let state = seed;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

function buildBuildingsAndWindows() {
  const random = createRandom();
  const buildings = [];
  const windows = [];
  let x = 0;

  while (x < SCENE_WIDTH) {
    const width = 40 + random() * 70;
    const height = 60 + random() * 150;
    const y = GROUND_Y - height;
    const color = random() > 0.5 ? '#4f6680' : '#627a94';
    buildings.push({ x, y, width, height, color });

    for (let wy = y + 10; wy < 232; wy += 14) {
      for (let wx = x + 7; wx < x + width - 10; wx += 12) {
        // `threshold` decides when the window lights up: it is lit while
        // threshold < (share of peak electricity) x 0.85.
        windows.push({ x: Number(wx.toFixed(1)), y: wy, threshold: Number(random().toFixed(3)) });
      }
    }
    x += width + 2 + random() * 6;
  }
  return { buildings, windows };
}

/** Picks 5 tall, wide buildings spread across the skyline to carry the cranes. */
function pickCraneBuildings(buildings) {
  const candidates = buildings.filter((b) => b.width >= 50 && b.height >= 100);
  const used = new Set();
  const picked = [];

  for (const targetX of [90, 330, 560, 780, 980]) {
    let best = null;
    candidates.forEach((building, index) => {
      if (used.has(index)) return;
      const distance = Math.abs(building.x + building.width / 2 - targetX);
      if (!best || distance < best.distance) best = { distance, index };
    });
    if (best) {
      used.add(best.index);
      picked.push(candidates[best.index]);
    }
  }
  return picked;
}

/** Ships: back row smaller, front row larger. [x, y, scale] */
const SHIP_POSITIONS = [
  [690, 262, 0.7],
  [900, 264, 0.62],
  [250, 263, 0.66],
  [1010, 286, 0.95],
  [470, 288, 0.9],
];

export const CONTAINER_COLORS = ['#e65100', '#0c9fc1', '#d9a21b', '#c62828', '#1b8a4e'];

/** Light ripples on the sea. */
const RIPPLES = Array.from({ length: 14 }, (_, k) => ({
  x: (k * 89) % SCENE_WIDTH,
  y: 255 + ((k * 13) % 40),
  width: 30 + ((k * 17) % 40),
}));

/** Six planes, each with its own speed, start offset and altitude. */
const PLANES = Array.from({ length: 6 }, (_, i) => ({
  durationSeconds: 16 + i * 3,
  delaySeconds: -(i * 4.5),
  y: 30 + ((i * 37) % 70),
}));

export function buildCityLayout() {
  const { buildings, windows } = buildBuildingsAndWindows();
  return {
    buildings,
    windows,
    cranes: pickCraneBuildings(buildings),
    ships: SHIP_POSITIONS.map(([x, y, scale]) => ({ x, y, scale })),
    ripples: RIPPLES,
    planes: PLANES,
  };
}
