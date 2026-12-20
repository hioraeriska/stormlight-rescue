// Deterministic showcase scenes for screenshots (?shot=1..4). Each scene is
// a real flight state rendered by the same code the player flies.
export function applyShot(state, shot) {
  const { flight, campaign } = state;
  if (shot === 1) { // Cover: dawn harbor rescue, banked toward the boat.
    campaign.sortie = 1; campaign.objective = 0; campaign.score = 1450;
    campaign.rescued = 0; campaign.gatesHit = 3; campaign.gatesCentred = 2;
    Object.assign(flight, { x: 700, y: 700, alt: 230, heading: 28, speed: 228,
      pitch: 3, roll: 15, throttle: 0.78, fuel: 88, hull: 100, water: 0,
      gearDown: false, flaps: false, winchOut: true, verticalMs: 2.4 });
    state.view = 'chase'; state.banner = 'BOAT RESCUE — WINCH READY';
  } else if (shot === 2) { // Cockpit: canyon photo run, gauges lit.
    campaign.sortie = 2; campaign.objective = 1; campaign.score = 2900;
    campaign.gatesHit = 5; campaign.gatesCentred = 3;
    Object.assign(flight, { x: -1350, y: 1900, alt: 230, heading: 340, speed: 196,
      pitch: -2, roll: -13, throttle: 0.66, fuel: 74, hull: 96, water: 0,
      gearDown: false, flaps: true, winchOut: false, verticalMs: -1.2 });
    state.view = 'cockpit'; state.banner = '';
  } else if (shot === 3) { // Fireline drop: plume falling on the flames.
    campaign.sortie = 4; campaign.objective = 0; campaign.score = 4800;
    campaign.rescued = 1; campaign.drops = 1; campaign.gatesHit = 7; campaign.gatesCentred = 4;
    Object.assign(flight, { x: -350, y: 2650, alt: 200, heading: 0, speed: 205,
      pitch: 5, roll: -13, throttle: 0.92, fuel: 61, hull: 92, water: 38,
      gearDown: false, flaps: false, winchOut: false, verticalMs: 3.1 });
    state.view = 'chase'; state.banner = 'DROP AWAY — 2,400 L ON THE FIRELINE';
    state.dropPlume = true;
  } else if (shot === 4) { // Aurora final approach, gear down, runway lit.
    campaign.sortie = 8; campaign.objective = 1; campaign.score = 8150;
    campaign.rescued = 2; campaign.drops = 3; campaign.gatesHit = 11; campaign.gatesCentred = 7;
    Object.assign(flight, { x: -120, y: 1850, alt: 190, heading: 178, speed: 158,
      pitch: -4, roll: 6, throttle: 0.42, fuel: 34, hull: 88, water: 0,
      gearDown: true, flaps: true, winchOut: false, verticalMs: -2.6, windKmh: 34 });
    state.view = 'chase'; state.banner = 'FINAL — RUNWAY 27, GEAR DOWN';
  }
  campaign.banner = state.banner;
  campaign.bannerTimer = state.banner ? 99 : 0;
  return state;
}
