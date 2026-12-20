// World renderer: dawn harbor, fireline and aurora storm in one coast.
// Pseudo-3D projection of a real top-down world the physics flies through.
import { ACTS } from './config.js';
import { LANDMARKS } from './world.js';

export const VIEW = { w: 1280, h: 720, horizon: 318, focal: 920 };

export function project(flight, x, y, alt = 0) {
  const dx = x - flight.x, dy = y - flight.y;
  const h = flight.heading * Math.PI / 180;
  const forward = dx * Math.sin(h) + dy * Math.cos(h);
  const side = dx * Math.cos(h) - dy * Math.sin(h);
  if (forward < 24) return null;
  return {
    x: VIEW.w / 2 + side / forward * VIEW.focal - flight.roll * 2.1,
    y: VIEW.horizon + (flight.alt - alt) / forward * VIEW.focal + flight.pitch * 3.4,
    scale: VIEW.focal / forward,
    forward,
  };
}

function skyGradient(ctx, act) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 130);
  g.addColorStop(0, ACTS[act].sky[0]);
  g.addColorStop(0.62, ACTS[act].sky[1]);
  g.addColorStop(1, ACTS[act].sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}

function drawSunAndStars(ctx, flight, act, t) {
  if (act === 2) {
    for (let i = 0; i < 150; i++) {
      const x = (i * 173 + 41) % VIEW.w, y = (i * 97 + 13) % 290;
      ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.4 * Math.abs(Math.sin(t * 1.4 + i))})`;
      ctx.fillRect(x, y, 2, 2);
    }
    // Aurora curtains sweeping the storm sky.
    for (let band = 0; band < 3; band++) {
      ctx.beginPath();
      for (let x = 0; x <= VIEW.w; x += 32) {
        const y = 52 + band * 34 + Math.sin(x / 210 + t * 0.35 + band * 1.7) * 30;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      for (let x = VIEW.w; x >= 0; x -= 32) {
        const y = 150 + band * 30 + Math.sin(x / 230 + t * 0.3 + band) * 36;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      const g = ctx.createLinearGradient(0, 30, 0, 230);
      g.addColorStop(0, band === 1 ? 'rgba(120,90,255,0.34)' : 'rgba(60,255,180,0.36)');
      g.addColorStop(1, 'rgba(60,255,180,0)');
      ctx.fillStyle = g; ctx.fill();
    }
    ctx.fillStyle = '#eef6ff';
    ctx.beginPath(); ctx.arc(1085, 86, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ACTS[2].sky[0];
    ctx.beginPath(); ctx.arc(1102, 76, 30, 0, Math.PI * 2); ctx.fill();
  } else {
    const sx = act === 0 ? 980 : 1060, sy = act === 0 ? 238 : 108;
    const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 240);
    glow.addColorStop(0, 'rgba(255,244,200,0.95)');
    glow.addColorStop(0.24, 'rgba(255,214,150,0.5)');
    glow.addColorStop(1, 'rgba(255,214,150,0)');
    ctx.fillStyle = glow; ctx.fillRect(sx - 250, sy - 250, 500, 500);
    ctx.fillStyle = ACTS[act].sun;
    ctx.beginPath(); ctx.arc(sx, sy, act === 0 ? 44 : 36, 0, Math.PI * 2); ctx.fill();
  }
}

function drawClouds(ctx, flight, act, t) {
  const drift = (flight.x * 0.02 + t * 7) % 420;
  for (let i = 0; i < 16; i++) {
    const x = ((i * 331 - drift * (1 + i % 3)) % 1560 + 1560) % 1560 - 140;
    const y = 40 + (i * 53) % 175;
    const s = 0.5 + (i % 4) * 0.22;
    ctx.fillStyle = act === 2 ? 'rgba(38,52,92,0.82)' : act === 0 ? 'rgba(255,214,205,0.92)' : 'rgba(255,255,255,0.94)';
    for (const [ox, oy, r] of [[0, 0, 42], [44, 6, 34], [-46, 8, 30], [8, -18, 30]]) {
      ctx.beginPath(); ctx.ellipse(x + ox * s, y + oy * s, r * s * 1.5, r * s * 0.52, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (act !== 2) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.ellipse(x - 8 * s, y - 14 * s, 52 * s, 15 * s, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawFarPeaks(ctx, flight, act) {
  const shift = -((flight.heading * 6.5) % 340);
  for (let layer = 0; layer < 2; layer++) {
    ctx.beginPath();
    ctx.moveTo(-40, VIEW.horizon + 26);
    for (let x = -40; x <= VIEW.w + 40; x += 85) {
      const peak = 74 + layer * 30 + 48 * Math.abs(Math.sin((x + shift * (layer + 1)) / 190 + layer * 2.2));
      ctx.lineTo(x + 42, VIEW.horizon + 22 - peak);
      ctx.lineTo(x + 85, VIEW.horizon + 26);
    }
    ctx.closePath();
    ctx.fillStyle = act === 2
      ? (layer ? 'rgba(18,38,70,0.95)' : 'rgba(10,24,52,0.9)')
      : (layer ? 'rgba(94,74,128,0.88)' : 'rgba(64,54,104,0.82)');
    ctx.fill();
    if (layer === 1 && act !== 1) { // snow caps
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let x = -40; x <= VIEW.w + 40; x += 85) {
        const peak = 74 + 30 + 48 * Math.abs(Math.sin((x + shift * 2) / 190 + 2.2));
        const px = x + 42, py = VIEW.horizon + 22 - peak;
        ctx.beginPath(); ctx.moveTo(px - 15, py + 24); ctx.lineTo(px, py); ctx.lineTo(px + 15, py + 24);
        ctx.lineTo(px + 5, py + 17); ctx.lineTo(px, py + 23); ctx.lineTo(px - 6, py + 16);
        ctx.closePath(); ctx.fill();
      }
    }
  }
}

function drawGround(ctx, flight, act, t) {
  const horizon = VIEW.horizon + flight.pitch * 3.4;
  const g = ctx.createLinearGradient(0, horizon, 0, VIEW.h);
  g.addColorStop(0, ACTS[act].ground[0]);
  g.addColorStop(1, ACTS[act].ground[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, horizon, VIEW.w, VIEW.h - horizon);
  // Perspective field bands rushing beneath the floats.
  const travel = (flight.y * 0.9 + flight.x * 0.25) % 180;
  for (let i = 0; i < 15; i++) {
    const d = i * 180 - travel;
    if (d < 30) continue;
    const y = horizon + (flight.alt + 60) / d * VIEW.focal * 0.32;
    if (y > VIEW.h + 60) continue;
    ctx.fillStyle = i % 2 ? 'rgba(255,255,240,0.07)' : 'rgba(0,40,20,0.10)';
    const nextD = d + 180;
    const y2 = horizon + (flight.alt + 60) / nextD * VIEW.focal * 0.32;
    ctx.fillRect(0, y2, VIEW.w, Math.max(2, y - y2));
  }
  // Sea to the east with sun glitter.
  const seaEdge = project(flight, 1650, flight.y + 2600, 0);
  if (seaEdge && seaEdge.x < VIEW.w - 40) {
    const edgeX = Math.max(240, seaEdge.x);
    ctx.beginPath();
    ctx.moveTo(edgeX, horizon);
    ctx.lineTo(VIEW.w, horizon); ctx.lineTo(VIEW.w, VIEW.h); ctx.lineTo(Math.max(edgeX - 180, VIEW.w * 0.55), VIEW.h);
    ctx.closePath();
    const sg = ctx.createLinearGradient(0, horizon, 0, VIEW.h);
    sg.addColorStop(0, ACTS[act].sea); sg.addColorStop(1, act === 2 ? '#0a2c4c' : '#1b6f96');
    ctx.fillStyle = sg; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 22; i++) {
      const y = horizon + 26 + ((i * 53 + t * 34) % 330);
      const x = VIEW.w * 0.68 + ((i * 197) % 380);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 26 + (i % 4) * 12, y); ctx.stroke();
    }
  }
  // River winding from the canyon to the harbor.
  ctx.strokeStyle = act === 2 ? 'rgba(90,170,230,0.75)' : 'rgba(110,205,240,0.9)';
  ctx.lineCap = 'round';
  let started = false;
  for (let i = 0; i <= 24; i++) {
    const wy = -300 + i * 210, wx = -1500 + Math.sin(i * 0.75) * 420 + i * 46;
    const p = project(flight, wx, wy, 0);
    if (!p) { started = false; continue; }
    ctx.lineWidth = Math.min(24, Math.max(2, 34 * p.scale));
    if (!started) { ctx.beginPath(); ctx.moveTo(p.x, p.y); started = true; }
    else ctx.lineTo(p.x, p.y);
    ctx.stroke(); ctx.beginPath(); ctx.moveTo(p.x, p.y);
  }
}

function drawPine(ctx, p, size, act, tone) {
  const h = Math.min(150, size * p.scale), w = h * 0.42;
  if (h < 3) return;
  ctx.fillStyle = '#5a3d26';
  ctx.fillRect(p.x - w * 0.06, p.y - h * 0.18, w * 0.12, h * 0.18);
  ctx.fillStyle = act === 2 ? '#0d2f2a' : tone > 0.6 ? '#1e6b3c' : '#175732';
  for (let i = 0; i < 3; i++) {
    const yy = p.y - h * (0.16 + i * 0.27), ww = w * (1 - i * 0.24);
    ctx.beginPath(); ctx.moveTo(p.x - ww / 2, yy); ctx.lineTo(p.x, yy - h * 0.38); ctx.lineTo(p.x + ww / 2, yy);
    ctx.closePath(); ctx.fill();
  }
}

function drawHouse(ctx, p, size, tone, lit, act) {
  const w = Math.min(170, size * p.scale * 1.5), h = Math.min(120, size * p.scale);
  if (w < 4) return;
  const walls = ['#f2e3c9', '#e8b4a0', '#cfe0ea', '#f6d8a8', '#e5c7d8'];
  ctx.fillStyle = act === 2 ? '#33465e' : walls[Math.floor(tone * walls.length) % walls.length];
  ctx.fillRect(p.x - w / 2, p.y - h, w, h);
  ctx.fillStyle = act === 2 ? '#131f33' : '#8a3b2e';
  ctx.beginPath(); ctx.moveTo(p.x - w * 0.58, p.y - h); ctx.lineTo(p.x, p.y - h * 1.45); ctx.lineTo(p.x + w * 0.58, p.y - h);
  ctx.closePath(); ctx.fill();
  if (lit) {
    ctx.fillStyle = '#ffd97a';
    const cols = Math.max(1, Math.floor(w / 16)), rows = Math.max(1, Math.floor(h / 18));
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      if ((i * 7 + j * 13 + Math.floor(tone * 40)) % 3) continue;
      ctx.fillRect(p.x - w / 2 + 4 + i * (w - 8) / cols, p.y - h + 5 + j * (h - 8) / rows, 4.5, 5.5);
    }
  }
}

function drawBoat(ctx, p, size, tone, act, t) {
  const w = Math.min(210, size * p.scale * 2.1), h = Math.min(95, size * p.scale);
  if (w < 5) return;
  const bob = Math.sin(t * 1.7 + p.x * 0.02) * h * 0.05;
  ctx.fillStyle = tone > 0.5 ? '#b23a2e' : '#20506e';
  ctx.beginPath();
  ctx.moveTo(p.x - w / 2, p.y + bob); ctx.lineTo(p.x + w / 2, p.y + bob);
  ctx.lineTo(p.x + w * 0.34, p.y + h * 0.42 + bob); ctx.lineTo(p.x - w * 0.34, p.y + h * 0.42 + bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4ead2';
  ctx.fillRect(p.x - w * 0.16, p.y - h * 0.52 + bob, w * 0.32, h * 0.52);
  ctx.strokeStyle = 'rgba(40,30,20,0.8)'; ctx.lineWidth = Math.max(1, h * 0.05);
  ctx.beginPath(); ctx.moveTo(p.x + w * 0.22, p.y + bob); ctx.lineTo(p.x + w * 0.22, p.y - h * 1.25 + bob); ctx.stroke();
  ctx.fillStyle = act === 2 ? '#ffe9a8' : '#ffffff';
  ctx.beginPath(); ctx.arc(p.x + w * 0.22, p.y - h * 1.25 + bob, Math.max(1.6, h * 0.09), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + h * 0.5 + bob, w * 0.62, h * 0.16, 0, 0, Math.PI * 2); ctx.stroke();
}

function drawLandmark(ctx, flight, mark, act, t) {
  const p = project(flight, mark.x, mark.y, 0);
  if (!p || p.forward > 5200 || p.forward < 320) return;
  const s = Math.min(1.6, p.scale);
  if (mark.kind === 'lighthouse') {
    if (p.forward < 560) return;
    const h = Math.min(240, mark.size * s * 2.6), w = Math.min(64, mark.size * s * 0.62);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#d63c2f' : '#f7f2e4';
      ctx.fillRect(p.x - w / 2 + i * w * 0.03, p.y - h * (i + 1) / 5, w * (1 - i * 0.06), h / 5);
    }
    ctx.fillStyle = '#26324a'; ctx.fillRect(p.x - w * 0.42, p.y - h - 12 * s, w * 0.84, 14 * s);
    const beam = 0.5 + 0.5 * Math.sin(t * 1.6);
    const bg = ctx.createLinearGradient(p.x, p.y - h, p.x + 420 * s * 4, p.y - h + 60);
    bg.addColorStop(0, `rgba(255,240,180,${0.5 * beam + 0.18})`); bg.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(p.x, p.y - h - 6 * s);
    ctx.lineTo(p.x + Math.min(520, 1500 * s), p.y - h - Math.min(60, 90 * s)); ctx.lineTo(p.x + Math.min(520, 1500 * s), p.y - h + Math.min(80, 130 * s));
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff6c9';
    ctx.beginPath(); ctx.arc(p.x, p.y - h - 5 * s, Math.max(3, 11 * s), 0, Math.PI * 2); ctx.fill();
  } else if (mark.kind === 'crane') {
    ctx.strokeStyle = '#37455e'; ctx.lineWidth = Math.max(2, 7 * s);
    for (const off of [-70, 0, 70]) {
      const q = project(flight, mark.x + off, mark.y, 0); if (!q) continue;
      const h = 150 * q.scale;
      ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x, q.y - h); ctx.lineTo(q.x + 120 * q.scale, q.y - h);
      ctx.lineTo(q.x + 120 * q.scale, q.y - h * 0.72); ctx.stroke();
      ctx.fillStyle = '#e07a2f'; ctx.fillRect(q.x + 104 * q.scale, q.y - h * 0.72, 32 * q.scale, 20 * q.scale);
    }
  } else if (mark.kind === 'lake') {
    ctx.fillStyle = act === 2 ? 'rgba(30,90,140,0.9)' : 'rgba(70,180,220,0.92)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, Math.min(500, 460 * s), Math.min(150, 150 * s), 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = Math.max(1.5, 4 * s);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, Math.min(468, 430 * s), Math.min(132, 132 * s), 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = `bold ${Math.max(11, 30 * s)}px Georgia`; ctx.textAlign = 'center';
    if (s > 0.35) ctx.fillText('MIRROR LAKE', p.x, p.y + 6);
  } else if (mark.kind === 'runway') {
    const near = project(flight, 0, 120, 0), far = project(flight, 0, 1180, 0);
    if (near && far) {
      const nw = 95 * near.scale, fw = 95 * far.scale;
      ctx.fillStyle = act === 2 ? '#1a2436' : '#39424f';
      ctx.beginPath();
      ctx.moveTo(near.x - nw, near.y); ctx.lineTo(near.x + nw, near.y);
      ctx.lineTo(far.x + fw, far.y); ctx.lineTo(far.x - fw, far.y);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.5, 3 * near.scale);
      ctx.setLineDash([18 * near.scale, 14 * near.scale]);
      ctx.beginPath(); ctx.moveTo(near.x, near.y); ctx.lineTo(far.x, far.y); ctx.stroke();
      ctx.setLineDash([]);
      for (let i = 0; i <= 10; i++) {
        const q = project(flight, 0, 120 + i * 106, 0); if (!q) continue;
        for (const side of [-1, 1]) {
          ctx.fillStyle = act === 2 ? '#ffe9a8' : '#ffffff';
          ctx.beginPath(); ctx.arc(q.x + side * 100 * q.scale, q.y, Math.max(2, 6 * q.scale), 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.max(14, 74 * near.scale)}px Georgia`; ctx.textAlign = 'center';
      ctx.fillText('27', near.x, near.y - 26 * near.scale);
    }
  } else if (mark.kind === 'shrine') {
    const h = Math.min(210, 190 * s), w = Math.min(140, 120 * s);
    ctx.fillStyle = '#7a4a34'; ctx.fillRect(p.x - w / 2, p.y - h * 0.55, w, h * 0.55);
    ctx.fillStyle = '#a63d2a';
    ctx.beginPath(); ctx.moveTo(p.x - w * 0.72, p.y - h * 0.55); ctx.lineTo(p.x, p.y - h);
    ctx.lineTo(p.x + w * 0.72, p.y - h * 0.55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(190,235,255,0.9)';
    ctx.fillRect(p.x + w * 0.62, p.y - h * 1.25, w * 0.24, h * 1.25);
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(p.x, p.y - h * 0.34, Math.max(2.5, 10 * s), 0, Math.PI * 2); ctx.fill();
  } else if (mark.kind === 'ship') {
    drawBoat(ctx, p, mark.size * 1.5, 0.2, act, t);
  } else if (mark.kind === 'boat') {
    drawBoat(ctx, p, mark.size, 0.8, act, t);
  }
}

function drawFires(ctx, flight, world, t) {
  for (const fire of world.fires) {
    if (fire.intensity <= 0.03) continue;
    const p = project(flight, fire.x, fire.y, 0);
    if (!p || p.forward > 4600) continue;
    const h = Math.min(150, fire.size * p.scale * 2.4 * fire.intensity);
    if (h < 4) continue;
    // Smoke column leaning with the wind.
    ctx.fillStyle = 'rgba(70,64,70,0.15)';
    for (let i = 0; i < 3; i++) {
      const yy = p.y - h - i * h * 0.55;
      const xx = p.x + i * h * 0.34 + Math.sin(t * 0.9 + fire.phase + i) * 6;
      ctx.beginPath(); ctx.ellipse(xx, yy, h * (0.32 + i * 0.17), h * 0.24, 0, 0, Math.PI * 2); ctx.fill();
    }
    const flicker = 0.82 + 0.28 * Math.sin(t * 11 + fire.phase * 7);
    const g = ctx.createLinearGradient(0, p.y, 0, p.y - h * flicker);
    g.addColorStop(0, '#ff5a1f'); g.addColorStop(0.55, '#ff9e2c'); g.addColorStop(1, '#ffe66d');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(p.x - h * 0.34, p.y);
    ctx.quadraticCurveTo(p.x - h * 0.1, p.y - h * 0.7 * flicker, p.x + h * 0.08, p.y - h * flicker);
    ctx.quadraticCurveTo(p.x + h * 0.3, p.y - h * 0.55, p.x + h * 0.34, p.y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,190,0.95)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y - h * 0.24, h * 0.15, h * 0.24 * flicker, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawThermals(ctx, flight, world, t) {
  for (const th of world.thermals) {
    const base = project(flight, th.x, th.y, 0);
    if (!base || base.forward > 4200) continue;
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = Math.max(1.5, 4 * base.scale);
    for (let ring = 0; ring < 5; ring++) {
      const alt = 90 + ring * 130 + ((t * 46) % 130);
      const p = project(flight, th.x, th.y, alt);
      if (!p) continue;
      ctx.globalAlpha = 0.16 + ring * 0.07;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, Math.min(300, th.radius * p.scale * 0.72), Math.min(70, th.radius * p.scale * 0.2), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Birds circling in the lift.
    ctx.strokeStyle = 'rgba(30,36,54,0.85)'; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const a = t * 0.7 + i * 1.26;
      const p = project(flight, th.x + Math.cos(a) * 210, th.y + Math.sin(a) * 210, 430 + i * 26);
      if (!p) continue;
      const w = Math.max(5, 26 * p.scale);
      ctx.beginPath();
      ctx.moveTo(p.x - w, p.y + Math.sin(t * 6 + i) * 3);
      ctx.quadraticCurveTo(p.x, p.y - w * 0.4, p.x + w, p.y + Math.cos(t * 6 + i) * 3);
      ctx.stroke();
    }
  }
}

export function drawObjectiveMarker(ctx, flight, objective, t) {
  if (!objective) return;
  const p = project(flight, objective.x, objective.y, objective.alt);
  const cx = VIEW.w / 2, cy = VIEW.horizon;
  if (!p || p.x < -160 || p.x > VIEW.w + 160 || p.y < -120 || p.y > VIEW.h + 80) {
    // Off-screen arrow pinned to the edge, pointing at the objective.
    const dx = objective.x - flight.x, dy = objective.y - flight.y;
    const rel = Math.atan2(dx, dy) - flight.heading * Math.PI / 180;
    const ax = cx + Math.sin(rel) * 430, ay = cy - Math.cos(rel) * 190 + 60;
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(rel);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(17, 14); ctx.lineTo(-17, 14); ctx.closePath(); ctx.fill();
    ctx.restore();
    return;
  }
  const dist = Math.hypot(objective.x - flight.x, objective.y - flight.y);
  if (objective.type === 'gate' || objective.type === 'thermal') {
    const r = Math.min(185, Math.max(34, 120 * p.scale));
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = Math.max(4, 13 * p.scale);
    ctx.setLineDash([26 * p.scale + 8, 14 * p.scale + 6]);
    ctx.lineDashOffset = -t * 60;
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.94, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = Math.max(2, 4 * p.scale);
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.62, r * 0.58, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, Math.max(3, 7 * p.scale), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else {
    // Beacon column + pulsing target reticle for rescue/drop/scoop/land.
    const ground = project(flight, objective.x, objective.y, 0);
    if (ground) {
      const g = ctx.createLinearGradient(0, ground.y, 0, ground.y - 340 * ground.scale);
      g.addColorStop(0, 'rgba(255,209,102,0.34)'); g.addColorStop(1, 'rgba(255,209,102,0)');
      ctx.fillStyle = g;
      const bw = Math.min(34, 52 * ground.scale), bh = Math.min(280, 340 * ground.scale);
      ctx.fillRect(ground.x - bw / 2, ground.y - bh, bw, bh);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = Math.max(2.5, 6 * ground.scale);
      const pulse = 1 + 0.12 * Math.sin(t * 4);
      ctx.beginPath();
      ctx.ellipse(ground.x, ground.y, Math.min(320, objective.radius * ground.scale * 0.62 * pulse),
        Math.min(96, objective.radius * ground.scale * 0.19 * pulse), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.font = 'bold 21px Georgia'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(8,12,28,0.72)';
  const label = `${objective.label} · ${Math.round(dist)} m`;
  const w = ctx.measureText(label).width + 26;
  const ly = Math.max(112, p.y - Math.max(52, 140 * p.scale));
  ctx.beginPath(); ctx.roundRect(p.x - w / 2, ly - 24, w, 34, 9); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.fillText(label, p.x, ly);
}

function drawTraffic(ctx, flight, world, t) {
  for (const plane of world.traffic) {
    const a = plane.phase + t * plane.speed;
    const x = plane.cx + Math.cos(a) * plane.radius;
    const y = plane.cy + Math.sin(a) * plane.radius;
    const p = project(flight, x, y, plane.alt);
    if (!p || p.forward > 3800) continue;
    const s = Math.min(1.15, Math.max(0.14, 46 * p.scale));
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(a) * 0.5);
    ctx.fillStyle = plane.color;
    ctx.beginPath(); ctx.ellipse(0, 0, 30 * s, 8 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-4 * s, -26 * s, 9 * s, 52 * s);
    ctx.fillRect(-30 * s, -11 * s, 8 * s, 22 * s);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(28 * s, 0, 3.4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

export function drawWorld(ctx, flight, world, act, t) {
  // Fires belong to Act II; by Act III the rain has won.
  skyGradient(ctx, act);
  drawSunAndStars(ctx, flight, act, t);
  drawFarPeaks(ctx, flight, act);
  drawGround(ctx, flight, act, t);
  // Features far to near so near trees overlap distant ones correctly.
  const visible = [];
  for (const f of world.features) {
    const p = project(flight, f.x, f.y, 0);
    if (p && p.forward > 260 && p.forward < 5200 && p.x > -260 && p.x < VIEW.w + 260) visible.push({ f, p });
  }
  visible.sort((a, b) => b.p.forward - a.p.forward);
  for (const { f, p } of visible) {
    if (f.kind === 'pine') drawPine(ctx, p, f.size, act, f.tone);
    else if (f.kind === 'house') drawHouse(ctx, p, f.size, f.tone, f.lit, act);
    else if (f.kind === 'boat') drawBoat(ctx, p, f.size, f.tone, act, t);
    else if (f.kind === 'tower') {
      const h = f.size * p.scale * 2.2, w = f.size * p.scale * 0.55;
      ctx.fillStyle = act === 2 ? '#2a3850' : '#e8dcc4';
      ctx.fillRect(p.x - w / 2, p.y - h, w, h);
      ctx.fillStyle = '#5a4a72';
      ctx.beginPath(); ctx.moveTo(p.x - w * 0.62, p.y - h); ctx.lineTo(p.x, p.y - h * 1.42); ctx.lineTo(p.x + w * 0.62, p.y - h);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd97a';
      ctx.beginPath(); ctx.arc(p.x, p.y - h * 0.78, Math.max(2.5, 9 * p.scale), 0, Math.PI * 2); ctx.fill();
    } else if (f.kind === 'mesa' || f.kind === 'peak') {
      if ((f.kind === 'mesa' || f.kind === 'peak') && p.forward < 460) continue;
      const w = Math.min(560, f.size * p.scale * 2.1), h = Math.min(220, f.size * p.scale * (f.kind === 'peak' ? 1.15 : 0.62));
      ctx.fillStyle = f.kind === 'peak'
        ? (act === 2 ? 'rgba(24,44,78,0.96)' : 'rgba(104,88,140,0.94)')
        : (act === 2 ? 'rgba(52,44,66,0.96)' : 'rgba(178,104,66,0.95)');
      ctx.beginPath();
      ctx.moveTo(p.x - w / 2, p.y); ctx.lineTo(p.x - w * 0.2, p.y - h); ctx.lineTo(p.x + w * 0.24, p.y - h);
      ctx.lineTo(p.x + w / 2, p.y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.moveTo(p.x - w * 0.2, p.y - h); ctx.lineTo(p.x + w * 0.24, p.y - h);
      ctx.lineTo(p.x + w * 0.1, p.y - h * 0.72); ctx.lineTo(p.x - w * 0.08, p.y - h * 0.72);
      ctx.closePath(); ctx.fill();
      if (f.kind === 'peak') {
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.beginPath();
        ctx.moveTo(p.x - w * 0.09, p.y - h * 0.86); ctx.lineTo(p.x + w * 0.02, p.y - h);
        ctx.lineTo(p.x + w * 0.13, p.y - h * 0.86); ctx.lineTo(p.x + w * 0.04, p.y - h * 0.78);
        ctx.lineTo(p.x - w * 0.02, p.y - h * 0.84); ctx.closePath(); ctx.fill();
      }
    }
  }
  for (const mark of LANDMARKS) drawLandmark(ctx, flight, mark, act, t);
  if (act === 1) drawFires(ctx, flight, world, t);
  drawThermals(ctx, flight, world, t);
  drawTraffic(ctx, flight, world, t);
  drawClouds(ctx, flight, act, t);
  // Act fog wash for depth.
  ctx.fillStyle = ACTS[act].fog;
  ctx.fillRect(0, VIEW.horizon - 60, VIEW.w, 130);
}
