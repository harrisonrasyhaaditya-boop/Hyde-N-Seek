/* ============================================================
   AUDIO (audio.js) - BGM + SFX sintetis lewat WebAudio (tanpa file audio)
   API:  AUDIO.music('menu' | 'hide' | 'hunter' | null)   ganti / hentikan BGM
         AUDIO.sfx('nama')                               mainkan efek suara
         AUDIO.setVolumes(musik 0-100, sfx 0-100)        dipanggil dari slider Settings
         AUDIO.duck(true/false)                          kecilkan BGM saat pause
   Mau ganti dengan file mp3/ogg sendiri? Cukup ubah isi music()/sfx() di sini,
   pemanggilnya di game.js tidak perlu disentuh.
   ============================================================ */
(() => {
  const NOOP = { music() {}, sfx() {}, setVolumes() {}, duck() {}, unlock() {} };
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) { window.AUDIO = NOOP; return; }
  let ctx;
  try { ctx = new AC(); } catch (e) { window.AUDIO = NOOP; return; }

  /* ---------- MIX: angka keras-pelan ada di sini ---------- */
  const MIX = { music: 0.30, sfx: 0.75, duck: 0.35 };

  /* ---------- rantai output: musik & sfx -> compressor -> speaker ---------- */
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.2;
  comp.connect(ctx.destination);
  const musicOut = ctx.createGain(), duckG = ctx.createGain(), sx = ctx.createGain();
  musicOut.connect(duckG); duckG.connect(comp); sx.connect(comp);

  // echo bersama untuk nada melodi (bikin suasana lebih "luas")
  const dly = ctx.createDelay(1), fb = ctx.createGain(), dlyOut = ctx.createGain();
  dly.delayTime.value = 0.33; fb.gain.value = 0.35; dlyOut.gain.value = 0.5;
  dly.connect(fb); fb.connect(dly); dly.connect(dlyOut); dlyOut.connect(musicOut);

  let vm = 0.7, vs = 0.7, ducked = false;
  function setVolumes(m, s) {
    vm = Math.min(1, Math.max(0, m / 100)); vs = Math.min(1, Math.max(0, s / 100));
    const now = ctx.currentTime;   // kurva kuadrat: slider terasa lebih natural di telinga
    musicOut.gain.setTargetAtTime(vm * vm * MIX.music, now, 0.03);
    sx.gain.setTargetAtTime(vs * vs * MIX.sfx, now, 0.03);
  }
  musicOut.gain.value = vm * vm * MIX.music; sx.gain.value = vs * vs * MIX.sfx;
  function duck(on) {
    if (on === ducked) return;
    ducked = on; duckG.gain.setTargetAtTime(on ? MIX.duck : 1, ctx.currentTime, 0.08);
  }

  /* ---------- helper sintesis ---------- */
  const mtof = n => 440 * Math.pow(2, (n - 69) / 12);
  const nbuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  { const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }

  // nada: o = {type, v(volume), a(attack), to(glide ke freq), lp/lp2(lowpass), q, sus, rel, det}
  function tone(t, f, d, out, o = {}) {
    const osc = ctx.createOscillator(), g = ctx.createGain(); let n = osc;
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + d);
    if (o.det) osc.detune.value = o.det;
    if (o.lp) {
      const b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.Q.value = o.q || 1;
      b.frequency.setValueAtTime(o.lp, t);
      if (o.lp2) b.frequency.exponentialRampToValueAtTime(o.lp2, t + d);
      osc.connect(b); n = b;
    }
    const v = o.v ?? 0.15, a = Math.min(o.a ?? 0.004, d * 0.5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    if (o.sus) {   // tahan volume lalu lepas pelan (untuk pad / drone)
      const r = Math.min(o.rel ?? 0.2, d - a);
      g.gain.setValueAtTime(v, t + d - r); g.gain.linearRampToValueAtTime(0.0001, t + d);
    } else g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    n.connect(g); g.connect(out);
    osc.start(t); osc.stop(t + d + 0.03);
  }
  // derau: o = {type filter, f, f2, q}
  function noise(t, d, v, out, o = {}) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = nbuf; f.type = o.type || 'highpass'; f.Q.value = o.q || 1;
    f.frequency.setValueAtTime(o.f || 6000, t);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f); f.connect(g); g.connect(out);
    s.start(t, Math.random() * 0.4); s.stop(t + d + 0.02);
  }
  const kick = (t, out, v = 0.5) => tone(t, 160, 0.15, out, { type: 'sine', to: 42, v, a: 0.002 });

  /* ============================================================
     BGM - tiap lagu = pola 64 step (16th note); step(s, waktu, {d: kering, w: berecho}, durasiStep)
     ============================================================ */
  const HIDE_LEAD = { 0: 76, 6: 75, 10: 71, 16: 72, 22: 71, 26: 67, 32: 76, 38: 75, 42: 79, 48: 78, 54: 75, 58: 71 };
  const TRACKS = {
    // Main menu: tenang & sedikit melankolis (Am - F - C - G)
    menu: {
      bpm: 84, len: 64,
      step(s, t, o, sd) {
        const b = s >> 4, p = s & 15, ch = [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]][b];
        if (p === 0) ch.forEach(n => tone(t, mtof(n), sd * 16, o.w, { type: 'triangle', v: 0.05, a: 0.5, sus: 1, rel: 0.8, lp: 1800 }));
        if (p === 0 || p === 10) tone(t, mtof(ch[0] - 12), sd * 6, o.d, { type: 'sine', v: 0.22, a: 0.01 });
        if (p % 2 === 0) tone(t, mtof(ch[[0, 1, 2, 1, 2, 1, 0, 2][p >> 1]] + 12), sd * 3, o.w, { type: 'triangle', v: 0.09, lp: 3000 });
        if (p % 4 === 2) noise(t, 0.04, 0.02, o.d, { f: 7500 });
      }
    },
    // Mode HIDE: tegang, pelan, bass berdenyut + denting melodi jarang
    hide: {
      bpm: 104, len: 64,
      step(s, t, o, sd) {
        const b = s >> 4, p = s & 15, root = [40, 40, 36, 38][b], pad = [[52, 55, 59], [52, 53, 59], [48, 52, 55], [50, 54, 57]][b];
        if (p === 0) pad.forEach(n => tone(t, mtof(n), sd * 16, o.w, { type: 'sine', v: 0.05, a: 0.8, sus: 1, rel: 1 }));
        if (p % 2 === 0) tone(t, mtof(root + (p === 14 ? 7 : 0)), sd * 1.6, o.d, { type: 'sawtooth', v: 0.12, lp: 380, lp2: 160, q: 4 });
        if (p === 0 || p === 10) kick(t, o.d, 0.28);
        if (p % 4 === 2) noise(t, 0.04, 0.035, o.d, { f: 7000 });
        const L = HIDE_LEAD[s];
        if (L) { tone(t, mtof(L), sd * 6, o.w, { type: 'sine', v: 0.1 }); tone(t, mtof(L) * 1.005, sd * 6, o.w, { type: 'triangle', v: 0.03 }); }
      }
    },
    // Mode HUNTER: cepat & agresif
    hunter: {
      bpm: 150, len: 64,
      step(s, t, o, sd) {
        const b = s >> 4, p = s & 15, root = [40, 40, 43, 38][b], ch = [[64, 67, 71, 76], [64, 67, 71, 76], [67, 71, 74, 79], [62, 66, 69, 74]][b];
        if (p % 4 === 0) kick(t, o.d, 0.5);
        if (p === 4 || p === 12) { noise(t, 0.13, 0.22, o.d, { type: 'bandpass', f: 1900, q: 0.8 }); tone(t, 200, 0.09, o.d, { type: 'triangle', to: 120, v: 0.12 }); }
        if (p % 2 === 0) noise(t, 0.03, 0.05, o.d, { f: 8000 });
        if (p === 14) noise(t, 0.12, 0.05, o.d, { f: 6500 });
        if (p % 2 === 0) tone(t, mtof(root + [0, 0, 12, 0, 0, 12, 7, 10][p >> 1]), sd * 1.7, o.d, { type: 'sawtooth', v: 0.14, lp: 700, lp2: 250, q: 3 });
        if ((b & 1) || p % 2 === 0) tone(t, mtof(ch[p & 3]), sd * 1.5, o.w, { type: 'square', v: 0.045, lp: 2600 });
      }
    }
  };

  let cur = null, curName, nextT = 0, stepI = 0;
  function music(name) {
    name = name || null;
    if (name === curName) return;
    curName = name;
    if (cur) {   // lagu lama fade-out
      const c = cur, now = ctx.currentTime; cur = null;
      c.bus.gain.setTargetAtTime(0, now, 0.12); c.snd.gain.setTargetAtTime(0, now, 0.1);
      setTimeout(() => { try { c.bus.disconnect(); c.wet.disconnect(); c.snd.disconnect(); } catch (e) {} }, 1500);
    }
    if (!name || !TRACKS[name]) return;
    const bus = ctx.createGain(), wet = ctx.createGain(), snd = ctx.createGain();
    bus.gain.value = 0; bus.gain.setTargetAtTime(1, ctx.currentTime, 0.12);
    snd.gain.value = 0.35;
    wet.connect(bus); wet.connect(snd); snd.connect(dly); bus.connect(musicOut);
    cur = { def: TRACKS[name], bus, wet, snd, o: { d: bus, w: wet } };
    stepI = 0; nextT = ctx.currentTime + 0.06;
  }
  setInterval(() => {   // scheduler: jadwalkan nada ~0.2 detik ke depan
    if (!cur || ctx.state !== 'running') return;
    const sd = 60 / cur.def.bpm / 4;
    if (nextT < ctx.currentTime) nextT = ctx.currentTime + 0.02;   // kejar kalau sempat lag
    while (nextT < ctx.currentTime + 0.2) {
      cur.def.step(stepI % cur.def.len, nextT, cur.o, sd);
      nextT += sd; stepI++;
    }
  }, 50);

  /* ============================================================
     SFX
     ============================================================ */
  const SFX = {
    click: t => tone(t, 700, 0.07, sx, { type: 'square', to: 1100, v: 0.09 }),
    step: t => {
      noise(t, 0.035, 0.05, sx, { type: 'lowpass', f: 1400 });
      tone(t, 130 + Math.random() * 20, 0.05, sx, { type: 'sine', to: 70, v: 0.07 });
    },
    boost: t => [72, 76, 79, 84, 88].forEach((n, i) => tone(t + i * 0.055, mtof(n), 0.16, sx, { type: 'square', v: 0.1, lp: 4000 })),
    hunter: t => {   // berubah jadi hunter
      tone(t, 90, 0.7, sx, { type: 'sine', to: 35, v: 0.5 });
      tone(t, 120, 0.55, sx, { type: 'sawtooth', to: 900, v: 0.14, lp: 2500, a: 0.02 });
      noise(t, 0.6, 0.15, sx, { type: 'bandpass', f: 300, f2: 5000, q: 1.2 });
      [64, 71, 76].forEach(n => tone(t + 0.3, mtof(n), 0.5, sx, { type: 'square', v: 0.07, lp: 3000 }));
    },
    hide: t => {     // kembali ke mode hide
      tone(t, 800, 0.45, sx, { type: 'triangle', to: 110, v: 0.2 });
      noise(t, 0.35, 0.08, sx, { type: 'bandpass', f: 4000, f2: 300 });
    },
    kill: t => {     // enemy dikalahkan
      noise(t, 0.16, 0.25, sx, { type: 'bandpass', f: 1500, f2: 400, q: 0.7 });
      tone(t, 420, 0.2, sx, { type: 'square', to: 70, v: 0.15, lp: 2500 });
      tone(t + 0.09, mtof(91), 0.12, sx, { type: 'square', v: 0.08 });
      tone(t + 0.15, mtof(96), 0.2, sx, { type: 'square', v: 0.08 });
    },
    hit: t => {      // player kena enemy
      tone(t, 240, 0.4, sx, { type: 'sawtooth', to: 45, v: 0.28, lp: 1200 });
      noise(t, 0.25, 0.22, sx, { type: 'lowpass', f: 2500, f2: 200 });
    },
    hint: t => {     // firasat sebelum berubah jadi hunter
      tone(t, 55, 1.8, sx, { type: 'sine', v: 0.3, a: 0.5, sus: 1, rel: 1 });
      tone(t, 58.3, 1.8, sx, { type: 'triangle', v: 0.12, a: 0.5, sus: 1, rel: 1 });
      tone(t + 0.2, 311, 1.4, sx, { type: 'sine', v: 0.04, a: 0.4, sus: 1, rel: 0.8 });
    },
    tick: t => tone(t, 1400, 0.05, sx, { type: 'square', v: 0.07 }),   // hitung mundur hunter
    win: t => {
      [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => tone(t + i * 0.09, mtof(n), 0.25, sx, { type: 'square', v: 0.1, lp: 4500 }));
      [72, 76, 79, 84].forEach(n => tone(t + 0.7, mtof(n), 1.1, sx, { type: 'triangle', v: 0.1, a: 0.01 }));
    },
    lose: t => {
      [67, 63, 60, 55].forEach((n, i) => tone(t + i * 0.28, mtof(n), 0.45, sx, { type: 'sawtooth', v: 0.12, lp: 1500 }));
      tone(t + 1.2, mtof(43), 1.6, sx, { type: 'sawtooth', v: 0.16, lp: 600, a: 0.02, sus: 1, rel: 1.2 });
    }
  };
  function sfx(name) {
    if (ctx.state !== 'running' || !SFX[name]) return;   // belum ada interaksi user -> diam (aturan autoplay browser)
    SFX[name](ctx.currentTime + 0.005);
  }

  /* ---------- browser baru mengizinkan suara setelah interaksi user ---------- */
  const unlock = () => { if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {}); };
  ['pointerdown', 'keydown', 'touchend'].forEach(ev => addEventListener(ev, unlock, { capture: true }));
  document.addEventListener('visibilitychange', () => {   // tab di-background -> senyap
    if (document.hidden) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {});
  });

  window.AUDIO = { music, sfx, setVolumes, duck, unlock, ctx, out: comp };
})();