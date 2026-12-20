// Sortie state machine: gates, winch rescue, photo run, scoop/drop fire
// fighting, thermal climb and the final landing. Scoring rewards precision.
import { SORTIES, MEDALS } from './config.js';
import { distanceTo } from './physics.js';

export function newCampaign() {
  return {
    sortie: 0, objective: 0, score: 0, rescued: 0, drops: 0, photos: 0,
    gatesHit: 0, gatesCentred: 0, holdTimer: 0, banner: '', bannerTimer: 0,
    finished: false, log: [],
  };
}

export function currentObjective(campaign) {
  const sortie = SORTIES[campaign.sortie];
  return sortie ? sortie.objectives[campaign.objective] : null;
}

function award(campaign, points, banner, events) {
  campaign.score += points;
  campaign.banner = banner;
  campaign.bannerTimer = 3.2;
  campaign.log.push(banner);
  events.push('objective-done');
}

function advance(campaign, events) {
  campaign.objective += 1;
  campaign.holdTimer = 0;
  const sortie = SORTIES[campaign.sortie];
  if (campaign.objective >= sortie.objectives.length) {
    campaign.sortie += 1;
    campaign.objective = 0;
    if (campaign.sortie >= SORTIES.length) {
      campaign.finished = true;
      campaign.banner = 'CAMPAIGN COMPLETE — ALL SOULS HOME';
      events.push('campaign-done');
    } else {
      campaign.banner = `SORTIE COMPLETE — NEXT: ${SORTIES[campaign.sortie].title.toUpperCase()}`;
      events.push('sortie-done');
    }
    campaign.bannerTimer = 4.5;
  }
}

// Returns true when an objective completed this tick.
export function stepMissions(campaign, flight, world, dt, action, events) {
  const obj = currentObjective(campaign);
  if (!obj || campaign.finished) return false;
  const dist = distanceTo(flight, obj);
  const altErr = Math.abs(flight.alt - obj.alt);
  let done = false;

  if (obj.type === 'gate' && dist < obj.radius && altErr < 130) {
    const centred = dist < obj.radius * 0.42 && altErr < 55;
    campaign.gatesHit += 1;
    if (centred) campaign.gatesCentred += 1;
    award(campaign, centred ? 650 : 380,
      centred ? `${obj.label.toUpperCase()} — CENTRED +650` : `${obj.label.toUpperCase()} +380`, events);
    done = true;
  } else if (obj.type === 'photo' && dist < obj.radius && flight.alt < 260) {
    campaign.photos += 1;
    award(campaign, 720, 'SHRINE PHOTOGRAPHED +720', events);
    done = true;
  } else if (obj.type === 'rescue') {
    // Winch work: hold slow and low over the vessel while the cable pays out.
    const onStation = dist < obj.radius && flight.alt < 120 && flight.speed < 175;
    campaign.holdTimer = onStation ? campaign.holdTimer + dt : Math.max(0, campaign.holdTimer - dt * 1.6);
    if (campaign.holdTimer > 4.2) {
      campaign.rescued += 1;
      award(campaign, 1100, `CREW WINCHED ABOARD +1100`, events);
      done = true;
    }
  } else if (obj.type === 'scoop' && flight.water >= 96) {
    award(campaign, 520, 'TANK FULL — 2,400 L ABOARD +520', events);
    done = true;
  } else if (obj.type === 'drop' && action.drop && flight.water > 35 && dist < obj.radius + 160) {
    const accuracy = Math.max(0, 1 - dist / (obj.radius + 160));
    let doused = 0;
    for (const fire of world.fires) {
      if (Math.hypot(fire.x - flight.x, fire.y - flight.y) < 430 && fire.intensity > 0) {
        fire.intensity = Math.max(0, fire.intensity - 0.75);
        doused += 1;
      }
    }
    flight.water = 0;
    campaign.drops += 1;
    award(campaign, Math.round(600 + accuracy * 650),
      `DROP ON THE FIRELINE — ${doused} FRONTS DOUSED`, events);
    events.push('water-drop');
    done = true;
  } else if (obj.type === 'thermal' && flight.alt >= obj.alt) {
    award(campaign, 780, 'THERMAL TOP — RIDGE CLEARED +780', events);
    done = true;
  } else if (obj.type === 'land' && flight.grounded && flight.speed < 12) {
    const grade = flight.touchdown ? flight.touchdown.grade : 'firm';
    const points = grade === 'greased' ? 1400 : grade === 'firm' ? 900 : 450;
    award(campaign, points, `RUNWAY 27 — ${grade.toUpperCase()} LANDING +${points}`, events);
    done = true;
  }

  if (done) advance(campaign, events);
  return done;
}

export function medalFor(score) {
  return MEDALS.find((m) => score >= m.score).name;
}

export function objectiveHint(campaign, flight) {
  const obj = currentObjective(campaign);
  if (!obj) return '';
  const dist = Math.round(distanceTo(flight, obj));
  if (obj.type === 'rescue') return `Hold slow + low over the vessel · winch ${Math.min(100, Math.round(campaign.holdTimer / 4.2 * 100))}%`;
  if (obj.type === 'scoop') return `Press B to scoop · tank ${Math.round(flight.water)}%`;
  if (obj.type === 'drop') return flight.water > 35 ? 'Space drops the tank over the flames' : 'Tank empty — refill at Mirror Lake';
  if (obj.type === 'thermal') return `Ride the spiral column to ${obj.alt} m · now ${Math.round(flight.alt)} m`;
  if (obj.type === 'land') return 'G gear · F flaps · land on Runway 27';
  return `${dist} m · target altitude ${obj.alt} m`;
}
