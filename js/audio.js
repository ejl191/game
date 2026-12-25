'use strict';
/* All sound is synthesised: rain, engine, bells, footsteps and a small score that never quite repeats. */
{
const S = window.SG;
const A = S.A = { on: false };
let ctx, master, mus, sfx, verb, noise;
const N = { C: 0, Db: 1, D: 2, Eb: 3, E: 4, F: 5, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
const hz = n => { const m = /^([A-G]b?)(\d)$/.exec(n); return 440 * 2 ** ((N[m[1]] + (+m[2] + 1) * 12 - 69) / 12); };

A.start = () => {
  if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  try { ctx = new AC(); } catch (e) { return; }
  A.on = true; const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.connect(ctx.destination);
  master = ctx.createGain(); master.gain.value = .9; master.connect(comp); mus = ctx.createGain(); sfx = ctx.createGain(); mus.connect(master); sfx.connect(master);
  const len = ctx.sampleRate * 3, ir = ctx.createBuffer(2, len, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2; }
  verb = ctx.createConvolver(); verb.buffer = ir; const vg = ctx.createGain(); vg.gain.value = .55; verb.connect(vg); vg.connect(master);
  noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  A.levels(); ctx.resume().catch(() => {}); setInterval(schedule, 200);
  if (A.want) A.music(A.want); if (A.wantAmb) A.ambience(A.wantAmb);
  document.addEventListener('visibilitychange', () => { if (document.hidden) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {}); });
};
A.levels = () => { if (!ctx) return; mus.gain.setTargetAtTime(S.settings.music * .55, ctx.currentTime, .1); sfx.gain.setTargetAtTime(S.settings.sound, ctx.currentTime, .1); };

/* ---------- instruments ---------- */
const env = (g, t, a, pk, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(pk, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
const pluck = (f, t, v = .2, d = 1.7, out = mus) => { for (const [m, k, dd] of [[1, 1, 1], [2, .35, .6], [3, .16, .35], [4.02, .07, .2]]) { if (f * m > 14000) continue; const o = ctx.createOscillator(), g = ctx.createGain(); o.type = m === 1 ? 'triangle' : 'sine'; o.frequency.value = f * m; env(g, t, .006, v * k, d * dd); o.connect(g); g.connect(out); g.connect(verb); o.start(t); o.stop(t + d * dd + .1); } };
const pad = (f, t, v, len) => { const lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(260, t); lp.frequency.linearRampToValueAtTime(720, t + len * .5); lp.frequency.linearRampToValueAtTime(240, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + len * .4); g.gain.linearRampToValueAtTime(0, t + len * 1.15); for (const c of [-6, 5]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = c; o.connect(lp); o.start(t); o.stop(t + len * 1.2); } lp.connect(g); g.connect(mus); g.connect(verb); };
const bow = (f, t, v, len) => { const o = ctx.createOscillator(), o2 = ctx.createOscillator(), vib = ctx.createOscillator(), vg = ctx.createGain(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.value = o2.frequency.value = f; vib.frequency.value = 5.1; vg.gain.value = f * .005; vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency); lp.type = 'lowpass'; lp.frequency.value = f * 3.2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.25, len * .3)); g.gain.setValueAtTime(v, t + len * .7); g.gain.linearRampToValueAtTime(0, t + len * 1.05); o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(mus); g.connect(verb); for (const q of [o, o2, vib]) { q.start(t); q.stop(t + len * 1.1); } };
const reed = (f, t, v, len, cut = 1500, out = mus) => { const lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = cut; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .07); g.gain.setValueAtTime(v, t + Math.max(.1, len - .08)); g.gain.linearRampToValueAtTime(0, t + len + .05); for (const [m, d, ty, k] of [[1, -4, 'square', .5], [1, 5, 'sawtooth', .6], [2, 0, 'square', .18]]) { const o = ctx.createOscillator(), q = ctx.createGain(); o.type = ty; o.frequency.value = f * m; o.detune.value = d; q.gain.value = k; o.connect(q); q.connect(lp); o.start(t); o.stop(t + len + .1); } lp.connect(g); g.connect(out); g.connect(verb); };
const ding = (f, t, v = .2, d = 3, out = sfx) => { for (const [m, k, dd] of [[1, 1, 1], [2.76, .5, .6], [5.4, .25, .35], [8.9, .1, .2], [.5, .3, 1.1]]) { if (f * m > 14000) continue; const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f * m; env(g, t, .003, v * k, d * dd); o.connect(g); g.connect(out); g.connect(verb); o.start(t); o.stop(t + d * dd + .1); } };
const hiss = (t, dur, v, type, f, q = 1, f2) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; b.type = type; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + dur); b.Q.value = q; env(g, t, Math.min(.01, dur * .2), v, dur); s.connect(b); b.connect(g); g.connect(sfx); s.start(t, Math.random() * 3); s.stop(t + dur + .1); return g; };

/* ---------- score: chords per bar and a tune, both written out ---------- */
const TR = {
  above: { bpm: 80, beats: 3, ch: [['D3', 'A3', 'F4'], ['C3', 'A3', 'E4'], ['Bb2', 'F3', 'D4'], ['A2', 'E3', 'C4'], ['G2', 'D3', 'Bb3'], ['F2', 'D3', 'A3'], ['Bb2', 'F3', 'D4'], ['A2', 'E3', 'Db4']], tune: [[0, 'D5', 2], [2, 'F5', 1], [3, 'E5', 2], [5, 'C5', 1], [6, 'D5', 3], [9, 'A4', 2], [11, 'C5', 1], [12, 'Bb4', 2], [14, 'D5', 1], [15, 'A4', 2], [17, 'F4', 1], [18, 'G4', 1], [19, 'A4', 1], [20, 'Bb4', 1], [21, 'A4', 3]], v: 'pluck', arp: 1, every: 2 },
  chapel: { bpm: 60, beats: 4, ch: [['F2', 'C3', 'Ab3'], ['Db3', 'Ab3', 'F4'], ['Eb3', 'Bb3', 'G4'], ['C3', 'G3', 'Eb4']], tune: [[0, 'C5', 3], [3, 'Eb5', 1], [4, 'F5', 3], [7, 'Ab4', 1], [8, 'G4', 2], [10, 'Bb4', 2], [12, 'C5', 4]], v: 'bow', arp: .4, every: 2 },
  exchange: { bpm: 54, beats: 4, ch: [['D2', 'A2', 'D3'], ['D2', 'Ab2', 'D3'], ['C2', 'G2', 'Eb3'], ['D2', 'A2', 'F3']], tune: [[2, 'A4', 1], [6, 'Ab4', 2], [10, 'G4', 1], [11, 'F4', 1], [12, 'D4', 3]], v: 'pluck', arp: .25, every: 2 },
  /* the same evening from the other side: chapter one's tune turned upside down */
  slack: { bpm: 76, beats: 3, ch: [['Bb2', 'F3', 'D4'], ['G2', 'D3', 'Bb3'], ['Eb3', 'Bb3', 'G4'], ['F2', 'C4', 'A3'], ['D3', 'A3', 'F4'], ['G2', 'D3', 'Bb3'], ['C3', 'G3', 'Eb4'], ['F2', 'C4', 'A3']], tune: [[0, 'D5', 2], [2, 'Bb4', 1], [3, 'C5', 2], [5, 'D5', 1], [6, 'Bb4', 3], [9, 'F5', 2], [11, 'Eb5', 1], [12, 'D5', 2], [14, 'A4', 1], [15, 'Bb4', 2], [17, 'D5', 1], [18, 'C5', 1], [19, 'Bb4', 1], [20, 'G4', 1], [21, 'A4', 3]], v: 'pluck', arp: .8, every: 2 },
  /* “The Herring Queen”, on a harmonium */
  roofs: { bpm: 92, beats: 3, ch: [['F3', 'A3', 'C4'], ['F3', 'A3', 'C4'], ['Bb2', 'F3', 'D4'], ['F3', 'A3', 'C4'], ['D3', 'A3', 'F4'], ['G2', 'D3', 'Bb3'], ['C3', 'G3', 'E4'], ['F2', 'C4', 'A3']], tune: 'herring', v: 'reed', arp: .5, every: 2 },
  under: { bpm: 50, beats: 3, ch: [['F2', 'C3', 'A3'], ['D2', 'A2', 'F3'], ['Bb2', 'F3', 'D4'], ['F2', 'C3', 'A3'], ['D2', 'A2', 'F3'], ['G2', 'D3', 'Bb3'], ['C3', 'G3', 'E4'], ['F2', 'C3', 'A3']], tune: 'herring', v: 'far', arp: .3, every: 1 },
  count: { bpm: 60, beats: 4, ch: [['D2', 'A2', 'F3'], ['Bb2', 'F3', 'D4'], ['G2', 'D3', 'Bb3'], ['A2', 'E3', 'Db4']], tune: [[0, 'A4', 1], [1, 'A4', 1], [2, 'A4', 1], [4, 'Bb4', 1], [5, 'Bb4', 1], [6, 'Bb4', 1], [8, 'D5', 2], [10, 'Bb4', 1], [12, 'A4', 3]], v: 'pluck', arp: .3, every: 1, tick: 1 },
  still: { bpm: 72, beats: 3, ch: [['Bb2', 'F3', 'D4'], ['F2', 'C4', 'A3'], ['G2', 'D3', 'Bb3'], ['Eb3', 'Bb3', 'G4'], ['Bb2', 'F3', 'D4'], ['C3', 'G3', 'Eb4'], ['Eb3', 'Bb3', 'G4'], ['F2', 'C4', 'A3']], tune: [[0, 'F5', 2], [2, 'D5', 1], [3, 'Eb5', 2], [5, 'G5', 1], [6, 'F5', 3], [9, 'Bb5', 2], [11, 'G5', 1], [12, 'F5', 2], [14, 'D5', 1], [15, 'G5', 2], [17, 'Bb5', 1], [18, 'A5', 1], [19, 'G5', 1], [20, 'F5', 1], [21, 'F5', 3]], v: 'pluck', arp: .9, every: 2 }
};
const HERRING = [[0, 'C5', 2], [2, 'D5', 1], [3, 'C5', 1], [4, 'A4', 1], [5, 'F4', 1], [6, 'Bb4', 2], [8, 'D5', 1], [9, 'C5', 3], [12, 'F5', 2], [14, 'E5', 1], [15, 'D5', 1], [16, 'Bb4', 1], [17, 'G4', 1], [18, 'C5', 1], [19, 'Bb4', 1], [20, 'G4', 1], [21, 'F4', 3]]; for (const k in TR) if (TR[k].tune === 'herring') TR[k].tune = HERRING;
let cur = null, next = 0, bar = 0, pass = 0;
A.music = name => { A.want = name; if (!ctx) return; if (cur === name) return; cur = name; next = ctx.currentTime + 1.2; bar = 0; pass = 0; };
function schedule() {
  if (!ctx || !cur || ctx.state !== 'running') return; const T = TR[cur]; if (!T) return; if (next < ctx.currentTime - 1) next = ctx.currentTime + .1;
  while (next < ctx.currentTime + .8) {
    const b = 60 / T.bpm, i = bar % T.ch.length, c = T.ch[i], L = b * T.beats;
    if (i === 0) pass++;
    c.forEach((n, j) => pad(hz(n), next, .035 / (1 + j * .3), L));
    if (T.arp) for (let e = 0; e < T.beats * 2; e++) if (Math.random() < .82 * Math.min(1, T.arp + .2)) pluck(hz(c[[0, 1, 2, 1, 2, 1, 2, 1][e % 8]]) * (e % 4 === 2 ? 2 : 1), next + e * b / 2 + Math.random() * .012, .045 * T.arp * (e ? 1 : 1.4), 1.3);
    if (pass % T.every === 0 || pass > 2 && Math.random() < .3) for (const [bt, n, l] of T.tune) if (bt >= i * T.beats && bt < (i + 1) * T.beats) { const t = next + (bt - i * T.beats) * b; if (T.v === 'bow') bow(hz(n), t, .035, l * b); else if (T.v === 'reed') reed(hz(n), t, .05, l * b); else if (T.v === 'far') reed(hz(n) / 2, t, .022, l * b * .95, 420); else { pluck(hz(n), t, .13, 2.2); if (pass % 4 === 0) bow(hz(n) / 2, t, .022, l * b); } }
    if (T.tick) for (let e = 0; e < T.beats; e++) ding(e % 2 ? 1500 : 1900, next + e * b, .012, .07, mus);
    next += L; bar++;
  }
}

/* ---------- ambience ---------- */
let amb = [];
A.ambience = o => {
  A.wantAmb = o; if (!ctx) return; const t = ctx.currentTime; for (const a of amb) { a.g.gain.setTargetAtTime(0, t, .5); setTimeout(() => a.s.forEach(s => { try { s.stop(); } catch (e) { /* already stopped */ } }), 2500); } amb = [];
  const loop = (v, type, f, q) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; g.gain.setTargetAtTime(v, t, 1); s.connect(b); b.connect(g); g.connect(sfx); s.start(t, Math.random() * 3); amb.push({ g, s: [s] }); return g; };
  if (o.rain) { loop(.05 * o.rain, 'highpass', 2400, .4); loop(.06 * o.rain, 'bandpass', 900, .5); }
  if (o.water) { const g = loop(.09 * o.water, 'lowpass', 320, .6), l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = .23; lg.gain.value = .04 * o.water; l.connect(lg); lg.connect(g.gain); l.start(); amb[amb.length - 1].s.push(l); }
  if (o.fire) loop(.05 * o.fire, 'bandpass', 420, .8);
  if (o.engine) { const g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 190; g.gain.value = 0; g.gain.setTargetAtTime(.17, t, .8); const a = ctx.createOscillator(), b = ctx.createOscillator(), am = ctx.createOscillator(), ag = ctx.createGain(); a.type = 'sawtooth'; a.frequency.value = 43; b.type = 'square'; b.frequency.value = 21.5; am.type = 'square'; am.frequency.value = 5.4; ag.gain.value = .06; am.connect(ag); ag.connect(g.gain); a.connect(lp); b.connect(lp); lp.connect(g); g.connect(sfx); [a, b, am].forEach(q => q.start()); amb.push({ g, s: [a, b, am] }); }
};

/* ---------- effects ---------- */
const FX = {
  step: t => { hiss(t, .07, .05, 'bandpass', 300 + Math.random() * 260, 1.2); hiss(t + .02, .04, .018, 'highpass', 2600); }, tap: t => pluck(740, t, .05, .18, sfx), open: t => { pluck(520, t, .05, .25, sfx); pluck(780, t + .05, .04, .25, sfx); }, close: t => { pluck(780, t, .04, .2, sfx); pluck(520, t + .05, .04, .25, sfx); },
  get: t => ['D5', 'A5', 'D6'].forEach((n, i) => pluck(hz(n), t + i * .08, .12, .9, sfx)), solve: t => ['D5', 'F5', 'A5', 'D6', 'F6'].forEach((n, i) => pluck(hz(n), t + i * .1, .12, 1.6, sfx)), no: t => { pluck(196, t, .09, .25, sfx); pluck(185, t + .1, .08, .35, sfx); },
  bell: t => ding(620, t, .28, 3.2), chime: t => { ding(1240, t, .07, 2.6); ding(1860, t + .07, .05, 2.2); }, toll: t => { ding(118, t, .5, 7); ding(177, t + .01, .2, 6); },
  snip: t => { hiss(t, .05, .32, 'highpass', 4200, 2); ding(2900, t, .07, .5); hiss(t + .13, .06, .4, 'highpass', 5200, 2); ding(3700, t + .13, .1, .9); }, spanner: t => [0, .16, .34].forEach(d => { ding(1500 + Math.random() * 300, t + d, .07, .25); hiss(t + d, .04, .12, 'highpass', 3000); }), clunk: t => { hiss(t, .12, .35, 'lowpass', 420); ding(210, t, .14, .4); },
  cough: t => [0, .32, .62].forEach((d, i) => { hiss(t + d, .2, .35 - i * .06, 'lowpass', 240 - i * 40); }), splash: t => { hiss(t, .5, .25, 'bandpass', 900, .8, 300); hiss(t + .1, .8, .1, 'highpass', 2400); }, pour: t => hiss(t, 1.5, .18, 'bandpass', 1300, 1, 500), whoomp: t => { hiss(t, 1.4, .55, 'lowpass', 130, 1, 700); hiss(t + .15, 2.2, .16, 'bandpass', 600, .7); },
  scrape: t => [0, .2, .42].forEach(d => hiss(t + d, .16, .13, 'bandpass', 2600, 3, 3600)), turn: t => { hiss(t, .1, .12, 'bandpass', 1600, 4); ding(900, t + .08, .06, .3); }, tick: t => { ding(1900, t, .022, .08); hiss(t, .025, .05, 'bandpass', 2400, 3); }, tock: t => { ding(1500, t, .022, .08); hiss(t, .025, .05, 'bandpass', 1700, 3); }, drip: t => pluck(1350 + Math.random() * 200, t, .035, .22, sfx), plonk: t => ding(700 + Math.random() * 60, t, .03, .3), creak: t => { const o = ctx.createOscillator(), g = ctx.createGain(), b = ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(70, t); o.frequency.linearRampToValueAtTime(48, t + 1.6); b.type = 'bandpass'; b.frequency.value = 420; b.Q.value = 5; env(g, t, .3, .2, 1.5); o.connect(b); b.connect(g); g.connect(sfx); g.connect(verb); o.start(t); o.stop(t + 2); },
  whistle: t => HERRING.slice(0, 8).forEach(([b, n, l]) => { const o = ctx.createOscillator(), g = ctx.createGain(), f = hz(n) * 2, at = t + b * .26, d = l * .26; o.type = 'sine'; o.frequency.setValueAtTime(f * .97, at); o.frequency.linearRampToValueAtTime(f, at + .05); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.05, at + .04); g.gain.linearRampToValueAtTime(0, at + d); o.connect(g); g.connect(sfx); g.connect(verb); o.start(at); o.stop(at + d + .05); }),
  honk: t => reed(hz('Bb3'), t, .16, .7, 1300, sfx), chord: t => { for (const n of ['F3', 'A3', 'C4', 'F4']) reed(hz(n), t, .07, 1.7, 1500, sfx); }, giggle: t => [0, .11, .2, .31, .39, .52, .6, .74].forEach((d, i) => pluck(900 + (i % 3) * 130 - i * 22 + Math.random() * 40, t + d, .06, .16, sfx)),
  bubble: t => [0, .12, .2, .37].forEach(d => { const o = ctx.createOscillator(), g = ctx.createGain(), f = 260 + Math.random() * 260; o.frequency.setValueAtTime(f, t + d); o.frequency.exponentialRampToValueAtTime(f * 2.4, t + d + .1); env(g, t + d, .01, .09, .12); o.connect(g); g.connect(sfx); o.start(t + d); o.stop(t + d + .2); }), write: t => [0, .13, .22, .4, .52, .6].forEach(d => hiss(t + d, .09, .06, 'bandpass', 3800, 3, 4600)), pan: t => { ding(330, t, .16, 2.4); ding(495, t + .02, .07, 2); hiss(t, .1, .1, 'lowpass', 600); },
  lens: t => { ding(1660, t, .05, 1.6); hiss(t, .5, .05, 'bandpass', 3000, 6, 5200); }, unlens: t => { ding(1240, t, .04, 1); hiss(t, .35, .04, 'bandpass', 4200, 6, 2200); }, cross: t => { hiss(t, 3.4, .2, 'bandpass', 300, 1.5, 4000); ['D4', 'A4', 'D5', 'F5', 'A5', 'D6', 'E6', 'A6'].forEach((n, i) => pluck(hz(n), t + i * .22, .14, 2.6, sfx)); }, crumble: t => { hiss(t, 3.2, .5, 'lowpass', 160, 1, 60); hiss(t + .3, 2.8, .16, 'highpass', 2600, 1, 5000); }, light: t => ['A4', 'D5', 'A5'].forEach((n, i) => pluck(hz(n), t + i * .06, .08, 1.4, sfx)), purr: t => { for (let i = 0; i < 26; i++) hiss(t + i * .055, .05, .09, 'lowpass', 130); }, sting: t => { bow(hz('D3'), t, .1, 3); bow(hz('Eb4'), t + .1, .05, 3); ding(155, t, .2, 4); }
};
A.play = (n, d = 0) => { if (ctx && ctx.state === 'running' && FX[n]) FX[n](ctx.currentTime + .01 + d); };

/* ---------- optional spoken lines, only where claude.ai offers a voice and the player turns it on ---------- */
let tts = null; A.voiceReady = (async () => { try { if (window.claude && window.claude.use) tts = await window.claude.use('tts'); } catch (e) { tts = null; } A.hasVoice = !!tts; if (A.onVoice) A.onVoice(); })();
const VO = { tove: ['airy', 1.05], other: ['airy', 1.12], captain: ['rounded', .92], capA: ['rounded', .92], dilly: ['glassy', 1.12], teague: ['buttery', .88], lund: ['rounded', 1], bilge: ['buttery', 1.08], shear: ['buttery', .82], agnes: ['glassy', 1.06], wren: ['airy', 1.2], hobday: ['rounded', 1.06], penny: ['buttery', 1] };
let vid = 0; A.speaking = false;
A.speak = (who, text) => { if (!tts || !S.settings.voices || !VO[who]) return; const id = ++vid; A.speaking = true; const [voice, rate] = VO[who]; tts.speak(text.replace(/\*/g, ''), { voice, rate, language: 'en' }).catch(e => { if (e && e.code === 'not_granted') { S.settings.voices = false; tts = null; A.hasVoice = false; } }).finally(() => { if (id === vid) A.speaking = false; }); };
A.hush = () => { if (tts && A.speaking) { vid++; A.speaking = false; try { tts.stop(); } catch (e) { /* nothing playing */ } } };
}
