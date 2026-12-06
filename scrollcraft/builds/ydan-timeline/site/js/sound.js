// Sound for the timeline: synthesized SFX + a placeholder music loop, all Web Audio.
// Nothing plays until the visitor turns sound on (a user gesture), and it can be turned off at any time.
// The music is a generated placeholder; Sound.useTrack(url) swaps in a real, licensed track.
(() => {
  let ctx = null, master, musicBus, sfxBus, analyser, noiseBuf, on = false;
  let timer = null, nextT = 0, step = 0, trackEl = null, trackNode = null;
  const BPM = 104, STEP = 60 / BPM / 4; // 16th notes
  const MUSIC = 0.3;
  const MUSIC_ENABLED = true; // ambience bed (assets/ambience.mp3, CC0) under the effects

  function init() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0;
    analyser = ctx.createAnalyser(); analyser.fftSize = 1024;
    master.connect(analyser); analyser.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = MUSIC; musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.85; sfxBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const now = () => ctx.currentTime;
  function env(g, t, a, peak, dcy) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dcy);
  }
  function noise(t, dur) { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.start(t); s.stop(t + dur + 0.05); return s; }
  function duck(t, dur) {
    if (held) return; // a video is playing: the music stays silent
    const g = musicBus.gain; g.cancelScheduledValues(t);
    g.setTargetAtTime(MUSIC * 0.45, t, 0.03); g.setTargetAtTime(MUSIC, t + dur, 0.12);
  }

  /* ---------------- SFX ---------------- */
  // Whoosh: filtered noise sweeping in the direction of travel
  const emit = (d) => dispatchEvent(new CustomEvent("sfx", { detail: d }));
  function whoosh(dir = 1, dur = 0.55) {
    if (!on) return; const t = now(); emit(dur);
    const n = noise(t, dur), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    bp.type = "bandpass"; bp.Q.value = 1.1;
    const [f0, f1] = dir > 0 ? [320, 2800] : [2800, 320];
    bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, dur * 0.62, 0.55, dur * 0.38);
    n.connect(bp).connect(g).connect(sfxBus); duck(t, dur);
  }
  // Zoom push: rising air plus a tonal riser
  function zoom(dur = 0.7, dir = 1) {
    if (!on) return; const t = now(); emit(dur);
    const n = noise(t, dur), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    bp.type = "bandpass"; bp.Q.value = 2.2;
    bp.frequency.setValueAtTime(dir > 0 ? 220 : 3600, t); bp.frequency.exponentialRampToValueAtTime(dir > 0 ? 3600 : 220, t + dur);
    env(g, t, dur * 0.8, 0.4, dur * 0.25); n.connect(bp).connect(g).connect(sfxBus);
    const o = ctx.createOscillator(), og = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(dir > 0 ? 90 : 340, t); o.frequency.exponentialRampToValueAtTime(dir > 0 ? 340 : 90, t + dur);
    env(og, t, dur * 0.85, 0.12, dur * 0.2); o.connect(og).connect(sfxBus); o.start(t); o.stop(t + dur + 0.3);
    duck(t, dur);
  }
  // Hit: the landing, a short sub drop with a transient on top
  function hit() {
    if (!on) return; const t = now();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.22);
    env(g, t, 0.005, 0.85, 0.32); o.connect(g).connect(sfxBus); o.start(t); o.stop(t + 0.4);
    const n = noise(t, 0.04), hp = ctx.createBiquadFilter(), ng = ctx.createGain();
    hp.type = "highpass"; hp.frequency.value = 2200; env(ng, t, 0.002, 0.28, 0.04);
    n.connect(hp).connect(ng).connect(sfxBus);
  }
  // Tick: button press
  function tick() {
    if (!on) return; const t = now(); emit(0.12);
    const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = "square"; o.frequency.value = 1700; lp.type = "lowpass"; lp.frequency.value = 3000;
    env(g, t, 0.002, 0.07, 0.035); o.connect(lp).connect(g).connect(sfxBus); o.start(t); o.stop(t + 0.06);
  }
  // Scrub: a soft, continuous "film running" texture while the page moves.
  // Filtered noise whose level and brightness follow scroll speed; it fades out the moment scrolling stops.
  let scrubSrc = null, scrubBp = null, scrubGain = null, scrubIdle = 0;
  function scrub(v) {
    if (!on || !ctx) return;
    if (!scrubSrc) {
      scrubSrc = ctx.createBufferSource(); scrubSrc.buffer = noiseBuf; scrubSrc.loop = true;
      scrubBp = ctx.createBiquadFilter(); scrubBp.type = "bandpass"; scrubBp.Q.value = 0.9; scrubBp.frequency.value = 700;
      const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 180;
      scrubGain = ctx.createGain(); scrubGain.gain.value = 0;
      scrubSrc.connect(hp).connect(scrubBp).connect(scrubGain).connect(sfxBus); scrubSrc.start();
    }
    const speed = Math.min(1, Math.abs(v) / 60);            // px per frame -> 0..1
    const t = now();
    scrubGain.gain.setTargetAtTime(speed < 0.02 ? 0 : 0.025 + speed * 0.13, t, 0.04);
    scrubBp.frequency.setTargetAtTime(500 + speed * 2600, t, 0.06);
    if (speed > 0.05) emit(0.15);
    clearTimeout(scrubIdle);
    scrubIdle = setTimeout(() => scrubGain && scrubGain.gain.setTargetAtTime(0, now(), 0.08), 90);
  }

  // Chime: render complete
  function chime() {
    if (!on) return; const t = now();
    [[659.25, 0], [987.77, 0.09], [1318.5, 0.18]].forEach(([f, d]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.value = f; env(g, t + d, 0.01, 0.16, 1.3);
      o.connect(g).connect(sfxBus); o.start(t + d); o.stop(t + d + 1.5);
    });
  }

  /* ---------------- Placeholder music: driving, minimal, minor ---------------- */
  const ROOTS = [55, 43.65, 65.41, 49];                // A1 F1 C2 G1
  const PADS = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]];
  function kick(t) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.12); env(g, t, 0.003, 0.9, 0.26); o.connect(g).connect(musicBus); o.start(t); o.stop(t + 0.32); }
  function hat(t, open) { const n = noise(t, open ? 0.2 : 0.05), hp = ctx.createBiquadFilter(), g = ctx.createGain(); hp.type = "highpass"; hp.frequency.value = 7500; env(g, t, 0.002, open ? 0.12 : 0.08, open ? 0.18 : 0.04); n.connect(hp).connect(g).connect(musicBus); }
  function clap(t) { const n = noise(t, 0.16), bp = ctx.createBiquadFilter(), g = ctx.createGain(); bp.type = "bandpass"; bp.frequency.value = 1500; bp.Q.value = 0.8; env(g, t, 0.003, 0.35, 0.14); n.connect(bp).connect(g).connect(musicBus); }
  function bass(t, f) { const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = "sawtooth"; o.frequency.value = f; lp.type = "lowpass"; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(180, t + 0.2); env(g, t, 0.005, 0.3, 0.22); o.connect(lp).connect(g).connect(musicBus); o.start(t); o.stop(t + 0.3); }
  function pad(t, chord, dur) { chord.forEach((f) => { const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = "sawtooth"; o.frequency.value = f; o.detune.value = (Math.random() - 0.5) * 12; lp.type = "lowpass"; lp.frequency.value = 1100; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.03, t + 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(lp).connect(g).connect(musicBus); o.start(t); o.stop(t + dur + 0.05); }); }
  function schedule() {
    while (nextT < now() + 0.12) {
      const s = step % 16, bar = Math.floor(step / 16) % 4, t = nextT;
      if (s % 4 === 0) kick(t);
      if (s % 2 === 0) hat(t, s === 6 || s === 14);
      if (s === 4 || s === 12) clap(t);
      if ([0, 3, 6, 8, 10, 14].includes(s)) bass(t, ROOTS[bar] * (s === 10 ? 2 : 1));
      if (s === 0) pad(t, PADS[bar], STEP * 16);
      nextT += STEP; step++;
    }
  }

  function startMusic() {
    if (!MUSIC_ENABLED) return;
    if (trackEl) { if (!held) trackEl.play().catch(() => {}); return; }
    nextT = now() + 0.05; step = 0; clearInterval(timer); timer = setInterval(schedule, 25);
  }
  function stopMusic() { clearInterval(timer); timer = null; if (trackEl) trackEl.pause(); }

  async function set(v) {
    if (v && !ctx) init();
    if (!ctx) return;
    on = v;
    const t = now();
    master.gain.cancelScheduledValues(t);
    if (on) { await ctx.resume(); master.gain.setTargetAtTime(0.9, now(), 0.15); startMusic(); }
    else { master.gain.setTargetAtTime(0, t, 0.08); setTimeout(() => { if (!on) { stopMusic(); ctx.suspend(); } }, 400); }
    dispatchEvent(new CustomEvent("soundchange", { detail: on }));
  }

  // Real, licensed music file instead of the placeholder loop
  function useTrack(url) {
    trackEl = new Audio(url); trackEl.loop = true; trackEl.crossOrigin = "anonymous";
    if (!ctx) init();
    trackNode = ctx.createMediaElementSource(trackEl); trackNode.connect(musicBus);
    if (on) { stopMusic(); startMusic(); }
  }

  // RMS of what is actually playing, 0..1, for the meters
  const buf = new Float32Array(1024);
  function level() {
    if (!on || !analyser) return 0;
    analyser.getFloatTimeDomainData(buf);
    let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
    return Math.min(1, Math.sqrt(s / buf.length) * 3.2);
  }

  // Silence the music (not the SFX) while a video is playing on the page
  // A real track pauses and resumes from the same spot; the generated loop just goes silent.
  let held = false;
  function hold(v) {
    if (held === v) return;
    held = v; if (!ctx) return;
    if (trackEl) { if (v) trackEl.pause(); else if (on) trackEl.play().catch(() => {}); return; }
    musicBus.gain.cancelScheduledValues(now());
    musicBus.gain.setTargetAtTime(v ? 0 : MUSIC, now(), 0.2);
  }

  window.Sound = { set, toggle: () => set(!on), isOn: () => on, whoosh, zoom, hit, tick, chime, scrub, level, useTrack, hold, isHeld: () => held };
})();
