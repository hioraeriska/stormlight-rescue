// Stormlight Rescue — game loop and state machine.
// Title -> nine sorties across three acts -> debrief. Keyboard + mouse.
import { SORTIES } from './config.js';
import { buildWorld } from './world.js';
import { newFlight, stepFlight } from './physics.js';
import { newCampaign, currentObjective, stepMissions } from './missions.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createEffects } from './effects.js';
import { drawWorld, drawObjectiveMarker, VIEW } from './render.js';
import { drawChaseAircraft, drawCockpit } from './aircraft.js';
import { drawHud, drawTitle, drawDebrief } from './hud.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
const effects = createEffects();
const world = buildWorld();

const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot') || 0);

const state = {
  mode: shot ? 'flying' : 'title', // title | flying | paused | debrief
  view: 'chase',
  flight: newFlight(0),
  campaign: newCampaign(),
  banner: '',
  dropPlume: false,
  time: 0,
  lastSortie: 0,
};
if (shot) {
  applyShot(state, shot);
  state.time = 12.5; // fixed phase so screenshots are reproducible
  if (state.dropPlume) { effects.waterPlume(640, 470); for (let i = 0; i < 6; i++) effects.step(0.05); }
}

function actOf() {
  const sortie = SORTIES[Math.min(state.campaign.sortie, SORTIES.length - 1)];
  return sortie.act;
}

function resetCampaign() {
  state.campaign = newCampaign();
  state.flight = newFlight(0);
  state.lastSortie = 0;
  state.view = 'chase';
  for (const fire of world.fires) fire.intensity = Math.max(fire.intensity, 0.7);
}

function handleEvents(events) {
  for (const e of events) {
    if (e === 'objective-done') audio.chime();
    else if (e === 'sortie-done') { audio.fanfare(); effects.confetti(640, 300); }
    else if (e === 'campaign-done') { audio.fanfare(); state.mode = 'debrief'; }
    else if (e === 'water-drop') { audio.splash(); effects.waterPlume(640, 470); }
    else if (e === 'spray') effects.spray(640, 520);
    else if (e === 'crash') { audio.thud(); effects.sparks(640, 500); }
    else if (e === 'touchdown') audio.thud();
    else if (e === 'stall' && Math.random() < 0.06) audio.alarm();
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const flags = input.consume();
  const act = actOf();

  if (state.mode === 'title' && flags.start) {
    audio.start();
    resetCampaign();
    state.mode = 'flying';
  } else if (state.mode === 'debrief' && flags.start) {
    resetCampaign();
    state.mode = 'flying';
  } else if (flags.pause && (state.mode === 'flying' || state.mode === 'paused')) {
    state.mode = state.mode === 'flying' ? 'paused' : 'flying';
  }

  if (state.mode === 'flying' && !shot) {
    state.time += dt;
    if (flags.view) state.view = state.view === 'chase' ? 'cockpit' : 'chase';
    if (flags.gear) state.flight.gearDown = !state.flight.gearDown;
    if (flags.flaps) state.flight.flaps = !state.flight.flaps;
    if (flags.scoop) state.flight.scooping = !state.flight.scooping;
    const controls = input.poll();
    const events = [];
    stepFlight(state.flight, controls, dt, act, world, events);
    const obj = currentObjective(state.campaign);
    state.flight.winchOut = !!obj && obj.type === 'rescue'
      && Math.hypot(state.flight.x - obj.x, state.flight.y - obj.y) < 700;
    stepMissions(state.campaign, state.flight, world, dt, { drop: flags.drop }, events);
    if (flags.drop && obj && obj.type !== 'drop' && state.flight.water > 0) {
      state.flight.water = 0; // jettison anywhere — sometimes survival beats score
      effects.waterPlume(640, 470);
      audio.splash();
    }
    handleEvents(events);
    if (state.campaign.bannerTimer > 0) state.campaign.bannerTimer -= dt;
    // New act = refit + fresh launch from the harbor.
    if (state.campaign.sortie !== state.lastSortie && !state.campaign.finished) {
      const newAct = actOf();
      if (newAct !== act) {
        const keep = { fuel: 100 };
        state.flight = Object.assign(newFlight(newAct), keep);
      }
      state.lastSortie = state.campaign.sortie;
    }
    if (act === 2) effects.rain(VIEW.w, VIEW.h);
    effects.step(dt);
    audio.update(state.flight, act);
    if (state.flight.hull <= 0) {
      state.campaign.banner = 'HULL LOST — TOWED HOME, SORTIE RESET';
      state.campaign.bannerTimer = 4;
      state.flight = newFlight(act);
    }
  }

  // ---- draw ----
  const drawAct = actOf();
  drawWorld(ctx, state.flight, world, drawAct, state.time);
  drawObjectiveMarker(ctx, state.flight, currentObjective(state.campaign), state.time);
  if (state.view === 'cockpit') drawCockpit(ctx, state.flight, drawAct, state.time);
  else drawChaseAircraft(ctx, state.flight, drawAct, state.time);
  effects.draw(ctx);
  drawHud(ctx, state.flight, state.campaign, drawAct, state.view, state.time);
  if (state.mode === 'title') drawTitle(ctx, state.time);
  if (state.mode === 'debrief') drawDebrief(ctx, state.campaign, state.flight);
  if (state.mode === 'paused') {
    ctx.fillStyle = 'rgba(6,10,26,0.55)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.fillStyle = '#ffd166'; ctx.font = 'bold 52px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED', 640, 350);
    ctx.fillStyle = '#ffffff'; ctx.font = '22px Georgia';
    ctx.fillText('P to resume · arrows fly · Shift/Ctrl throttle · B scoop · Space drop', 640, 396);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
