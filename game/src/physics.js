// Flight model: throttle/turn discipline, payload stall, thermals, wind,
// water-scoop drag, damage and landing judgement. No arcade auto-level.
import { TUNING, REFITS } from './config.js';
import { terrainHeightAt, isOverWater } from './world.js';

export function newFlight(act) {
  return {
    x: 0, y: -350, alt: 210, heading: 8, speed: 205, pitch: 0, roll: 0,
    throttle: 0.72, fuel: 100, hull: REFITS[act].hull, water: 0,
    gearDown: false, flaps: false, scooping: false, stalled: false,
    verticalMs: 0, windKmh: act === 2 ? 34 : act === 1 ? 14 : 8,
    windFromDeg: act === 2 ? 285 : 240, thermalLift: 0, grounded: false,
    crashReason: '', touchdown: null,
  };
}

export function stallSpeedKmh(state, act) {
  const payload = state.water * 0.34;                    // full tank bites
  const bank = Math.abs(state.roll) * 0.55;              // steep turns stall sooner
  const flaps = state.flaps ? -13 : 0;
  return TUNING.stallBaseKmh + REFITS[act].stallDelta + payload + bank + flaps;
}

export function stepFlight(state, input, dt, act, world, events) {
  const f = state;
  // Controls answer at every speed, but authority fades near the stall.
  const authority = Math.min(1, Math.max(0.25, f.speed / 190));
  f.roll += ((input.roll * 52) - f.roll) * Math.min(1, dt * 3.2);
  f.pitch += ((input.pitch * 17) - f.pitch) * Math.min(1, dt * 2.6);
  f.throttle = Math.min(1, Math.max(0, f.throttle + input.throttleDelta * dt * 0.55));

  const stall = stallSpeedKmh(f, act);
  f.stalled = f.speed < stall && !f.grounded;
  if (f.stalled) events.push('stall');

  // Energy: throttle adds, climb and drag spend. Scooping is heavy drag.
  const drag = 0.0016 * f.speed * f.speed / 100 + (f.gearDown ? 7 : 0)
    + (f.flaps ? 5 : 0) + (f.scooping ? 26 : 0) + Math.abs(f.roll) * 0.16;
  const thrust = f.throttle * 46 * (f.fuel > 0 ? 1 : 0);
  f.speed += (thrust - drag - f.pitch * 1.55) * dt;
  f.speed = Math.min(TUNING.maxSpeedKmh, Math.max(0, f.speed));
  f.fuel = Math.max(0, f.fuel - TUNING.fuelBurnPerMin * f.throttle * dt / 60);

  // Turn from bank; wind drifts the ground track.
  const turn = Math.sin(f.roll * Math.PI / 180) * TUNING.turnRateDeg * authority;
  f.heading = (f.heading + turn * dt + 360) % 360;
  const rad = f.heading * Math.PI / 180;
  const windRad = f.windFromDeg * Math.PI / 180;
  const ms = f.speed / 3.6;
  f.x += (Math.sin(rad) * ms - Math.sin(windRad) * f.windKmh / 3.6) * dt;
  f.y += (Math.cos(rad) * ms - Math.cos(windRad) * f.windKmh / 3.6) * dt;
  const range = Math.hypot(f.x, f.y - 1800);
  if (range > TUNING.worldRadiusM) { f.x *= 0.999; f.y = 1800 + (f.y - 1800) * 0.999; }

  // Thermals lift even at idle throttle — the Act II energy puzzle.
  f.thermalLift = 0;
  for (const t of world.thermals) {
    const d = Math.hypot(f.x - t.x, f.y - t.y);
    if (d < t.radius) f.thermalLift = Math.max(f.thermalLift, t.lift * (1 - d / t.radius));
  }
  const liftLoss = f.stalled ? -13 : 0;
  f.verticalMs = f.pitch * 0.92 * authority + f.thermalLift + liftLoss
    - (f.water * 0.028) - (f.scooping ? 2.2 : 0);
  f.alt += f.verticalMs * dt;

  // Scooping: skim water low and slow-ish, tank fills, spray flies.
  const overWater = isOverWater(f.x, f.y);
  if (f.scooping && overWater && f.alt < 55 && f.speed > 120 && f.speed < 235) {
    f.water = Math.min(100, f.water + TUNING.scoopRatePerSec * dt);
    events.push('spray');
  }

  // Ground contact: runway landing, water landing, or a crash that reads.
  const ground = terrainHeightAt(f.x, f.y);
  const onRunway = Math.abs(f.x) < 95 && f.y > 120 && f.y < 1180;
  if (f.alt <= Math.max(ground, 0) + 4 && f.verticalMs < 6) {
    if (onRunway && f.gearDown) {
      const sink = Math.abs(f.verticalMs);
      const grade = sink < 2.2 && f.speed < 165 ? 'greased' : sink < 4.5 ? 'firm' : 'hard';
      if (!f.touchdown) f.touchdown = { grade, sink, speed: f.speed };
      if (grade === 'hard') f.hull -= 22;
      f.grounded = true; f.alt = Math.max(ground, 0) + 4;
      f.speed = Math.max(0, f.speed - 42 * dt * 8);
      events.push('touchdown');
    } else if (overWater && f.speed < 185 && Math.abs(f.roll) < 16) {
      f.alt = 6; f.verticalMs = Math.max(0, f.verticalMs);
      events.push('water-skim');
    } else if (!f.grounded) {
      f.hull -= 38; f.crashReason = onRunway && !f.gearDown
        ? 'Belly landing — gear was up' : 'Struck the terrain';
      f.alt = Math.max(ground, 0) + 26; f.verticalMs = 4; f.speed *= 0.72;
      events.push('crash');
    }
  }
  if (f.grounded) f.speed = Math.max(0, f.speed - 30 * dt);
  return f;
}

export function distanceTo(state, objective) {
  return Math.hypot(state.x - objective.x, state.y - objective.y);
}

export function bearingTo(state, objective) {
  const deg = Math.atan2(objective.x - state.x, objective.y - state.y) * 180 / Math.PI;
  return (deg + 360) % 360;
}
