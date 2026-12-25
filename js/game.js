'use strict';
/* Scenes, walking, cameras, touching things, and the little script language the story is written in. */
{
const S = window.SG, T = THREE, $ = id => document.getElementById(id), R = S.R;
S.scenes = {}; S.scene = (id, d) => { S.scenes[id] = d; }; S.busy = 0; S.cur = null;

/* ---------- walking: a grid over the floor and A* ---------- */
const CELL = .2;
const makeNav = d => {
  const walk = typeof d.walk === 'function' ? d.walk() : d.walk, block = (typeof d.block === 'function' ? d.block() : d.block) || [], xs = walk.flatMap(r => [r[0], r[2]]), zs = walk.flatMap(r => [r[1], r[3]]), x0 = Math.min(...xs), z0 = Math.min(...zs), W = Math.ceil((Math.max(...xs) - x0) / CELL) + 1, D = Math.ceil((Math.max(...zs) - z0) / CELL) + 1, ok = new Uint8Array(W * D);
  const P = i => [x0 + (i % W) * CELL, z0 + Math.floor(i / W) * CELL]; for (let i = 0; i < W * D; i++) { const [x, z] = P(i); ok[i] = walk.some(r => x >= r[0] - .01 && x <= r[2] + .01 && z >= r[1] - .01 && z <= r[3] + .01) && !block.some(b => Math.hypot(x - b[0], z - b[1]) < b[2]) ? 1 : 0; }
  const near = (x, z) => { let b = -1, m = 1e9; for (let i = 0; i < W * D; i++) if (ok[i]) { const p = P(i), q = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (q < m) { m = q; b = i; } } return b; };
  const clear = (a, b) => { const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / .08); for (let i = 0; i <= n; i++) { const x = S.lerp(a[0], b[0], i / n), z = S.lerp(a[1], b[1], i / n), q = Math.round((x - x0) / CELL) + Math.round((z - z0) / CELL) * W; if (!ok[q]) return false; } return true; };
  return { back: walk[0][1], near: (x, z) => P(near(x, z)), path(a, b) {
    const s = near(...a), e = near(...b), g = new Float32Array(W * D).fill(1e9), from = new Int32Array(W * D).fill(-1), open = [s], ep = P(e); g[s] = 0; const h = i => { const p = P(i); return Math.hypot(p[0] - ep[0], p[1] - ep[1]); }, f = new Float32Array(W * D).fill(1e9); f[s] = h(s);
    while (open.length) { let k = 0; for (let i = 1; i < open.length; i++) if (f[open[i]] < f[open[k]]) k = i; const c = open.splice(k, 1)[0]; if (c === e) break; const cx = c % W, cz = Math.floor(c / W); for (let dx = -1; dx < 2; dx++) for (let dz = -1; dz < 2; dz++) { if (!dx && !dz) continue; const x = cx + dx, z = cz + dz; if (x < 0 || z < 0 || x >= W || z >= D) continue; const n = x + z * W; if (!ok[n] || (dx && dz && (!ok[cx + dx + cz * W] || !ok[cx + (cz + dz) * W]))) continue; const q = g[c] + Math.hypot(dx, dz) * CELL; if (q < g[n] - 1e-4) { g[n] = q; f[n] = q + h(n); from[n] = c; if (!open.includes(n)) open.push(n); } } }
    if (e !== s && from[e] < 0) return null; const p = []; for (let i = e; i >= 0; i = from[i]) p.unshift(P(i)); const out = []; let i = 0; while (i < p.length - 1) { let j = p.length - 1; while (j > i + 1 && !clear(p[i], p[j])) j--; out.push(p[j]); i = j; } return out.length ? out : [p[0]]; } };
};
/* when a way opens or closes */
S.renav = () => { S.cur.nav = makeNav(S.cur.def); };
/* walk somebody; resolves true on arrival, false if they were sent elsewhere */
S.walk = (who, x, z, run) => { const c = S.cur, p = typeof who === 'string' ? c.ppl[who] : who; if (p.done) { const f = p.done; p.done = null; f(false); } if (Math.hypot(p.pos.x - x, p.pos.z - z) < .06) { p.path = null; return Promise.resolve(true); } const q = p.free ? [[x, z]] : c.nav.path([p.pos.x, p.pos.z], [x, z]); if (!q) return Promise.resolve(false); p.path = q; p.run = !!run; return new Promise(r => { p.done = r; }); };

/* ---------- camera ---------- */
const cam = S.cam = { p: new T.Vector3(0, 2, 9), t: new T.Vector3(0, 1.5, 0), f: 36, shot: null, k: 0, roll: 0 };
const _a = new T.Vector3(), _b = new T.Vector3();
const goalOf = sh => { const c = S.cur, F = c.flip; let px = sh.p[0], tx = sh.t[0]; if (sh.track) { const [lo, hi, k] = sh.track, x = S.clamp(c.hero.pos.x * (k || 1), lo, hi); px += x; tx += x; } if (sh.world) { _a.set(px, sh.p[1], sh.p[2]); _b.set(tx, sh.t[1], sh.t[2]); } else { _a.set(px * F, sh.p[1], sh.p[2]); _b.set(tx * F, sh.t[1], sh.t[2]); } return sh; };
/* ease 0 is a cut; otherwise the speed of the move */
S.shot = (sh, ease = 0) => { if (typeof sh === 'string') sh = S.cur.def.shots[sh]; cam.shot = sh; cam.k = ease; if (!ease) { goalOf(sh); cam.p.copy(_a); cam.t.copy(_b); cam.f = sh.f; } };
const camTick = (dt, t) => { if (!cam.shot) return; const s = goalOf(cam.shot), k = cam.k || (s.track ? 3.2 : 30); cam.p.x = S.damp(cam.p.x, _a.x, k, dt); cam.p.y = S.damp(cam.p.y, _a.y, k, dt); cam.p.z = S.damp(cam.p.z, _a.z, k, dt); cam.t.x = S.damp(cam.t.x, _b.x, k, dt); cam.t.y = S.damp(cam.t.y, _b.y, k, dt); cam.t.z = S.damp(cam.t.z, _b.z, k, dt); cam.f = S.damp(cam.f, s.f, k, dt);
  const C = R.cam, d = cam.p.distanceTo(cam.t) * .0035; C.position.copy(cam.p); C.position.x += Math.sin(t * .31) * d; C.position.y += Math.sin(t * .43 + 1) * d * .6; C.up.set(Math.sin(cam.roll), Math.cos(cam.roll), 0); C.lookAt(cam.t); const as = R.w / R.h; let f = cam.f * Math.PI / 180; if (as < 1.9) f = 2 * Math.atan(Math.tan(f / 2) * Math.min(1.35, 1.9 / as)); C.fov = f * 180 / Math.PI; C.aspect = as; C.updateProjectionMatrix(); C.updateMatrixWorld(); };
S.one = (p, o = {}) => { const e = p.eye(new T.Vector3()), q = o.other && o.other.eye(new T.Vector3()), s = q ? Math.sign(q.x - e.x) || 1 : 0, d = (o.d || 2.5) * (p.sc > 1.2 ? 1.25 : 1); return { world: true, p: [e.x + s * .7, e.y + .02, e.z + d], t: [e.x + s * .3, e.y - .24, e.z], f: o.f || 27 }; };
S.two = (a, b, o = {}) => { const e = a.eye(new T.Vector3()), q = b.eye(new T.Vector3()), sep = Math.hypot(e.x - q.x, (e.z - q.z) * .5), z = Math.max(e.z, q.z), y = (e.y + q.y) / 2; return { world: true, p: [(e.x + q.x) / 2, y + .12, z + Math.max(3, sep * 1.35 + 1.7)], t: [(e.x + q.x) / 2, y - .42, z], f: o.f || 32 }; };
S.convCam = who => { const c = S.cur, v = c.conv, p = c.ppl[who]; if (!p || v.last === who) return; v.last = who; v.n++; const o = (v.who === who ? c.hero : c.ppl[v.who]) || c.hero; if (v.n % 6 === 1) S.shot(S.two(c.hero, c.ppl[v.who])); else S.shot(S.one(p, { other: o })); };

/* which side of the water the picture is taken from. Talk across the water cuts back and forth, so that everybody is seen the right way up */
S.side = up => { const c = S.cur, w = c.w; if (!!c.up === !!up) return; c.up = !!up; w.still = !up; w.root.scale.x = c.flip = up ? 1 : -1; };
S.across = on => { const c = S.cur; c.cross = on ? {} : null; if (!on) { S.side(c.home); c.moved = true; } };
S.overWater = p => { const x = S.cur.cross; if (x.p === p) return; x.p = p; S.side(p.mesh && p.mesh.layers.mask === 2); const e = p.eye(new T.Vector3()), kn = p.pose === 'kneel', low = kn ? .55 : .3; p.look = [p.pos.x, e.y + (kn ? .9 : -.5), p.pos.z + 2.4]; S.shot({ world: true, p: [e.x, e.y - low, e.z + 2.8], t: [e.x, e.y - .2, e.z], f: 29 }); };

/* the player steps into somebody else's shoes, on that person's side of the water */
S.become = key => { const c = S.cur, p = c.ppl[key]; c.hero = p; c.home = p.mesh.layers.mask !== 4; S.side(c.home); };

/* ---------- scenes ---------- */
let fades = 0; S.fade = (to, sec = .6) => { const f = R.fx.fade, a = f.value, me = ++fades; return S.tween(sec, k => { if (me === fades) f.value = S.lerp(a, to, k); }); }; /* the latest one wins */
S.goto = async (id, o = {}) => {
  S.busy++; S.ui.hud(false); S.ui.hold(null); if (R.fx.fade.value < 1) await S.fade(1, o.cut ? .01 : .6); S.lens(false, true); R.fx.white.value = o.white ? 1 : 0; R.fx.warp.value = 0; cam.roll = 0;
  if (S.cur) { for (const k in S.cur.ppl) { const p = S.cur.ppl[k]; if (p.done) { p.done = null; } } S.freeWorld(S.cur.w); $('marks').replaceChildren(); }
  const def = S.scenes[id], w = S.makeWorld(def.world()), c = S.cur = { id, def, w, flip: w.root.scale.x, ppl: {}, hot: [], conv: null, lag: 0, hist: [], cam: null }; w.lookA = def.lookA(); w.lookB = def.lookB(); c.H = def.build(w); c.nav = makeNav(def); if (id !== 'title') S.state.scene = id;
  c.add = (key, model, q = {}) => { const p = new S.Person(model, { key, fade: q.fade, pose: q.pose }); if (c.flip < 0 && q.upright) p.g.scale.x *= -1; p.place(q.x || 0, q.z || 0, q.ry || 0, (q.y || 0) + c.H.y); w.root.add(p.g); p.layer(q.layer === undefined ? 0 : q.layer); if (key) c.ppl[key] = p; return p; };
  c.cat = q => { const p = new S.Cat(q); p.place(q.x, q.z, q.ry || 0, c.H.y); w.root.add(p.g); p.layer(q.layer); p.key = q.key || 'bilge'; if (!q.extra) c.ppl.bilge = p; (c.cats = c.cats || []).push(p); return p; };
  const hk = def.hero || 'tove', h = c.hero = c.add(hk, hk, { layer: w.still ? 2 : 1, upright: true, fade: !!def.fade }); c.up = c.home = !w.still; h.onStep = () => S.A.play('step'); const sp = def.spots[o.spot || (o.resume && def.spots.resume ? 'resume' : 'start')] || def.spots.start; h.place(sp[0], sp[1], sp[2] || 0);
  if (!w.still && !def.alone) { c.twin = c.add(null, 'tove', { layer: 2, upright: true }); c.twin.auto = false; }
  c.hot = (def.hotspots || []).map(q => Object.assign({}, q)); def.setup(c, o); for (const k of c.hot) { const e = document.createElement('i'); if (k.exit) e.className = 'exit'; $('marks').append(e); k.el = e; }
  R.fx.rain.value = def.rain || 0; R.fx.expo.value = def.expo || 1; R.fx.vig.value = def.vig === undefined ? .5 : def.vig; R.fx.lo.value.set(def.lo || '#ffffff'); R.fx.hi.value.set(def.hi || '#ffffff'); S.shot(o.shot || 'main'); c.goHome = () => S.shot('main'); S.A.music(typeof def.music === 'function' ? def.music() : def.music); if (def.amb) S.A.ambience(typeof def.amb === 'function' ? def.amb() : def.amb);
  await S.wait(.05); if (o.white && !o.keep) { S.fade(0, .01); S.tween(2.2, q => { if (S.cur === c) R.fx.white.value = 1 - q; }); } else if (!o.keep) S.fade(0, o.cut ? .01 : .9); if (def.enter) await def.enter(c, o); if (S.cur === c) { c.conv = null; c.camLock = false; if (!o.stay) S.shot('main', c.calm ? 0 : 0); } S.busy--; if (!S.busy && !S.inTitle) { S.ui.hud(true); S.save(); }
};
/* run a scripted moment with the player's hands off */
S.run = async fn => { S.busy++; S.ui.hud(false); try { await fn(S.cur); } catch (e) { console.error(e); } S.busy--; const c = S.cur; if (!S.busy && !S.inTitle) { if (c.cross || c.up !== c.home) { S.across(false); c.moved = true; } if (c.conv || c.moved) { c.conv = null; c.moved = false; S.shot('main'); } c.camLock = false; for (const k in c.ppl) { const p = c.ppl[k]; p.look = null; if (p.face !== undefined) p.face = p.mood || 'calm'; if (p.pose && p !== c.hero) p.pose = p.rest; } c.hero.pose = 'idle'; S.ui.hud(true); S.save(); } };

/* ---------- conversation ---------- */
S.meet = (who, o = {}) => { const c = S.cur, h = c.hero, p = c.ppl[who]; c.conv = { who, n: 0, last: null }; if (p.pos && !o.still) { h.faceTo(p.pos.x, p.pos.z, .3); if (!p.fixed) p.faceTo(h.pos.x, h.pos.z, .3); } h.look = p; p.look = h; if (p.pose === 'pipe') p.pose = 'hold'; };
/* topics: [{id, q, when, once, run}] ; run is a script string or a function */
S.topics = async (list, bye = 'I’ll be off.') => { for (;;) { const L = list.filter(t => (!t.when || t.when()) && !(t.once && S.state.asked[t.id])); if (!L.length) return; const o = L.map(t => ({ q: t.q, old: !!S.state.asked[t.id], id: t.id })); o.push({ q: bye, bye: true }); const c = S.cur; if (c.conv && !c.camLock) { c.conv.last = null; S.shot(S.two(c.hero, c.ppl[c.conv.who])); } const i = await S.choose(o); if (i >= L.length) return; S.state.asked[L[i].id] = 1; const r = L[i].run; const v = typeof r === 'string' ? await S.play(r) : await r(S.cur); if (v === 'end') return; } };

/* the script language, one instruction a line:
   T: words           somebody speaks (letters below), T(glad): sets a face too
   > words            a caption        ~1.5   wait       !snip   a sound
   =tove kneel        a pose           ^tove -1 2        walk there          @main .8  go to a shot */
const WHO = { T: 'tove', C: 'captain', D: 'dilly', G: 'teague', L: 'lund', B: 'bilge', O: 'other', S: 'shear', A: 'agnes', W: 'wren', H: 'hobday', P: 'penny', M: 'capA', R: 'margaret', K: 'crake', J: 'crakeA', N: 'small' };
S.play = async txt => {
  for (let l of txt.split('\n')) { l = l.trim(); if (!l) continue; const c = S.cur; let m;
    if ((m = /^([A-Z])(?:\((\w+)\))?: (.*)$/.exec(l))) await S.say(WHO[m[1]], m[3], m[2]); else if (l[0] === '>') await S.caption(l.slice(1).trim()); else if (l[0] === '~') await S.wait(+l.slice(1)); else if (l[0] === '!') S.A.play(l.slice(1));
    else if (l[0] === '=') { const [w, p] = l.slice(1).split(' '); if (c.ppl[w]) c.ppl[w].pose = p; } else if (l[0] === '^') { const [w, x, z] = l.slice(1).split(' '); await S.walk(w, +x, +z); } else if (l[0] === '@') { const [n, e] = l.slice(1).split(' '); S.shot(n, +e || 0); c.moved = true; c.camLock = n !== 'auto'; } else throw new Error('script? ' + l); }
};

/* ---------- touching things ---------- */
const _v = new T.Vector3();
S.project = p => { const c = S.cur; _v.set(p[0] * c.flip, p[1], p[2]).project(R.cam); return [(_v.x * .5 + .5) * S.view.w, (.5 - _v.y * .5) * S.view.h, _v.z]; };
S.hotAt = h => { if (h.who) { const p = S.cur.ppl[h.who]; return [p.pos.x, p.pos.y + (h.dy || 1.05), p.pos.z]; } return typeof h.at === 'function' ? h.at() : h.at; };
S.hotOn = h => (!h.when || h.when()) && (!h.lens || S.lensOn);
S.tapWorld = (x, y) => {
  const c = S.cur; if (S.busy || !c || S.inTitle) return; if (S.ui.verbsOpen()) { S.ui.closeVerbs(); return; } if (S.ui.bagOpen) S.ui.bag(false);
  let best = null, bd = 1; for (const h of c.hot) { if (!S.hotOn(h)) continue; const p = S.hotAt(h), a = S.project(p); if (a[2] > 1) continue; const b = S.project([p[0], p[1] + (h.r || .45), p[2]]), r = Math.max(24, Math.abs(a[1] - b[1])), rx = r * (h.wide || 1), d = Math.hypot((x - a[0]) / Math.max(26, rx), (y - a[1]) / r); if (d < bd) { bd = d; best = h; } }
  if (best) { if (S.ui.held && !best.exit) return S.act(best, 'item', S.ui.held); const v = ['look', 'talk', 'use'].filter(q => best[q]); if (best.exit) return S.act(best, 'exit'); if (v.length === 1) return S.act(best, v[0]); const p = S.project(S.hotAt(best)); S.ui.verbs(best, p[0], p[1]); S.A.play('tap'); return; }
  _v.set(x / S.view.w * 2 - 1, 1 - y / S.view.h * 2, .5).unproject(R.cam).sub(R.cam.position).normalize(); const o = R.cam.position; let gx, gz; if (_v.y < -.01) { const k = (c.H.y - o.y) / _v.y; gx = o.x + _v.x * k; gz = o.z + _v.z * k; } if (gx === undefined || gz < c.nav.back - 8) { const k = (c.hero.pos.z - 1 - o.z) / _v.z; gx = o.x + _v.x * k; gz = -99; }
  const q = c.nav.near(gx * c.flip, Math.max(gz, -30)); const now = performance.now(), run = now - (S.lastTap || 0) < 420; S.lastTap = now; S.walk(c.hero, q[0], q[1], run);
};
const NO = { mitten: ['It wouldn’t fit. It wouldn’t fit *anybody*.'], specs: ['They’re not mine. Everything’s gone wobbly.'], hat: ['I’m not a hat person.'], bun: ['No. I like my teeth.'], planks: ['They’re for a boat.'], nails: ['They’re for a boat. I’ve only got enough for a *boat*.'], paint: ['One letter. That’s all it’s for.'], crank: ['It only goes on the one thing.'], tea: ['It’s hot. I’ll save it for something that needs it.', 'That doesn’t look thirsty.'], pole: ['It’s for things that are out of reach. That isn’t.'], mds: ['It’s Margaret’s. I’ll not go undoing things with it for fun.', 'That hasn’t got a bolt on it. I checked.'], ckey: ['Wrong lock. It’s a very small key.'], chart: ['It’s for finding things. That’s been found.'], shears: ['No. I’m not cutting *anything* with these.'], blade: ['It’s a bit late to be cutting things.', 'It wants a pin to go on.'], shell: ['It’s a shell. It’s good at being a shell.'], spanner: ['It isn’t loose. I’d only make it loose.', 'Not everything is a bolt. Sadly.'], twine: ['Tying things up is for later.'], pin: ['It’s sharp, but not *that* sharp.'], bolt: ['Brass is for engines.'], bucket: ['It wouldn’t fit in the bucket.', 'The bucket says no.'], bucketlit: ['I’d rather not spill it. I don’t know what it would do to the cobbles.'], salt: ['It’s not for seasoning.'], key: ['Wrong lock. Wrong everything.'], thread: ['Careful. That’s somebody.'],
  log: ['It’s the only page she’s ever written. It’s staying dry.'], biscuit: ['That’s Dilly’s first. I’m not wasting it.'], drawing: ['It’s a dog. It’s for looking at.'], laugh: ['It giggles when you tilt it. That’s all it does. That’s plenty.'], hose: ['It’s a hose. It wants air at one end and me at the other.'], bowl: ['That’s for my head.'], weights: ['I’d only drop it on my foot.'], lantern: ['It’s bright enough here.'], reel: ['It’s a reel. It wants something wound on it.'], glassline: ['It’s for letting out somebody who’s tied too tight.'], ledger: ['Sixty-one years of somebody’s handwriting. Not there.'] };
let noN = 0;
S.act = async (h, verb, item) => {
  const c = S.cur, hero = c.hero; if (S.busy) return; if (item) S.ui.hold(null); S.ui.bag(false); const at = S.hotAt(h);
  if (h.stand !== null) { const st = typeof h.stand === 'function' ? h.stand() : h.stand || c.nav.near(at[0], at[2] + .9), far = Math.hypot(hero.pos.x - st[0], hero.pos.z - st[1]); if (!await S.walk(hero, st[0], st[1], far > 7)) return; if (S.busy || S.cur !== c) return; if (st.length > 2) hero.turn(st[2]); else hero.faceTo(at[0], at[2], .25); }
  await S.run(async () => { let f; if (verb === 'item') { f = h.items && h.items[item]; if (f === undefined) f = h.items && h.items.any; if (f === undefined) { const n = NO[item] || ['That won’t help.']; f = n[noN++ % n.length]; } } else f = h[verb]; await S.wait(.18); await S.does(f, c); });
};
S.does = async (f, c) => { if (Array.isArray(f)) { const k = 'cyc' + f[0].slice(0, 14), n = S.val(k) || 0; S.set(k, n + 1); f = f[n % f.length]; } if (typeof f === 'function') f = await f(c); if (typeof f === 'string') { if (/^([A-Z](\(\w+\))?: |[>~!=^@])/m.test(f.trim())) await S.play(f); else await S.say(c.hero.key, f); } };

/* ---------- the saltglass ---------- */
S.lensOn = false; S.lens = (on, quiet) => { if (S.lensOn === on) return; S.lensOn = on; $('bLens').classList.toggle('on', on); if (!quiet) S.A.play(on ? 'lens' : 'unlens'); const f = R.fx.lens, a = f.value; if (quiet) f.value = on ? 1 : 0; else S.tween(.45, k => { f.value = S.lerp(a, on ? 1 : 0, k); }); if (on && !quiet && S.cur && S.cur.def.onLens && !S.busy) S.cur.def.onLens(S.cur); };

/* ---------- every frame ---------- */
S.view = { w: 852, h: 393, vw: 0, turned: false };
const marks = () => { const c = S.cur, show = S.time < (S.reveal || 0); for (const h of c.hot) { const e = h.el; if (!e) continue; const on = S.hotOn(h), at = on && S.hotAt(h), nr = on && !show && Math.hypot(at[0] - c.hero.pos.x, at[2] - c.hero.pos.z) < 1.9; if (!on || !(show || nr)) { if (e.v) { e.v = 0; e.className = h.exit ? 'exit' : ''; } continue; } const p = S.project(at); e.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`; if (e.v !== (show ? 2 : 1)) { e.v = show ? 2 : 1; e.className = (h.exit ? 'exit ' : '') + (show ? 'show' : 'near'); } } };
S.onTick(dt => {
  const c = S.cur; if (!c) return; for (const f of c.w.ticks) f(dt, S.time); for (const k in c.ppl) if (c.ppl[k].update && k !== 'bilge') c.ppl[k].update(dt); if (c.cats) for (const q of c.cats) q.update(dt); if (c.extra) for (const p of c.extra) p.update(dt);
  if (c.twin) { if (c.twinFree) c.twin.update(dt); else { c.hist.push([S.time, c.hero.snapshot()]); while (c.hist.length > 1 && c.hist[1][0] <= S.time - c.lag) c.hist.shift(); c.twin.restore(c.hist[0][1]); } } camTick(dt, S.time);
});
S.frame = () => { if (!S.cur) return; R.render(S.cur.w); if (!S.busy && !S.inTitle) marks(); };
}
