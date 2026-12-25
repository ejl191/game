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
const KEY = 'saltglass.save.v1', SET = 'saltglass.settings.v1';
S.fresh = () => ({ v: 1, scene: 'ferry', flags: {}, inv: [], asked: {}, stamp: 0 });
S.state = S.fresh();
S.is = f => !!S.state.flags[f];
S.val = f => S.state.flags[f];
S.set = (f, v = 1) => { S.state.flags[f] = v; };

S.settings = { music: 0.8, sound: 0.9, voices: false, text: 1, quality: 'auto' };
try { Object.assign(S.settings, JSON.parse(localStorage.getItem(SET) || '{}')); } catch (e) { /* private mode */ }
S.saveSettings = () => { try { localStorage.setItem(SET, JSON.stringify(S.settings)); } catch (e) { /* private mode */ } };

const valid = d => d && d.v === 1 && typeof d.scene === 'string' && d.flags && Array.isArray(d.inv);
S.readSave = () => {
  let best = null;
  try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (valid(d)) best = d; } catch (e) { /* none */ }
  if (valid(cloud.data) && (!best || cloud.data.stamp > best.stamp)) best = cloud.data;
  return best && JSON.parse(JSON.stringify(best));
};
S.save = () => {
  if (S.noSave) return;
  S.state.stamp = Date.now();
  const s = JSON.stringify(S.state);
  try { localStorage.setItem(KEY, s); } catch (e) { /* cloud copy may still work */ }
  cloud.push(s);
};

/* A second copy of the save goes to the page's own private database when claude.ai offers one,
   because a phone may clear a page's local storage. The game never waits for it. */
const cloud = { ref: null, data: null, want: null, busy: false, last: '',
  async push(s) {
    this.want = s;
    if (!this.ref || this.busy) return;
    this.busy = true;
    while (this.want && this.want !== this.last) {
      const w = this.want;
      try { await this.ref.set({ save: w }); this.last = w; } catch (e) { break; }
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
    if (snap.exists) { try { const d = JSON.parse(snap.data().save); if (valid(d)) cloud.data = d; } catch (e) { /* ignore a broken copy */ } }
    cloud.ref = ref;
    if (cloud.want) cloud.push(cloud.want);
    if (S.onCloud) S.onCloud();
  } catch (e) { /* local save only */ }
})();
}
