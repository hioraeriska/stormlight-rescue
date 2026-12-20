// The hero aircraft: a twin-float rescue seaplane in chase view, and a lit
// six-gauge cockpit. Drawn large and detailed — it is the cover of the game.
export function drawChaseAircraft(ctx, flight, act, t) {
  const cx = 640 - flight.roll * 1.6;
  const cy = 438 - flight.pitch * 4.2 + Math.sin(t * 2.1) * 3;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(flight.roll * Math.PI / 180 * 0.82);
  ctx.scale(0.84, 0.84);
  // Soft shadow ellipse far below (reads altitude at a glance).
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(0, 196, 240, 30, 0, 0, Math.PI * 2); ctx.fill();

  // Tailplane and fin with rescue stripes.
  ctx.fillStyle = '#c93327';
  ctx.beginPath();
  ctx.moveTo(-118, 58); ctx.lineTo(118, 58); ctx.lineTo(88, 92); ctx.lineTo(-88, 92);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(-118, 66, 236, 9);
  ctx.fillStyle = '#c93327';
  ctx.beginPath();
  ctx.moveTo(-16, 66); ctx.lineTo(0, -34); ctx.lineTo(30, 60); ctx.lineTo(12, 84); ctx.lineTo(-20, 84);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(4, 22, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c93327'; ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('✚', 4, 28);

  // Main wing: broad, striped tips, RESCUE lettering, aileron lines.
  const wing = ctx.createLinearGradient(-330, 0, 330, 0);
  wing.addColorStop(0, '#a8261c'); wing.addColorStop(0.5, '#e0442f'); wing.addColorStop(1, '#a8261c');
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(-338, -6); ctx.quadraticCurveTo(-180, -34, 0, -30);
  ctx.quadraticCurveTo(180, -34, 338, -6);
  ctx.lineTo(318, 34); ctx.quadraticCurveTo(0, 58, -318, 34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-338, 2, 58, 26); ctx.fillRect(280, 2, 58, 26);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(-280, 2, 16, 26); ctx.fillRect(264, 2, 16, 26);
  ctx.strokeStyle = 'rgba(90,16,10,0.55)'; ctx.lineWidth = 3;
  for (const x of [-210, -120, 120, 210]) {
    ctx.beginPath(); ctx.moveTo(x, -18); ctx.lineTo(x * 0.94, 40); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.94)';
  ctx.font = 'bold 27px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('RESCUE', -198, 22);
  ctx.fillText('SR-9 ✚', 198, 22);
  // Navigation lights, strobing.
  const strobe = (t % 1.1) < 0.12;
  ctx.fillStyle = '#ff3b30';
  ctx.beginPath(); ctx.arc(-332, 12, strobe ? 11 : 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2ee66b';
  ctx.beginPath(); ctx.arc(332, 12, strobe ? 11 : 7, 0, Math.PI * 2); ctx.fill();
  if (act === 2) { // landing-light beams in the storm
    for (const x of [-150, 150]) {
      const g = ctx.createLinearGradient(x, 20, x * 1.7, 300);
      g.addColorStop(0, 'rgba(255,244,190,0.5)'); g.addColorStop(1, 'rgba(255,244,190,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x - 14, 18); ctx.lineTo(x + 14, 18);
      ctx.lineTo(x * 1.9 + 90, 310); ctx.lineTo(x * 1.9 - 90, 310); ctx.closePath(); ctx.fill();
    }
  }

  // Fuselage with cheatline, windows and belly tank.
  ctx.fillStyle = '#efe6d2';
  ctx.beginPath();
  ctx.moveTo(-52, 96);
  ctx.quadraticCurveTo(-66, -10, -34, -62);
  ctx.quadraticCurveTo(0, -86, 34, -62);
  ctx.quadraticCurveTo(66, -10, 52, 96);
  ctx.quadraticCurveTo(0, 122, -52, 96);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c93327'; ctx.fillRect(-58, 34, 116, 17);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(-58, 51, 116, 6);
  // Belly water tank with level sight-glass.
  ctx.fillStyle = '#37455e';
  ctx.beginPath(); ctx.roundRect(-40, 76, 80, 42, 14); ctx.fill();
  ctx.fillStyle = '#57b6e8';
  const level = flight.water / 100;
  if (level > 0) ctx.fillRect(-34, 112 - level * 30, 68, level * 30);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px Georgia';
  ctx.fillText(flight.water > 3 ? `${Math.round(flight.water * 24)} L` : 'TANK', 0, 99);
  // Cabin windows with the crew silhouetted.
  for (const x of [-30, 30]) {
    ctx.fillStyle = '#17324e';
    ctx.beginPath(); ctx.roundRect(x - 17, 6, 34, 26, 8); ctx.fill();
    ctx.fillStyle = 'rgba(190,230,255,0.75)';
    ctx.beginPath(); ctx.roundRect(x - 13, 9, 14, 9, 4); ctx.fill();
  }
  // Canopy + pilot helmet and headset.
  const canopy = ctx.createLinearGradient(0, -84, 0, -8);
  canopy.addColorStop(0, 'rgba(170,225,255,0.95)'); canopy.addColorStop(1, 'rgba(40,90,140,0.95)');
  ctx.fillStyle = canopy;
  ctx.beginPath();
  ctx.moveTo(-36, -6); ctx.quadraticCurveTo(-34, -66, 0, -78);
  ctx.quadraticCurveTo(34, -66, 36, -6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(0, -38, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c93327';
  ctx.beginPath(); ctx.arc(0, -44, 18, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-19, -46, 38, 7);
  ctx.strokeStyle = '#26324a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, -38, 19, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath(); ctx.ellipse(-14, -58, 12, 20, -0.5, 0, Math.PI * 2); ctx.fill();

  // Engine cowling, exhausts and blurred propeller disc.
  ctx.fillStyle = '#26324a';
  ctx.beginPath(); ctx.ellipse(0, -72, 40, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(220,235,250,0.34)';
  ctx.beginPath(); ctx.ellipse(0, -78, 118, 118, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(240,248,255,0.5)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(0, -78, 118, 118, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.save(); ctx.translate(0, -78); ctx.rotate(t * 38);
  ctx.fillStyle = 'rgba(38,44,60,0.72)';
  for (let i = 0; i < 3; i++) {
    ctx.rotate(Math.PI * 2 / 3);
    ctx.beginPath(); ctx.ellipse(0, -66, 13, 58, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(0, -78, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c93327';
  ctx.beginPath(); ctx.arc(0, -78, 7, 0, Math.PI * 2); ctx.fill();

  // Floats on struts, spray rails, retractable gear hint.
  for (const side of [-1, 1]) {
    ctx.strokeStyle = '#37455e'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(side * 34, 70); ctx.lineTo(side * 118, 138); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(side * 20, 96); ctx.lineTo(side * 118, 138); ctx.stroke();
    const fl = ctx.createLinearGradient(0, 128, 0, 176);
    fl.addColorStop(0, '#f2ead8'); fl.addColorStop(1, '#b9a888');
    ctx.fillStyle = fl;
    ctx.beginPath();
    ctx.moveTo(side * 118 - 96, 140);
    ctx.quadraticCurveTo(side * 118 - 30, 122, side * 118 + 78, 134);
    ctx.quadraticCurveTo(side * 118 + 96, 150, side * 118 + 60, 166);
    ctx.lineTo(side * 118 - 72, 168);
    ctx.quadraticCurveTo(side * 118 - 100, 158, side * 118 - 96, 140);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c93327'; ctx.fillRect(side * 118 - 84, 140, 168, 9);
    if (flight.gearDown) {
      ctx.fillStyle = '#1c2434';
      ctx.beginPath(); ctx.arc(side * 118, 182, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9fb4c8';
      ctx.beginPath(); ctx.arc(side * 118, 182, 7, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Winch cable + hook when rescue work is near (drawn by main via flag).
  if (flight.winchOut) {
    ctx.strokeStyle = 'rgba(20,26,40,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(48, 60); ctx.lineTo(74, 196); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(74, 204, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#26324a'; ctx.font = 'bold 12px Georgia';
    ctx.fillText('✚', 74, 208);
  }
  ctx.restore();
}

function gauge(ctx, x, y, r, label, value, min, max, unit, color) {
  ctx.fillStyle = '#101827';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c8a24a'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i / 10 * Math.PI * 1.5;
    const inner = i % 5 === 0 ? r * 0.72 : r * 0.82;
    ctx.strokeStyle = '#e8eef6'; ctx.lineWidth = i % 5 === 0 ? 3 : 1.6;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * inner, y + Math.sin(a) * inner);
    ctx.lineTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92);
    ctx.stroke();
  }
  const frac = Math.min(1, Math.max(0, (value - min) / (max - min)));
  const a = Math.PI * 0.75 + frac * Math.PI * 1.5;
  ctx.strokeStyle = color; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2ead8'; ctx.font = `bold ${Math.round(r * 0.34)}px Georgia`; ctx.textAlign = 'center';
  ctx.fillText(label, x, y + r * 0.58);
  ctx.font = `${Math.round(r * 0.3)}px Georgia`; ctx.fillStyle = '#9fb4c8';
  ctx.fillText(unit, x, y + r * 0.86);
}

export function drawCockpit(ctx, flight, act, t) {
  // Windshield pillars and glareshield.
  ctx.fillStyle = '#1a2233';
  ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 300); ctx.lineTo(150, 470); ctx.lineTo(210, 720);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1280, 720); ctx.lineTo(1280, 300); ctx.lineTo(1130, 470); ctx.lineTo(1070, 720);
  ctx.closePath(); ctx.fill();
  // Nose + propeller ahead of the panel.
  ctx.fillStyle = '#c93327';
  ctx.beginPath(); ctx.ellipse(640, 452, 150, 44, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = 'rgba(220,235,250,0.3)';
  ctx.beginPath(); ctx.ellipse(640, 392, 130, 130, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(640, 392); ctx.rotate(t * 38);
  ctx.fillStyle = 'rgba(38,44,60,0.66)';
  for (let i = 0; i < 3; i++) {
    ctx.rotate(Math.PI * 2 / 3);
    ctx.beginPath(); ctx.ellipse(0, -72, 14, 64, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(640, 392, 16, 0, Math.PI * 2); ctx.fill();
  // Instrument panel: six lit gauges, warning lamps, placards.
  const panel = ctx.createLinearGradient(0, 470, 0, 720);
  panel.addColorStop(0, '#2c3850'); panel.addColorStop(1, '#141c2c');
  ctx.fillStyle = panel;
  ctx.beginPath(); ctx.roundRect(170, 472, 940, 248, 26); ctx.fill();
  ctx.strokeStyle = '#c8a24a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(170, 472, 940, 248, 26); ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('STORMLIGHT RESCUE · SR-9', 640, 502);
  gauge(ctx, 300, 616, 56, 'KM/H', flight.speed, 0, 340, `${Math.round(flight.speed)}`, '#7be0a3');
  gauge(ctx, 452, 616, 56, 'ALT', flight.alt, 0, 900, `${Math.round(flight.alt)} m`, '#8ecae6');
  gauge(ctx, 604, 616, 56, 'HDG', flight.heading, 0, 360, `${String(Math.round(flight.heading)).padStart(3, '0')}°`, '#ffd166');
  gauge(ctx, 756, 616, 56, 'RPM', flight.throttle * 100, 0, 100, `${Math.round(flight.throttle * 100)}%`, '#ffb703');
  gauge(ctx, 908, 616, 56, 'FUEL', flight.fuel, 0, 100, `${Math.round(flight.fuel)}%`, '#ef476f');
  gauge(ctx, 1046, 616, 48, 'WATER', flight.water, 0, 100, `${Math.round(flight.water * 24)} L`, '#57b6e8');
  // Warning lamps row.
  const lamps = [
    ['STALL', flight.stalled, '#ff3b30'], ['GEAR', flight.gearDown, '#2ee66b'],
    ['FLAP', flight.flaps, '#ffd166'], ['SCOOP', flight.scooping, '#57b6e8'],
    ['WINCH', !!flight.winchOut, '#ef476f'],
  ];
  lamps.forEach(([label, on, color], i) => {
    const x = 420 + i * 112;
    ctx.fillStyle = on ? color : '#2a3448';
    ctx.beginPath(); ctx.arc(x, 530, 9, 0, Math.PI * 2); ctx.fill();
    if (on) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(x - 3, 526, 4, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#c9d6e8'; ctx.font = 'bold 12px Georgia';
    ctx.fillText(label, x, 554);
  });
  // Yoke that rolls with the pilot's bank.
  ctx.save(); ctx.translate(640, 742); ctx.rotate(flight.roll * Math.PI / 180 * 0.7);
  ctx.strokeStyle = '#0e1422'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, 62, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.strokeStyle = '#c8a24a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, 62, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.restore();
}
