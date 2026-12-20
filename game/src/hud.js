// HUD: sortie card, compass tape, score, flight data, system bars,
// attitude ball, moving map, banners, title and debrief screens.
import { SORTIES, ACTS, REFITS } from './config.js';
import { currentObjective, objectiveHint, medalFor } from './missions.js';
import { bearingTo, distanceTo, stallSpeedKmh } from './physics.js';

function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.fillStyle = `rgba(10,16,34,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.55)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.stroke();
}

function bar(ctx, x, y, w, label, frac, color, text) {
  ctx.fillStyle = '#c9d6e8'; ctx.font = 'bold 14px Georgia'; ctx.textAlign = 'left';
  ctx.fillText(label, x, y + 5);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x + 74, y - 9, w, 17, 8); ctx.fill();
  ctx.fillStyle = color;
  if (frac > 0.01) { ctx.beginPath(); ctx.roundRect(x + 74, y - 9, w * Math.min(1, frac), 17, 8); ctx.fill(); }
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 14px Georgia'; ctx.textAlign = 'right';
  ctx.fillText(text, x + 74 + w - 7, y + 5);
}

export function drawHud(ctx, flight, campaign, act, view, t) {
  const sortie = SORTIES[Math.min(campaign.sortie, SORTIES.length - 1)];
  const obj = currentObjective(campaign);
  // Sortie card (top-left).
  panel(ctx, 22, 20, 356, 108);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166'; ctx.font = sortie.title.length > 14 ? 'bold 20px Georgia' : 'bold 23px Georgia';
  ctx.fillText(`SORTIE ${Math.min(campaign.sortie + 1, 9)} · ${sortie.title.toUpperCase()}`, 40, 52);
  ctx.fillStyle = '#e8eef6'; ctx.font = '16px Georgia';
  wrapText(ctx, sortie.brief, 40, 78, 322, 20);
  ctx.fillStyle = '#8ecae6'; ctx.font = 'bold 14px Georgia';
  ctx.fillText(`${ACTS[act].name} · ${REFITS[act].name}`, 40, 120);
  // Compass tape (top-centre).
  panel(ctx, 452, 20, 376, 54);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(460, 26, 360, 42, 10); ctx.clip();
  ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'center';
  for (let d = -60; d <= 60; d += 10) {
    const heading = ((Math.round(flight.heading / 10) * 10 + d) % 360 + 360) % 360;
    const x = 640 + (heading - flight.heading + 540) % 360 * 2.6 - 468;
    const xx = 640 + d * 2.6 + ((Math.round(flight.heading / 10) * 10 - flight.heading) * 2.6);
    ctx.fillStyle = heading % 90 === 0 ? '#ffd166' : '#c9d6e8';
    const label = heading === 0 ? 'N' : heading === 90 ? 'E' : heading === 180 ? 'S' : heading === 270 ? 'W' : String(heading / 10);
    ctx.fillText(label, xx, 58);
    ctx.fillRect(xx - 1, 32, 2, 9);
    void x;
  }
  ctx.restore();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.moveTo(640, 70); ctx.lineTo(629, 54); ctx.lineTo(651, 54); ctx.closePath(); ctx.fill();
  if (obj) { // objective bug on the tape
    const rel = ((bearingTo(flight, obj) - flight.heading + 540) % 360) - 180;
    if (Math.abs(rel) < 68) {
      ctx.fillStyle = '#06d6a0';
      ctx.beginPath(); ctx.arc(640 + rel * 2.6, 36, 6, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Score card (top-right).
  panel(ctx, 902, 20, 356, 108);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 38px Georgia';
  ctx.fillText(String(campaign.score), 1238, 62);
  ctx.fillStyle = '#e8eef6'; ctx.font = 'bold 16px Georgia';
  ctx.fillText(`SCORE · ${medalFor(campaign.score).toUpperCase()}`, 1238, 88);
  ctx.fillStyle = '#8ecae6'; ctx.font = '15px Georgia';
  ctx.fillText(`✚ rescued ${campaign.rescued} · drops ${campaign.drops} · gates ${campaign.gatesCentred}/${campaign.gatesHit} centred`, 1238, 113);
  // Objective strip under the compass.
  if (obj) {
    const hint = objectiveHint(campaign, flight);
    ctx.font = 'bold 16px Georgia';
    const w = Math.min(760, Math.max(430, ctx.measureText(`▸ ${obj.label} — ${hint}`).width + 44));
    panel(ctx, 640 - w / 2, 84, w, 42, 0.72);
    ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center';
    ctx.fillText(`▸ ${obj.label} — ${hint}`, 640, 111);
  }
  if (view === 'cockpit') { drawBannerAndStall(ctx, flight, campaign, act, t); return; }
  // Flight data (bottom-left): altitude, speed, heading always lit.
  panel(ctx, 22, 566, 372, 132);
  const cols = [
    ['ALTITUDE', `${Math.round(flight.alt)} m`, '#8ecae6'],
    ['SPEED', `${Math.round(flight.speed)} km/h`, flight.stalled ? '#ff6b5e' : '#7be0a3'],
    ['HEADING', `${String(Math.round(flight.heading)).padStart(3, '0')}°`, '#ffffff'],
  ];
  cols.forEach(([label, value, color], i) => {
    const x = 42 + i * 124;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#9fb4c8'; ctx.font = 'bold 14px Georgia';
    ctx.fillText(label, x, 594);
    ctx.fillStyle = color; ctx.font = 'bold 30px Georgia';
    ctx.fillText(value, x, 628);
  });
  ctx.fillStyle = '#c9d6e8'; ctx.font = '15px Georgia';
  const vert = flight.verticalMs >= 0 ? `▲ ${flight.verticalMs.toFixed(1)}` : `▼ ${Math.abs(flight.verticalMs).toFixed(1)}`;
  ctx.fillText(`VERT ${vert} m/s · WIND ${flight.windKmh} km/h · STALL ${Math.round(stallSpeedKmh(flight, act))}`, 42, 656);
  ctx.fillStyle = flight.thermalLift > 1 ? '#7be0a3' : '#9fb4c8';
  ctx.fillText(flight.thermalLift > 1 ? `THERMAL LIFT +${flight.thermalLift.toFixed(1)} m/s — ride it!`
    : `THROTTLE ${Math.round(flight.throttle * 100)}% · ${view === 'cockpit' ? 'COCKPIT' : 'CHASE'} VIEW (C)`, 42, 680);
  // System bars (bottom-centre).
  panel(ctx, 414, 566, 372, 132);
  bar(ctx, 432, 596, 252, 'FUEL', flight.fuel / 100, flight.fuel < 22 ? '#ef476f' : '#06d6a0', `${Math.round(flight.fuel)}%`);
  bar(ctx, 432, 630, 252, 'WATER', flight.water / 100, '#57b6e8', `${Math.round(flight.water * 24)} L`);
  bar(ctx, 432, 664, 252, 'HULL', flight.hull / REFITS[act].hull, flight.hull < 45 ? '#ef476f' : '#ffd166', `${Math.round(flight.hull)}%`);
  // Attitude ball + moving map (bottom-right).
  panel(ctx, 806, 566, 452, 132);
  drawAttitude(ctx, 884, 628, 50, flight);
  drawMap(ctx, 1096, 628, 52, flight, campaign);
  ctx.fillStyle = '#9fb4c8'; ctx.font = 'bold 12px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('ATTITUDE', 884, 692);
  ctx.fillText('RESCUE COAST', 1096, 692);
  ctx.fillStyle = '#e8eef6'; ctx.font = 'bold 16px Georgia'; ctx.textAlign = 'left';
  ctx.fillText(flight.gearDown ? 'GEAR DOWN' : 'GEAR UP', 958, 606);
  ctx.fillText(flight.flaps ? 'FLAPS OUT' : 'FLAPS IN', 958, 632);
  ctx.fillStyle = flight.scooping ? '#57b6e8' : '#9fb4c8';
  ctx.fillText(flight.scooping ? 'SCOOPING!' : 'SCOOP OFF', 958, 658);
  // Stall warning.
  if (flight.stalled && Math.sin(t * 9) > -0.2) {
    ctx.fillStyle = 'rgba(190,30,20,0.88)';
    ctx.beginPath(); ctx.roundRect(520, 150, 240, 46, 12); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 27px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('⚠ STALL', 640, 182);
  }
  // Event banner.
  if (campaign.bannerTimer > 0 && campaign.banner) {
    ctx.globalAlpha = Math.min(1, campaign.bannerTimer);
    ctx.font = 'bold 34px Georgia'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(8,12,28,0.55)';
    const w = ctx.measureText(campaign.banner).width + 56;
    ctx.beginPath(); ctx.roundRect(640 - w / 2, 196, w, 56, 14); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(campaign.banner, 640, 234);
    ctx.globalAlpha = 1;
  }
}

function drawAttitude(ctx, x, y, r, flight) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.translate(x, y);
  ctx.rotate(-flight.roll * Math.PI / 180);
  const pitchPx = flight.pitch * 2.4;
  ctx.fillStyle = '#3d8fd1'; ctx.fillRect(-r - 8, -r - 30 + pitchPx, (r + 8) * 2, r + 30);
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(-r - 8, pitchPx, (r + 8) * 2, r + 30);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-r, pitchPx); ctx.lineTo(r, pitchPx); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#c8a24a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.lineTo(x - 9, y); ctx.moveTo(x + 9, y); ctx.lineTo(x + 30, y); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
}

function drawMap(ctx, x, y, r, flight, campaign) {
  ctx.fillStyle = '#0d2b40';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c8a24a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  const scale = r / 3600;
  const plot = (wx, wy) => [x + (wx - flight.x) * scale, y - (wy - flight.y) * scale];
  // Coast + lake + runway.
  ctx.fillStyle = '#1d5c46';
  ctx.beginPath(); ctx.ellipse(x - 12, y, r * 0.86, r * 0.96, 0.2, 0, Math.PI * 2); ctx.fill();
  let [lx, ly] = plot(800, 2100);
  ctx.fillStyle = '#57b6e8';
  ctx.beginPath(); ctx.arc(lx, ly, 11, 0, Math.PI * 2); ctx.fill();
  let [rx, ry] = plot(0, 650);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(rx - 2, ry - 10, 4, 20);
  const obj = currentObjective(campaign);
  if (obj) {
    const [ox, oy] = plot(obj.x, obj.y);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(Math.max(x - r + 7, Math.min(x + r - 7, ox)),
      Math.max(y - r + 7, Math.min(y + r - 7, oy)), 6, 0, Math.PI * 2); ctx.fill();
  }
  // Own ship triangle rotated to heading.
  ctx.save(); ctx.translate(x, y); ctx.rotate(flight.heading * Math.PI / 180);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(8, 10); ctx.lineTo(0, 5); ctx.lineTo(-8, 10);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 14px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('N', x, y - r + 16);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy); line = word; yy += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

export function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(6,10,26,0.42)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 76px Georgia';
  ctx.fillText('STORMLIGHT RESCUE', 640, 168);
  ctx.fillStyle = '#ffffff'; ctx.font = 'italic 27px Georgia';
  ctx.fillText('Seaplane fire & rescue — 9 sorties · 3 acts · one storm', 640, 212);
  panel(ctx, 340, 248, 600, 252, 0.82);
  ctx.fillStyle = '#e8eef6'; ctx.font = '20px Georgia';
  const lines = [
    'Arrows / WASD — pitch & bank      Shift / Ctrl — throttle',
    'Mouse hold — steer      C — cockpit / chase view',
    'B — scoop water      Space — drop tank / winch work',
    'G — gear      F — flaps      P — pause',
    '',
    'Winch crews off boats. Scoop the lake, douse the fireline.',
    'Ride thermals, thread aurora gates, land on Runway 27.',
    'Payload raises your stall speed. The storm pushes back.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 292 + i * 27));
  if (Math.sin(t * 3.4) > -0.35) {
    ctx.fillStyle = '#ffd166'; ctx.font = 'bold 30px Georgia';
    ctx.fillText('▶  PRESS ENTER OR CLICK TO FLY', 640, 566);
  }
}

export function drawDebrief(ctx, campaign, flight) {
  ctx.fillStyle = 'rgba(6,10,26,0.66)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 340, 130, 600, 440, 0.9);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 44px Georgia';
  ctx.fillText('ALL SOULS HOME', 640, 200);
  ctx.fillStyle = '#ffffff'; ctx.font = 'italic 22px Georgia';
  ctx.fillText(`Medal: ${medalFor(campaign.score)}`, 640, 240);
  ctx.font = '23px Georgia'; ctx.fillStyle = '#e8eef6';
  const rows = [
    `Final score — ${campaign.score}`,
    `Crews rescued — ${campaign.rescued}`,
    `Fireline drops — ${campaign.drops}`,
    `Gates centred — ${campaign.gatesCentred} of ${campaign.gatesHit}`,
    `Hull remaining — ${Math.round(flight.hull)}%`,
  ];
  rows.forEach((row, i) => ctx.fillText(row, 640, 300 + i * 42));
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 25px Georgia';
  ctx.fillText('PRESS ENTER TO FLY THE COAST AGAIN', 640, 532);
}

function drawBannerAndStall(ctx, flight, campaign, act, t) {
  void act;
  if (flight.stalled && Math.sin(t * 9) > -0.2) {
    ctx.fillStyle = 'rgba(190,30,20,0.88)';
    ctx.beginPath(); ctx.roundRect(520, 150, 240, 46, 12); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 27px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('⚠ STALL', 640, 182);
  }
  if (campaign.bannerTimer > 0 && campaign.banner) {
    ctx.font = 'bold 34px Georgia'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(8,12,28,0.55)';
    const w = ctx.measureText(campaign.banner).width + 56;
    ctx.beginPath(); ctx.roundRect(640 - w / 2, 196, w, 56, 14); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(campaign.banner, 640, 234);
  }
}
