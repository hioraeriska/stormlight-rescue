// Particles: scoop spray, drop plume, smoke, sparks, rain, rescue confetti.
export function createEffects() {
  const particles = [];
  function spawn(kind, x, y, vx, vy, life, size, color) {
    if (particles.length > 900) particles.splice(0, particles.length - 900);
    particles.push({ kind, x, y, vx, vy, life, maxLife: life, size, color });
  }
  return {
    spray(cx, cy) {
      for (let i = 0; i < 7; i++) spawn('spray', cx + (Math.random() - 0.5) * 300, cy + 40,
        (Math.random() - 0.5) * 260, 60 + Math.random() * 160, 0.8, 3 + Math.random() * 6, 'rgba(210,240,255,0.85)');
    },
    waterPlume(cx, cy) {
      for (let i = 0; i < 90; i++) spawn('drop', cx + (Math.random() - 0.5) * 180, cy + 30,
        (Math.random() - 0.5) * 120, 130 + Math.random() * 220, 1.6, 4 + Math.random() * 9, 'rgba(140,210,255,0.8)');
    },
    sparks(cx, cy) {
      for (let i = 0; i < 36; i++) spawn('spark', cx, cy,
        (Math.random() - 0.5) * 520, (Math.random() - 0.5) * 380, 0.7, 2 + Math.random() * 4, '#ffb703');
    },
    confetti(cx, cy) {
      const colors = ['#ffd166', '#06d6a0', '#ef476f', '#8ecae6', '#ffffff'];
      for (let i = 0; i < 70; i++) spawn('confetti', cx, cy,
        (Math.random() - 0.5) * 620, -80 - Math.random() * 260, 1.8, 4 + Math.random() * 5, colors[i % colors.length]);
    },
    rain(width, height) {
      for (let i = 0; i < 5; i++) spawn('rain', Math.random() * width, -10,
        -140, 620 + Math.random() * 240, height / 700, 1.6, 'rgba(170,210,255,0.55)');
    },
    step(dt) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        if (p.kind === 'confetti') p.vy += 300 * dt;
        if (p.kind === 'drop') p.vy += 260 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
      }
    },
    draw(ctx) {
      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        if (p.kind === 'rain') ctx.fillRect(p.x, p.y, 1.6, 15);
        else if (p.kind === 'confetti') ctx.fillRect(p.x, p.y, p.size, p.size * 0.6);
        else { ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
    },
  };
}
