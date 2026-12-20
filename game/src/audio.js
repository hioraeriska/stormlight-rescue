// Synthesised sound: radial engine, wind rush, winch, chimes, storm rain.
// Everything is generated with WebAudio — no audio files, no network.
export function createAudio() {
  let ctx = null, engineOsc = null, engineGain = null, windGain = null, master = null;
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
      engineOsc = ctx.createOscillator(); engineOsc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
      engineGain = ctx.createGain(); engineGain.gain.value = 0;
      engineOsc.connect(filter).connect(engineGain).connect(master);
      engineOsc.start();
      const noise = ctx.createBufferSource();
      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      noise.buffer = buf; noise.loop = true;
      const band = ctx.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = 900;
      windGain = ctx.createGain(); windGain.gain.value = 0;
      noise.connect(band).connect(windGain).connect(master);
      noise.start();
      return true;
    } catch { return false; }
  }
  function tone(freq, dur, type = 'sine', vol = 0.22, slide = 0) {
    if (!ensure()) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ctx.currentTime + dur);
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g).connect(master); o.start(); o.stop(ctx.currentTime + dur);
  }
  return {
    start: ensure,
    update(flight, act) {
      if (!ctx) return;
      engineOsc.frequency.value = 42 + flight.throttle * 88 + flight.speed * 0.05;
      engineGain.gain.value = 0.05 + flight.throttle * 0.1;
      windGain.gain.value = Math.min(0.16, flight.speed / 2400) + (act === 2 ? 0.05 : 0);
    },
    chime() { tone(880, 0.35); setTimeout(() => tone(1318, 0.45), 110); },
    centred() { tone(1046, 0.3); setTimeout(() => tone(1568, 0.5), 100); },
    alarm() { tone(660, 0.18, 'square', 0.12); },
    splash() { tone(220, 0.7, 'sine', 0.25, -140); },
    thud() { tone(70, 0.4, 'sine', 0.4, -30); },
    winch() { tone(520, 0.16, 'triangle', 0.14, 120); },
    fanfare() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.6), i * 150)); },
  };
}
