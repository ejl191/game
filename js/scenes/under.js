'use strict';
/* Chapter two, scene five: Purl Street, along the bottom, on somebody else's breath. */
{
const S = window.SG, L = S.looks, T = THREE, PI = Math.PI;
const DEEP = { zen: '#7fd0b8', mid: '#3f8f86', hor: '#2a6a68', glow: '#5fb8a0', cloudA: '#2f7a72', cloudB: '#8fe0c8', cover: .2, fogA: '#2f7470', fogB: '#1f5458', fogD: .034, fogMax: .94, hemiS: '#b8ead8', hemiG: '#3f6a60', hemiI: 1.9, sunC: '#d8ffe4', sunI: 1.7, rim: '#a8f0dc' };
/* the shoal: how many herring go to each lamp */
const share = c => { const a = S.val('gas') || 0; const f = !S.is('farlit') ? [0, 1] : a < 0 ? [1, 0] : a > 0 ? [.06, .94] : [.5, .5]; c.shoal.homes[0].share = f[0]; c.shoal.homes[1].share = f[1]; const l = c.H.lamps; l[0].to = !S.is('farlit') ? 0 : a < 0 ? 1.35 : a > 0 ? .3 : .85; l[1].to = a < 0 ? .22 : a > 0 ? 1.4 : S.is('farlit') ? .85 : 1; };
const clear = () => S.is('farlit') && S.val('gas') < 0;
const setup = c => {
  const H = c.H, w = c.w, h = c.hero; h.speedK = .56; h.hold('bowl', S.prop.bowl(), 'head'); if (S.has('lantern')) h.hold('lantern', S.prop.lantern(), 'handL');
  c.shoal = S.shoal(w, { n: 190, size: 1.15, speed: 1.1, homes: [{ p: [-3.4, 2.2, -2.0], r: [1.7, 1.5, 1.1], share: 0 }, { p: [5.6, 1.9, -1.9], r: [1.9, 1.6, 1.3], share: 1 }] }); share(c); for (const q of H.lamps) q.v = q.to;
  /* breath: a hose going up, and bubbles */
  const k = new S.Kit(3); k.tube([[0, 0, 0], [-.05, .5, -.02], [-.5, 1.7, -.1], [-1.0, 3.6, .1], [-1.3, 6.4, 0], [-1.4, 11, -.2]], .05, '#b0563c', { seg: 40, rs: 8 }); const hose = w.add(k.mesh()), bub = w.add(S.specks({ n: 22, box: [0, .1, 0, .22, 3.6, .22], size: .11, col: '#eafff8', vel: [0, 1.5, 0], sway: .1, k: 1.2 })); w.tick((dt, t) => { const e = h.b.head.getWorldPosition(c.tmp || (c.tmp = new T.Vector3())), x = e.x * c.flip, y = e.y + .4; hose.position.set(x, y, e.z - .03); hose.rotation.z = Math.sin(t * .7) * .03; bub.position.set(x + .05, y, e.z); });
  H.inside.material.opacity = clear() ? 1 : 0; if (S.is('indoor')) H.door.rotation.y = -1.2;
  /* sixty-one years ago, through the saltglass */
  const m = c.add('margaret', 'margaret', { x: -8.9, z: -2.5, ry: .5, pose: 'hold', layer: 3 }); m.rest = 'hold'; m.fixed = true; m.hold('crank', crank()); const b = c.add('small', 'small', { x: -9.75, z: -2.35, ry: .35, pose: 'fold', layer: 3 }); b.rest = 'fold'; b.fixed = true; b.mood = b.face = 'angry';
};
const crank = () => { const k = new S.Kit(2); k.cyl(0, -.55, .06, .028, .028, 1.5, '#4a4f55'); k.cyl(0, .95, .22, .028, .028, .34, '#4a4f55', { rx: PI / 2, mid: true }); k.cyl(0, .95, .42, .04, .04, .3, '#8a5a36', { mid: true }); k.box(0, -.66, .06, .09, .14, .09, '#c9a35a', { c: .01 }); return k.mesh(); };

S.scene('under', {
  world: () => ({ lookA: 1, lookB: 1, still: true, flip: true, sun: [-.2, 1, .35], shadow: 13 }), lookA: () => L.up(DEEP), lookB: () => L.up(DEEP), build: w => S.sets.under(w), music: 'under', amb: { water: 1.3 }, expo: .98, vig: .62, hi: '#e8fff6', lo: '#c8f0e8',
  walk: () => [[-11.2, -1.9, clear() ? 9.6 : 2.9, 1.2], ...(clear() ? [[7.6, -2.9, 9.2, -1.6]] : [])], block: [[-3.4, -2.3, .5], [5.0, -2.3, .5]],
  spots: { start: [-10.6, -.9, 1.3], door: [8.4, -2.0, -.4], resume: [-6, -.5, 1.0] },
  shots: { main: { p: [0, 2.5, 8.6], t: [0, 1.75, -2], f: 38, track: [-8, 7.4, .95] }, wide: { p: [-4.5, 3.4, 13], t: [-3.6, 2.9, -3], f: 46 }, shoal: { p: [3.4, 2.2, 6.4], t: [5.2, 1.9, -2.2], f: 42 }, lamp: { p: [-3.0, 2.2, 4.6], t: [-3.4, 2.3, -2.3], f: 42 }, tap: { p: [1.7, 2.4, 9.6], t: [1.2, 1.95, -2], f: 50 }, shop: { p: [-8.9, 1.9, 4.2], t: [-9.2, 1.35, -2.6], f: 34 }, door: { p: [7.4, 1.9, 4.6], t: [8.3, 1.7, -3], f: 42 } },
  setup,
  async enter(c) {
    if (S.is('indeep')) return; S.set('indeep'); const h = c.hero; h.pos.y = c.H.y + 2.6; S.shot('wide'); S.A.play('bubble'); h.pose = 'holdBoth'; await S.tween(3.2, k => { h.pos.y = c.H.y + 2.6 * (1 - k); }); S.A.play('clunk'); h.pose = 'idle'; S.shot('main', .6); await S.wait(1.2); S.A.play('bubble');
    await S.play('T(wow): There’s a whole *street*.\n~.5\n> The tune came down the hose, a long way off. As long as I could hear it I was all right.'); c.calm = true;
  },
  onLens(c) { if (S.is('sawmargaret') || Math.abs(c.hero.pos.x + 9) > 5.5) { if (!S.is('drylens')) { S.set('drylens'); S.run(() => S.play('T(wow): It’s *dry*. There’s sun on it. That’s this street before the flood.')); } return; } S.run(margaret); },
  hotspots: [
    { id: 'shoal', name: 'Herring', at: () => clear() ? [-3.4, 2.4, -1.6] : [5.4, 1.9, -1.4], r: .9, wide: 1.5, stand: () => clear() ? [-2.0, -.6] : [2.7, -.6, 1.6], look: async c => { if (clear()) return 'All of them, round the one lamp. They look like people at a party who’ve found the good fire.'; S.shot('shoal', 1.6); c.moved = true; S.set('sawshoal'); return S.is('farlit') ? 'Half each. He’d be delighted. It’s still about a hundred herring too many.' : 'Herring. Several hundred of them, going round that lamp as if it owed them money. The Counting House is right behind them.'; }, use: async c => { S.set('sawshoal'); if (clear()) return 'I’m not disturbing them. They’ve only just settled.'; S.shot('shoal', 1.6); c.moved = c.camLock = true; const h = c.hero; h.pose = 'reach'; S.A.play('bubble'); await S.wait(.8); h.pose = 'shrug'; await S.play('T(angry): Excuse me. *Excuse* me.\n~.4\nT: No. It’s like trying to push through a cutlery drawer.'); }, items: { biscuit: 'They’d see it as a warning.', any: 'They only care about the lamp.' } },
    { id: 'far', name: () => S.is('farlit') ? 'Lamp' : 'Dead lamp', at: [-3.4, 2.75, -2.2], r: .5, stand: [-2.75, -1.3, -2.6], when: () => !clear(), look: () => S.is('farlit') ? 'Lit. Mr Teague’ll be pleased. It’s only been sixty-one years.' : 'A street lamp, stone dead. That’ll be the one he can’t reach. There’s a bubble coming out of the burner every so often, so there’s gas.', use: () => S.is('farlit') ? 'It’s lit. Leave it.' : 'It wants a light, and I can’t strike a match down here.', items: { lantern: light, any: 'It wants a flame.' } },
    { id: 'near', name: 'Counting House lamp', at: [5.0, 3.6, -2.2], r: .4, when: () => !clear(), stand: () => [2.7, -1.0, 1.7], look: () => S.val('gas') > 0 ? 'It’s going like a lighthouse, and there’s a queue.' : 'It’s the only light on the street. So everybody’s here.' },
    { id: 'tap', name: 'Stopcock', at: [1.6, 1.0, -3.0], r: .5, stand: [1.6, -1.75, PI], look: () => 'A gas cock, with a pipe going off each way to each lamp. There’s a plate on it: “Left, Purl Street. Right, Counting House.”' + (S.state.asked.tapr ? ' It’s been written by somebody standing on the other side.' : ''), use: tap },
    { id: 'boats', name: 'Boat shop', at: [-10.4, 1.9, -4.0], r: .6, wide: 1.8, stand: [-9.6, -1.3, -2.8], look: async c => { S.shot('shop'); c.moved = true; await S.wait(.5); return S.is('sawmargaret') ? '“Dunnock and Daughter”. The daughter’s about three foot high and she’s cross about something. She still is.' : '“Dunnock and Daughter, Boats”. That’s the captain’s mother. So the daughter must be the *captain*. She never said there was a shop.'; } },
    { id: 'pies', name: 'Pie shop', at: [-6.3, 1.7, -4.0], r: .55, wide: 1.6, stand: [-6.3, -1.4, PI], look: '“Prue’s Pies”. There are still five in the window. I wouldn’t.' },
    { id: 'music', name: 'Harmonium shop', at: [-1.1, 1.8, -4.0], r: .5, wide: 1.6, stand: [-1.1, -1.4, PI], look: '“Hobday, Harmoniums”. They only ever sold the one, going by the street upstairs. But it’s keeping me alive, so I take back anything I may have said.' },
    { id: 'board', name: 'Sign', at: [-8.55, 1.75, -3.35], r: .35, wide: 1.6, when: () => S.lensOn !== true, stand: [-8.4, -1.3, PI], look: '“Purl Street. High water: never.” Well. You’ve got to admire the confidence.' },
    { id: 'marg', name: 'Somebody', at: [-9.2, 1.4, -2.4], r: .6, lens: true, stand: [-7.9, -1.0, -2.0], look: margaret },
    { id: 'door', name: 'Counting House', exit: async c => { c.camLock = c.moved = true; S.shot('door', 1.8); c.hero.turn(PI); S.A.play('creak'); await S.tween(1.3, k => { c.H.door.rotation.y = -1.2 * k; }); S.set('indoor'); await S.wait(.3); await S.goto('count', { spot: 'start' }); }, at: [8.4, 1.7, -3.7], r: .95, wide: .8, when: clear, stand: [8.4, -2.6, PI] },
    { id: 'ladder', name: 'Ladder up', exit: async c => { S.A.play('bubble'); await S.goto('roofs', { spot: 'ladder' }); }, at: [-11.3, 1.9, -1.4], r: .7, stand: [-10.9, -.8, -2.4] }
  ]
});
async function light(c) {
  if (S.is('farlit')) return 'It’s lit.'; const h = c.hero; c.camLock = c.moved = true; S.shot('lamp', 1.8); h.pose = 'reachUp'; await S.wait(1); S.A.play('light'); S.set('farlit'); S.take('lantern'); h.drop1('lantern'); const a = S.val('gas') || 0; if (a) S.set('gas', 0); share(c); h.pose = 'idle'; await S.wait(1.2); await S.play('T(glad): There you are, Mr Teague.'); S.shot('tap', 1.1); await S.wait(3.6); await S.play('T(wow): Oh, they’ve *split up*.\nT: Half and half. Two lamps, so they’ve shared themselves out.\nT(worry): That’s still half too many.');
}
async function tap(c) {
  const h = c.hero, g0 = S.val('gas') || 0; if (clear()) return 'The way’s clear. I’m not touching it.'; c.camLock = c.moved = true; S.shot('tap', 1.8); h.pose = 'holdBoth'; await S.wait(.6); const i = await S.choose([{ q: 'Turn it left' }, { q: 'Turn it right' }, { q: 'Leave it', bye: true }]); if (i === 2) return; S.A.play('turn'); const r = c.H.tap.rotation.z; await S.tween(.9, k => { c.H.tap.rotation.z = r + (i ? -1 : 1) * 1.5 * k; }); h.pose = 'idle';
  if (!S.is('farlit')) { const l = c.H.lamps[1]; if (i) { l.to = 1.4; await S.wait(1.6); await S.play('T: Brighter. And now they’ve asked their friends.'); } else { l.to = .05; await S.wait(2.0); await S.play('T(worry): Dark. It’s gone *completely* dark, and there are three hundred herring in it.\n~.5\nT: Back. Back back back.'); } S.A.play('turn'); share(c); await S.wait(1); await S.play('T: They’ll go to whatever’s lit. There’s nowhere *else* lit for them to go to.'); return; }
  S.set('gas', i ? 1 : -1); share(c); await S.wait(3.4); if (i) { S.state.asked.tapr = 1; await S.play(g0 > 0 ? 'T: That’s as far as it goes.' : 'T(worry): Right for the Counting House. And that’s where they’ve all *gone*.\nT: …I want less light there. Not more.'); return; }
  S.A.play('solve'); await S.play('T(glad): Off you go. That’s it. All of you. There’s a much nicer lamp up the road.'); S.renav(); S.shot('door', 1.2); S.tween(1.4, k => { c.H.inside.material.opacity = k; }); await S.wait(1.8); await S.play('T: And there’s the door.');
}
async function margaret(c) {
  c.camLock = c.moved = true; S.shot('shop', 1.6); await S.wait(1.3); if (S.is('sawmargaret')) return S.play('T: She’s got a crank handle over her shoulder as long as I am. What’s it *for*?'); S.set('sawmargaret');
  await S.play('T(wow): It’s *dry*. There’s sun on it. It’s the same street, and it’s sixty-one years ago.\n~.5\nT: There’s a woman outside the boat shop, with a crank handle as long as I am. And there’s a very small girl with her arms folded, scowling at the weather.\n~.7\nT(wow): That’s the *captain*.\n~.6\nT: So that’s her mother. That’s Margaret. Where’s she going with that?');
}
}
