// Campaign data: three acts, nine sorties, three aircraft refits.
// Each sortie is a chain of objectives; types are interpreted by missions.js.
export const TUNING = {
  stallBaseKmh: 92,          // clean stall speed; payload and bank raise it
  maxSpeedKmh: 330,
  cruiseKmh: 215,
  turnRateDeg: 42,           // at full bank, scaled by speed
  climbRateMs: 17,
  fuelBurnPerMin: 3.4,
  scoopRatePerSec: 26,       // water tank fill while skimming the lake
  worldRadiusM: 5200,
};

export const REFITS = [
  { name: 'Harbor Floats', detail: 'Wide floats, gentle stall, winch fitted', stallDelta: -8, tank: 0, hull: 100 },
  { name: 'Fireline Tank', detail: '2,400 L belly tank — heavy when full', stallDelta: 6, tank: 100, hull: 115 },
  { name: 'Storm Kit', detail: 'De-ice boots, radar, landing lights, reinforced hull', stallDelta: 2, tank: 100, hull: 140 },
];

export const ACTS = [
  { name: 'Act I · Dawn Harbor', sky: ['#2b3a7a', '#e88ca0', '#ffd9a0'], ground: ['#2e7d6b', '#1f5c50'], sea: '#2a7fa8', sun: '#fff3c4', fog: 'rgba(255,205,170,0.16)' },
  { name: 'Act II · The Fireline', sky: ['#3a6ea8', '#9fd0e8', '#f6e3b4'], ground: ['#7a8a3d', '#55662c'], sea: '#3d9db8', sun: '#fffbe8', fog: 'rgba(240,220,180,0.12)' },
  { name: 'Act III · Stormlight', sky: ['#05081f', '#12204d', '#1d3a5f'], ground: ['#16324a', '#0e2438'], sea: '#123a5c', sun: '#e8f4ff', fog: 'rgba(90,160,220,0.14)' },
];

// Objective fields: type, label, x/y (metres, north = +y), alt band, radius.
export const SORTIES = [
  { act: 0, title: 'Harbor Takeoff', brief: 'Climb out over the harbor and thread the lighthouse gates', objectives: [
    { type: 'gate', label: 'Lighthouse Gate', x: 0, y: 900, alt: 140, radius: 190 },
    { type: 'gate', label: 'Crane Gate', x: 650, y: 1750, alt: 210, radius: 190 },
    { type: 'gate', label: 'Breakwater Gate', x: -350, y: 2600, alt: 260, radius: 200 } ] },
  { act: 0, title: 'Boat Rescue', brief: 'Winch the crew off the fishing boat — slow, low, steady', objectives: [
    { type: 'rescue', label: 'Fishing Boat Kestrel', x: 1150, y: 1500, alt: 60, radius: 260 },
    { type: 'gate', label: 'Harbor Return Gate', x: 300, y: 700, alt: 180, radius: 210 } ] },
  { act: 0, title: 'Canyon Photo Run', brief: 'Low through the canyon, photograph the waterfall shrine', objectives: [
    { type: 'gate', label: 'Canyon Mouth', x: -1400, y: 1900, alt: 170, radius: 190 },
    { type: 'photo', label: 'Waterfall Shrine', x: -2050, y: 2750, alt: 150, radius: 300 },
    { type: 'gate', label: 'Canyon Exit', x: -1200, y: 3600, alt: 300, radius: 210 } ] },
  { act: 1, title: 'Scoop the Lake', brief: 'Skim the lake to fill the belly tank — drag will bite', objectives: [
    { type: 'scoop', label: 'Mirror Lake', x: 800, y: 2100, alt: 35, radius: 420 },
    { type: 'gate', label: 'Ridge Gate', x: 150, y: 3050, alt: 320, radius: 210 } ] },
  { act: 1, title: 'Fireline Drops', brief: 'Three drops on the fire front. Refill at the lake between runs', objectives: [
    { type: 'drop', label: 'Fire Front West', x: -650, y: 3300, alt: 190, radius: 340 },
    { type: 'scoop', label: 'Mirror Lake Refill', x: 800, y: 2100, alt: 35, radius: 420 },
    { type: 'drop', label: 'Fire Front East', x: 250, y: 3750, alt: 190, radius: 340 },
    { type: 'drop', label: 'Town Edge Save', x: -150, y: 2900, alt: 170, radius: 340 } ] },
  { act: 1, title: 'Ride the Thermal', brief: 'Engine idle — climb in the thermal to clear the ridge', objectives: [
    { type: 'thermal', label: 'Sun Thermal', x: 1700, y: 3200, alt: 620, radius: 460 },
    { type: 'gate', label: 'Summit Gate', x: 900, y: 4200, alt: 640, radius: 230 } ] },
  { act: 2, title: 'Aurora Gates', brief: 'Night gates under the aurora — trust the instruments', objectives: [
    { type: 'gate', label: 'Aurora Gate One', x: -500, y: 1500, alt: 340, radius: 220 },
    { type: 'gate', label: 'Aurora Gate Two', x: 600, y: 2500, alt: 430, radius: 220 },
    { type: 'gate', label: 'Aurora Gate Three', x: -200, y: 3500, alt: 380, radius: 230 } ] },
  { act: 2, title: 'Storm Ship Rescue', brief: 'Winch rescue in a gale — wind will push you off station', objectives: [
    { type: 'rescue', label: 'Cargo Ship Brine', x: 1500, y: 2900, alt: 70, radius: 300 },
    { type: 'gate', label: 'Storm Exit Gate', x: 500, y: 1900, alt: 300, radius: 230 } ] },
  { act: 2, title: 'Bring Her Home', brief: 'Gear down, flaps out, land on Runway 27 and roll to a stop', objectives: [
    { type: 'gate', label: 'Final Approach Fix', x: 0, y: 2100, alt: 260, radius: 240 },
    { type: 'land', label: 'Runway 27', x: 0, y: 650, alt: 0, radius: 260 } ] },
];

export const MEDALS = [
  { score: 9000, name: 'Stormlight Cross' },
  { score: 6500, name: 'Fireline Star' },
  { score: 4200, name: 'Harbor Wings' },
  { score: 0, name: 'Rescue Pilot' },
];
