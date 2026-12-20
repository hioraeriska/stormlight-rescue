// The rescue coast: harbor, town, canyon, lake, fireline and runway.
// Features are seeded once so every flight crosses the same recognisable world.
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export const LANDMARKS = [
  { kind: 'lighthouse', x: -180, y: 980, label: 'Lighthouse', size: 64 },
  { kind: 'crane', x: 720, y: 1680, label: 'Harbor Cranes', size: 58 },
  { kind: 'boat', x: 1150, y: 1500, label: 'Kestrel', size: 46 },
  { kind: 'ship', x: 1500, y: 2900, label: 'Brine', size: 84 },
  { kind: 'shrine', x: -2050, y: 2750, label: 'Waterfall Shrine', size: 56 },
  { kind: 'lake', x: 800, y: 2100, label: 'Mirror Lake', size: 430 },
  { kind: 'runway', x: 0, y: 650, label: 'Runway 27', size: 620 },
  { kind: 'town', x: -420, y: 2750, label: 'Ember Town', size: 300 },
];

export function buildWorld() {
  const rnd = seeded(20261221);
  const features = [];
  // Pine forest belts, denser near the fireline.
  for (let i = 0; i < 520; i++) {
    const x = -3600 + rnd() * 7200, y = -600 + rnd() * 5600;
    if (Math.hypot(x - 800, y - 2100) < 520) continue; // keep the lake clear
    if (Math.abs(x) < 260 && y > -200 && y < 1500) continue; // runway corridor
    features.push({ kind: 'pine', x, y, size: 16 + rnd() * 22, tone: rnd() });
  }
  // Harbor town: lit houses, warehouses, a church tower.
  for (let i = 0; i < 130; i++) {
    const a = rnd() * Math.PI * 2, r = 120 + rnd() * 620;
    features.push({ kind: 'house', x: -520 + Math.cos(a) * r, y: 1250 + Math.sin(a) * r * 0.72,
      size: 26 + rnd() * 34, tone: rnd(), lit: rnd() > 0.35 });
  }
  for (let i = 0; i < 46; i++) {
    features.push({ kind: 'house', x: -760 + rnd() * 720, y: 2520 + rnd() * 480,
      size: 24 + rnd() * 30, tone: rnd(), lit: true });
  }
  features.push({ kind: 'tower', x: -520, y: 1300, size: 92, tone: 0.5 });
  // Boats and harbor clutter.
  for (let i = 0; i < 42; i++) {
    features.push({ kind: 'boat', x: 500 + rnd() * 2100, y: 500 + rnd() * 2600,
      size: 22 + rnd() * 30, tone: rnd() });
  }
  // Canyon mesas west, ridge peaks north.
  for (let i = 0; i < 26; i++) {
    features.push({ kind: 'mesa', x: -3000 + rnd() * 1500, y: 1500 + rnd() * 3000,
      size: 260 + rnd() * 420, tone: rnd() });
  }
  for (let i = 0; i < 30; i++) {
    features.push({ kind: 'peak', x: -3400 + rnd() * 6800, y: 4300 + rnd() * 1400,
      size: 380 + rnd() * 520, tone: rnd() });
  }
  // Fire front: burning pines with smoke columns (extinguished by drops).
  const fires = [];
  for (let i = 0; i < 64; i++) {
    fires.push({ x: -1050 + rnd() * 1600, y: 2950 + rnd() * 950, size: 20 + rnd() * 30,
      intensity: 0.55 + rnd() * 0.45, phase: rnd() * 9 });
  }
  // Thermals: rising air columns the pilot can ride.
  const thermals = [
    { x: 1700, y: 3200, radius: 460, lift: 9.5 },
    { x: -900, y: 2400, radius: 380, lift: 6.5 },
    { x: 400, y: 3900, radius: 420, lift: 7.5 },
  ];
  // Traffic: two other rescue aircraft flying circuits.
  const traffic = [
    { cx: 900, cy: 2400, radius: 950, phase: 0.4, speed: 0.045, alt: 420, color: '#ffd166' },
    { cx: -1100, cy: 3100, radius: 800, phase: 2.6, speed: -0.038, alt: 520, color: '#8ecae6' },
  ];
  return { features, fires, thermals, traffic };
}

export function terrainHeightAt(x, y) {
  // Smooth hills + canyon walls; used for ground collision and the altimeter.
  const hills = 26 * Math.sin(x / 900) * Math.cos(y / 1100) + 18 * Math.sin((x + y) / 1400);
  const canyon = x < -1250 && y > 1500 && y < 3900 ? 120 : 0;
  const ridge = y > 4300 ? (y - 4300) / 6 : 0;
  const sea = x > 1500 ? -14 : 0;
  return Math.max(-16, 14 + hills + canyon + ridge + sea);
}

export function isOverWater(x, y) {
  return Math.hypot(x - 800, y - 2100) < 460 || x > 1650;
}
