'use strict';
/* Saltglass: shared helpers, clock, game state and saving. */
window.SG = {};
{
const S = window.SG;

/* ---------- maths ---------- */
S.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
S.lerp = (a, b, t) => a + (b - a) * t;
S.smooth = (a, b, x) => { x = S.clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
S.damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
S.wrap = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
S.dampAngle = (a, b, k, dt) => a + S.wrap(b - a) * (1 - Math.exp(-k * dt));
S.rng = seed => () => {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/* ---------- clock: everything timed runs off S.time, so the game can be sped up for testing ---------- */
S.time = 0;
S.speed = 1;
const tickers = new Set();
S.onTick = fn => { tickers.add(fn); return () => tickers.delete(fn); };
S.tick = dt => { S.time += dt; for (const f of [...tickers]) f(dt); };
S.tween = (dur, fn) => new Promise(res => {
  let t = 0;
  const off = S.onTick(dt => {
    t += dt;
    const k = dur <= 0 ? 1 : S.clamp(t / dur);
    fn(k * k * (3 - 2 * k), k);
    if (k >= 1) { off(); res(); }
  });
});
S.wait = sec => S.tween(sec, () => {});
S.until = test => new Promise(res => { const off = S.onTick(() => { if (test()) { off(); res(); } }); });

/* ---------- state ---------- */
const KEYS = { 1: 'saltglass.save.v1', 2: 'saltglass.save.ch2.v1', 3: 'saltglass.save.ch3.v1', 4: 'saltglass.save.ch4.v1' }, COPY = { 1: 'save', 2: 'save2', 3: 'save3', 4: 'save4' }, SET = 'saltglass.settings.v1';
S.CHAPTERS = { 1: 'Chapter one: The lag', 2: 'Chapter two: Slack water', 3: 'Chapter three: Back in an hour', 4: 'Chapter four: Wednesday' };
const START = { 1: ['ferry', {}, []], 2: ['deck2', { intro: 1, lens: 1, corin: 1, spliced: 1 }, ['pin']], 3: ['shop', { intro: 1, lens: 1, corin: 1 }, ['ledger', 'reel']], 4: ['deck4', { intro: 1, corin: 1 }, []] };
/* every chapter starts from the same point, whatever was done in the one before */
S.fresh = (ch = 1) => ({ v: 1, ch, scene: START[ch][0], flags: Object.assign({}, START[ch][1]), inv: [...START[ch][2]], asked: {}, stamp: 0 });
S.state = S.fresh();
S.is = f => !!S.state.flags[f];
S.val = f => S.state.flags[f];
S.set = (f, v = 1) => { S.state.flags[f] = v; };
/* the next of a few lines, going round */
S.cyc = (k, L) => { const n = S.val(k) || 0; S.set(k, n + 1); return L[n % L.length]; };

S.settings = { music: 0.8, sound: 0.9, voices: false, text: 1, quality: 'auto' };
try { Object.assign(S.settings, JSON.parse(localStorage.getItem(SET) || '{}')); } catch (e) { /* private mode */ }
S.saveSettings = () => { try { localStorage.setItem(SET, JSON.stringify(S.settings)); } catch (e) { /* private mode */ } };

const valid = d => d && d.v === 1 && typeof d.scene === 'string' && d.flags && Array.isArray(d.inv);
/* the save of one chapter, or with no argument the one played last */
S.readSave = ch => {
  if (!ch) return [1, 2, 3, 4].map(S.readSave).reduce((a, b) => (b && (!a || b.stamp > a.stamp) ? b : a), null);
  let best = null;
  try { const d = JSON.parse(localStorage.getItem(KEYS[ch]) || 'null'); if (valid(d)) best = d; } catch (e) { /* none */ }
  const c = cloud.data[ch]; if (valid(c) && (!best || c.stamp > best.stamp)) best = c;
  if (!best) return null;
  best = JSON.parse(JSON.stringify(best)); best.ch = ch; return best;
};
S.save = () => {
  if (S.noSave) return;
  S.state.stamp = Date.now();
  const s = JSON.stringify(S.state), ch = S.state.ch || 1;
  try { localStorage.setItem(KEYS[ch], s); } catch (e) { /* cloud copy may still work */ }
  cloud.push(ch, s);
};

/* A second copy of the save goes to the page's own private database when claude.ai offers one,
   because a phone may clear a page's local storage. The game never waits for it. */
const cloud = { ref: null, data: {}, want: {}, busy: false, last: '',
  async push(ch, s) {
    if (ch) this.want[ch] = s;
    if (!this.ref || this.busy) return;
    this.busy = true;
    for (;;) {
      const d = {}; for (const k in COPY) if (this.want[k]) d[COPY[k]] = this.want[k];
      const w = JSON.stringify(d); if (w === '{}' || w === this.last) break;
      try { await this.ref.set(d); this.last = w; } catch (e) { break; }
      await new Promise(r => setTimeout(r, 1500));
    }
    this.busy = false;
  } };
S.cloudReady = (async () => {
  try {
    if (!window.claude || !window.claude.use) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id();
    if (!id) return;
    const ref = db.doc('data/users/' + id + '/saltglass');
    const snap = await ref.get();
    if (snap.exists) { const D = snap.data(); for (const ch in COPY) try { const k = COPY[ch], d = JSON.parse(D[k]); if (valid(d)) { cloud.data[ch] = d; if (!cloud.want[ch]) cloud.want[ch] = D[k]; } } catch (e) { /* none, or a broken copy */ } }
    const had = JSON.stringify(cloud.want); cloud.ref = ref;
    if (had !== '{}' && S.state.stamp) cloud.push();
    if (S.onCloud) S.onCloud();
  } catch (e) { /* local save only */ }
})();
}
