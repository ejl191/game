'use strict';
/* Chapter three, scene two: the boat below, out on the open sea, which nobody down here has ever seen. */
{
const S = window.SG, L = S.looks, T = THREE, PI = Math.PI;
/* the first night below that was all its own */
L.nightB = o => L.gold(Object.assign({ zen: '#10183a', mid: '#2c3f72', hor: '#8a6f94', glow: '#c08a86', cloudA: '#2a3260', cloudB: '#7a6c98', cover: .4, fogA: '#4a4f78', fogB: '#2f3c68', fogD: .012, hemiS: '#8fa4dc', hemiG: '#4a4260', hemiI: 1.25, sunC: '#a8b8f0', sunI: .9, rim: '#b8c8ff' }, o));
L.night = o => L.dusk(Object.assign({ zen: '#0c1230', mid: '#1f2c54', hor: '#4f4a6c', glow: '#6a5a70', cloudA: '#1c2444', cloudB: '#4a4a70', cover: .55, fogA: '#34405e', fogB: '#26324e', hemiS: '#7f94c0', hemiG: '#3a3448', hemiI: 1.15, sunC: '#90a4dc', sunI: .7, rim: '#94b0e0' }, o));
/* a bow wave: foam along both sides, drawn on the water */
S.wake = (w, layer) => { const q = S.specks({ n: 90, box: [0, .06, 1.95, 13, .1, .7], size: .2, col: '#e8f0ff', vel: [1.6, 0, .05], sway: .1, k: .6, soft: .4 }); q.visible = false; w.add(q, layer); return q; };

/* three lights on the horizon. How long each is lit, in seconds; the first is the Candle */
const LIGHT = [{ x: -13, on: t => { const u = t % 5.4; return u < .5 || (u > 1.1 && u < 1.6) || (u > 2.2 && u < 2.7); } }, { x: 12, on: () => true }, { x: 30, on: t => { const u = t % 4.2; return u < .8 || (u > 1.6 && u < 2.4); } }];
const setup = c => {
  const H = c.H, w = c.w; w.root.traverse(q => { if (q.isMesh && q !== w.water) q.layers.set(2); }); /* there is nobody underneath this boat */
  H.smoke.visible = S.is('run3'); w.tick(dt => { if (S.is('run3')) H.fly.rotation.z += dt * 7; }); const wu = w.water.userData.water; wu.uSoft.value = .1; wu.uAmp.value = S.is('run3') ? .5 : .1; w.lamp(2.2, 2.6, 3.4, '#ffc890', 0, 8, 8); w.lamp(-3.2, 3.0, 2.8, '#ffc890', 0, 7, 7);
  const k = c.add('captain', 'captain', { x: -3.0, z: .72, ry: .35, layer: 2 }); k.mood = k.face = 'calm'; if (S.is('run3')) wheel(c); c.cat({ x: 3.0, z: .42, ry: -.3, layer: 2 });
  const p = c.add('penny', 'penny', { x: 4.75, z: -.66, ry: .1, pose: 'sit', layer: 2 }); p.rest = 'sit'; p.fixed = true; p.mood = p.face = S.is('shears3') ? 'calm' : 'sad'; p.pos.y += .06; if (!S.is('shears3')) p.hold('shears', S.prop.shears());
  c.lights = LIGHT.map(l => { const q = S.glow(l.x, 3.2, -66, 4.6, '#ffd48a', .6), r = S.glow(l.x, 3.2, -65.8, 1.2, '#fff4d0', 1.6); w.add(q, 2); w.add(r, 2); return { l, q, r }; }); w.tick((dt, t) => { for (const { l, q, r } of c.lights) q.visible = r.visible = l.on(t); });
  c.wake = S.wake(w, 2); c.wake.visible = S.is('run3');
  const pl = S.sign(.36, .2, S.lettering('1. Let her breathe\n2. Give her a drink\n3. Swing her', '#3a2c1c', '#d9b25a', { size: .8 }), { px: 256 }); pl.position.set(1.2, H.y + .52, -.06); w.add(pl, 2);
};
const wheel = c => { const k = c.ppl.captain; k.free = true; k.fixed = true; k.place(-4.52, -.28, .2, c.H.y + .24); k.pose = k.rest = 'handL'; };
const count = () => S.state.asked.d32 || S.is('course');
S.scene('deck3', {
  world: () => ({ lookA: 1, lookB: 1, still: true, flip: true }), lookA: () => L.night(), lookB: () => L.nightB(), build: w => S.sets.ferry(w, { sea: -44 }), rain: 0, music: 'sea', amb: () => ({ water: 1, engine: S.is('run3') ? .7 : 0 }), vig: .55,
  walk: [[-5.2, .5, 5.5, 1.35]], block: [[-3.0, .72, .3], [3.0, .42, .3]], spots: { start: [.4, 1.05, -.6], resume: [.4, 1.05, .2] },
  shots: { main: { p: [.35, 2.7, 9.6], t: [.35, 1.6, 0], f: 37, track: [-1.7, 1.7, .38] }, wide: { p: [1.5, 3.2, 15], t: [.8, 2.8, 0], f: 42 }, engine: { p: [2.5, 2.3, 4.2], t: [2.35, 1.6, -.4], f: 38 }, lights: { p: [4.2, 3.6, 7.0], t: [12.5, 3.1, -30], f: 48 }, wheel: { p: [-3.6, 3.0, 3.7], t: [-3.9, 2.35, -.4], f: 38 }, penny: { p: [4.1, 2.2, 3.4], t: [4.5, 1.7, -.6], f: 38 }, rail: { p: [1.4, 1.95, 7.4], t: [1.4, .1, 1.5], f: 49 }, away: { p: [6, 3.6, 17], t: [1.5, 2.7, 0], f: 44 } },
  setup,
  async enter(c) {
    if (S.is('open3b')) return; const h = c.hero, k = c.ppl.captain; c.camLock = c.moved = true; S.shot('away'); S.shot('main', .25); await S.wait(1.2);
    await S.play('> We let go at one in the morning. The slack took us out past the last of the chimneys, very quietly, the way you’d leave a party.\n> And that was as far as it took us.'); S.set('open3b'); c.camLock = false; h.faceTo(-3, .72, .3); S.meet('captain', { still: true }); await S.play('T: There’s nobody under us.\nC(worry): What?\nT: In the water. There’s stars, and there’s no boat. She’s still tied up at the Steps.\n~.8\nT(wow): Nobody’s doing this first. It’s just *us*.\nC(wow): …Is that why the engine’s stopped?'); c.conv = null; S.shot('main'); await S.wait(.4); const b = c.ppl.bilge; h.faceTo(b.pos.x, b.pos.z, .3); S.meet('bilge', { still: true }); await S.play('B: Before you see to that. There’s a clerk on the back of your boat, and he’s gone a very odd colour.');
  },
  onLens(c) { if (S.is('sealens')) return; S.set('sealens'); S.run(async () => { S.shot('rail', 1.6); c.moved = true; await S.wait(1.5); await S.play('T(wow): There’s threads in the water. *Hundreds*. They’re going the same way as us.\nT: They’re all going to one place. I just can’t see where it is.'); }); },
  hotspots: [
    { id: 'captain', name: 'Captain Dunnock', who: 'captain', dy: 1, r: .62, stand: () => S.is('run3') ? [-3.2, .65] : [-1.9, .95], look: () => S.is('run3') ? 'She’s got both hands on the wheel. She’s holding it the way you’d hold a baby, or a bomb.' : 'She’s looking at the edge of the world. She’s only ever been told about it.', talk: captain, items: { chart: 'C: You read it out. My eyes were never as good as hers.', shears: 'C(worry): Don’t point those at me, girl.', any: 'C: I’ve only got the two hands. They’re both new.' } },
    { id: 'penny', name: 'Mr Penny', who: 'penny', dy: .8, r: .5, stand: [4.0, .62, 1.9], look: () => S.is('shears3') ? 'He’s looking at the horizon. Somebody’s told him it helps.' : 'It’s Mr Penny. He’s pale green. He’s got something long and shiny across his knees, and he’s trying not to look at it.', talk: penny, items: { ledger: 'P: Oh, don’t. I can see every blot from here.', shears: 'P(worry): No, no. *You* have them.', any: 'P: I’d only be sick on it.' } },
    { id: 'plate', name: 'Brass plate', at: () => [1.2, S.cur.H.y + .6, 0], r: .24, stand: [1.1, .62, PI], look: '“One. Let her breathe. Two. Give her a drink. Three. Swing her, and don’t be rude.” That’s Thackeray’s for you. They used to put a *poem* in with the gaskets.' },
    { id: 'engine', name: 'Engine', at: [2.2, 2.0, -.3], r: .55, wide: 1.6, stand: [2.0, .62, PI], look: () => S.is('run3') ? 'She’s running. *We* started her. She sounds surprised.' : 'She’s stone cold. She’s never been *started*, this one. She’s only ever been going.', use: engine, items: { mds: 'There’s nothing loose. She just doesn’t know how to begin.', any: 'Not in the works.' } },
    { id: 'lights', name: 'Lights out at sea', at: [4.3, 3.35, -6], r: .5, wide: 2.6, stand: [2.4, 1.25, PI], look: lights, use: steer, items: { chart: 'T: “Ask at the Candle. Three, and a dark.” It’s not a riddle. It’s how the light *goes*.', any: 'It’s a long way to throw it.' } },
    { id: 'wheel', name: 'Ship’s wheel', at: [-4.05, 2.35, -.1], r: .4, when: () => !S.is('run3'), stand: [-4.0, .62, PI], look: 'It’s worn smooth in two places. Those aren’t her hands. They’re where somebody *else’s* hands were.', use: 'We’re not going anywhere. It’d only be waving.' },
    { id: 'water', name: 'The water', at: [.5, .02, 2.75], r: .34, wide: 4, stand: [1.6, 1.3, 0], look: async c => { S.shot('rail', 1.8); c.moved = true; await S.wait(1.3); return S.cyc('sea3', ['Nothing under us but stars. I keep looking for my own feet.', 'It’s so flat it’s got the whole sky in it. I feel as if I ought to wipe my boots.']); } },
    { id: 'city', name: 'Low Carrow', at: [-9.6, 2.9, -30], r: .5, wide: 2, stand: [-2.0, 1.2, PI], look: 'There’s a light on in every window. They’ve all stayed up. They’ve never had a night they could do what they liked with.' },
    { id: 'bilge', name: 'Bilge', at: [3.0, 1.35, .42], r: .4, stand: [2.35, .95, 1.2], look: 'He’s sitting with his back to the sea. He says it can start.', use: S.pet2, talk: c => S.bilge2(c, [
      { id: 'bd1', q: 'Is *she* all right, up there?', run: 'B: She’s in your bunk. She’s got your blanket up to her nose. She’s not asleep.\nT(sad): How do you know?\nB: She’s got nobody to tell her when to shut her eyes.' }, { id: 'bd2', q: 'Do cats like the sea?', run: 'B: It’s a great deal of fish, kept in the worst possible way.' }], ['B: I’m told it goes all the way *round*. I’d like that looked into.', 'B: You again.', 'B: Is it always this wide?']) }
  ]
});
async function captain(c) {
  S.meet('captain', { still: S.is('run3') }); if (S.is('run3')) c.hero.faceTo(-4.1, -.4, .3); await S.play(S.is('run3') ? 'C(worry): Which way? Somebody say which *way*.' : S.cyc('capd3', ['C: It just goes *on*, doesn’t it?', 'C: Is it all right, being out here? Has anybody *asked*?']));
  await S.topics([
    { id: 'd31', q: 'Would you like to steer?', when: () => !S.is('run3'), run: 'C(worry): I don’t steer. I put my hands on it, and it *turns*.\nT: That was her.\nC: Then who’s going to turn it?\n~.6\nT: I’m only the mechanic.' },
    { id: 'd32', q: 'Did you ever see the Candle?', run: 'C: Every night. It came in at my window and went round the wall. One, two, three. And then it was *dark*.\nC(glad): I used to try and get to sleep in the dark bit.' },
    { id: 'd33', q: 'Which way do you *think*?', when: () => S.is('run3'), run: 'C: I think you ought to watch it for a while first. That’s what I did. I did it for *years*.' },
    { id: 'd34', q: 'You didn’t have to come.', run: 'C: No. I know.\n~.6\nC(glad): I keep thinking about that. I didn’t *have* to.' }
  ], 'Carry on, Captain.');
}
async function penny(c) {
  S.meet('penny'); const p = c.ppl.penny; if (!S.is('metp3')) { S.set('metp3'); await S.play('T: Mr Penny? What are you doing on my boat?\nP(sad): I’m so sorry. I thought I ought to come and see it.\nP: I’ve never been *on* the sea. I’ve only ever entered it.\nT: It’s flat calm.\nP(sad): It’s the *principle* of the thing.'); } else await S.play(S.cyc('penn3', ['P: Is it further than it was?', 'P: I’m told one gets used to it. I’m told that by people on *land*.']));
  await S.topics([
    { id: 'pd1', q: 'What’s that in your lap?', when: () => !S.is('shears3'), run: async () => { c.camLock = c.moved = true; S.shot('penny', 1.6); await S.wait(.7); await S.play('P(worry): They came down. Past the end of the quay, while you were winding. I thought somebody should pick them up, before a child did.\nT(angry): I don’t want them.\nP: No. Nor do I.\nP(sad): But I can’t put them *down*, you see. I’ve tried. I put them down, and then there I am, looking at them.\n~.9\nT: Give them here.'); p.drop1('shears'); c.hero.hold('shears', S.prop.shears()); c.hero.pose = 'hold'; S.A.play('snip'); await S.wait(.8); S.set('shears3'); S.give('shears'); await S.play('T: They’re only two knives and a bolt.\nP(wow): …Do you know, I never thought of it like that.'); p.mood = p.face = 'calm'; c.hero.drop1('shears'); c.hero.pose = 'idle'; c.camLock = false; } },
    { id: 'pd2', q: 'What’s outside the gate?', run: 'P: Interest.\nT: *What?*\nP: You can’t stop a tide, Miss Marrack. You can only make it queue.\nP(worry): There are two a day. It’s been sixty-one *years*.' },
    { id: 'pd3', q: 'How long have we got?', run: 'P: I looked at my watch. It’s stopped, at ten past four.\nP: They’ve all stopped, out here. I think it’s always that time, where we’re going.' },
    { id: 'pd4', q: 'Why did you draw the line?', run: 'P: I was twenty-six. There was such a great deal of water, and everybody was shouting.\nP(sad): I thought, if I could only get it *written down*.\n~.8\nT: Did it help?\nP: It looked very neat.' }
  ], 'Keep looking at the horizon.');
}
async function engine(c) {
  if (S.is('run3')) return 'First rule: leave a running engine alone.'; const h = c.hero, H = c.H, k = c.ppl.captain; if (!S.is('shears3')) return S.play('B: The *clerk*, Tove. He’s about to be ill on your deck.'); c.camLock = c.moved = true; S.shot('engine', 1.6); await S.wait(.5); await S.play(S.is('triedeng') ? 'T: Right. Again.' : 'T: Nobody’s ever started this one. She’s only ever *been going*.'); S.set('triedeng'); let air = false, oil = false; H.smoke.visible = false;
  const no = async s => { S.A.play('cough'); air = oil = false; await S.wait(.7); await S.play(s); };
  const ok = await S.puzzle([
    { q: 'Open the valve', go: async () => { h.pose = 'reach'; S.A.play('turn'); await S.wait(.5); h.pose = 'idle'; if (air) { air = false; await S.play('T: That’s shut it again.'); } else air = true; } },
    { q: 'Prime the pump', go: async () => { h.pose = 'work'; S.A.play('prime'); await S.wait(.6); h.pose = 'idle'; if (!air) await no('T: She can’t *drink* and hold her breath. Let her breathe first.'); else if (oil) await no('T: Too much. She’s an engine, not a *duck*.'); else oil = true; } },
    { q: 'Swing the flywheel', go: async () => {
      h.pose = 'holdBoth'; S.A.play('creak'); S.tween(.8, q => { H.fly.rotation.z += .12; }); await S.wait(.7); h.pose = 'idle'; if (!air || !oil) { await no(!air ? 'T: Nothing. She’s got no air.' : 'T: Dry as a biscuit. She wants a drink first.'); return; }
      for (let i = 0; i < 3; i++) { S.A.play('clunk'); H.smoke.visible = true; S.tween(.3, () => { H.fly.rotation.z += .15; }); await S.wait(.55); H.smoke.visible = false; } return true; } },
    { q: 'Leave it', bye: true }]);
  if (!ok) { c.camLock = false; return; } await S.wait(.7); c.ppl.captain.look = h; await S.play('C(worry): That’s three coughs and a silence.\n~.5\nT(wow): Captain. Did *she* say that?\nC: No. That was me.'); const i = await S.choose([{ q: 'Swing her again, quick!' }, { q: 'Wait.' }]);
  if (i === 0) { h.pose = 'holdBoth'; await S.wait(.4); S.A.play('cough'); await S.wait(.9); h.pose = 'idle'; await S.play('T(angry): I’ve flooded her. I didn’t give her a *chance*.\nT: Start again. And this time, when she stops, I’m going to let her think.'); c.camLock = false; return; }
  await S.play('T: Wait. Don’t touch her.\n~1.2\nC: What are we waiting for?\nT: For *her*. It’s her turn.\n~1.6'); S.A.play('start'); for (let n = 0; n < 6; n++) { H.smoke.visible = true; S.tween(.28 - n * .03, () => { H.fly.rotation.z += .2; }); await S.wait(.3 - n * .03); } S.set('run3'); H.smoke.visible = true; c.wake.visible = true; S.A.ambience({ water: 1, engine: .7 }); S.tween(2, q => { c.w.water.userData.water.uAmp.value = .1 + .4 * q; }); h.face = 'glad'; await S.wait(.7); await S.play('T(glad): *There* she goes!\nC(wow): She did it by herself!\nT: They do. You’ve just got to leave them room.'); S.A.play('honk'); await S.fade(1, .4); k.free = true; wheel(c); await S.wait(.2); S.shot('wheel'); await S.fade(0, .5); k.look = null; k.face = 'worry';
  await S.play('C(worry): It isn’t turning. I’ve got hold of it and it isn’t *turning*.\nT: No. That’s your job now.\n~.8\nC(wow): I’m *steering*.\nT: You’re steering.\nC: I’d like to go left.\n~.5\nC(wow): *I’d* like to go left!\nT(glad): Go on, then. But not for long. We’re looking for a light.'); c.camLock = false; k.mood = 'wow';
}
async function lights(c) {
  S.shot('lights', 1.6); c.camLock = c.moved = true; await S.wait(1.5); await S.play('T: Three lights, right out on the edge.'); await S.wait(S.is('lk3') ? 3.2 : 5.6); S.set('lk3'); await S.play('T: The middle one just stays on. The other two come and go.'); await S.wait(1.4); if (!S.is('run3')) return 'We’re not going to any of them till that engine’s awake.';
}
async function steer(c) {
  if (!S.is('run3')) return 'We’re not going anywhere till that engine’s awake.'; const k = c.ppl.captain; c.camLock = c.moved = true; S.shot('lights', 1.6); await S.wait(1.3); await S.play('T: Which one’s the Candle?'); let go = -1;
  const pick = n => async () => { go = n; return true; }; const ok = await S.puzzle([{ q: 'The left-hand light', go: pick(2) }, { q: 'The middle light', go: pick(1) }, { q: 'The right-hand light', go: pick(0) }, { q: 'Keep watching', bye: true }]); if (!ok) { c.camLock = false; return; }
  if (go) { await S.play('T: Captain! Steer for ' + (go === 1 ? 'the middle one' : 'the left-hand one') + '!'); await S.fade(1, .7); await S.play(go === 1 ? '> It was a herring boat, with a lantern on the stern and a man asleep beside it.\n> He was doing it all by himself, for the first time in his life. We hadn’t the heart to wake him.' : '> It was a buoy. There was a gull on it, and it kept standing up in front of the lamp to see who we were.\n> It wasn’t the Candle. It was quite a nice gull.'); S.shot('main'); await S.fade(0, .7); c.camLock = false; return 'Back to where we were. I ought to have *counted*.'; }
  await S.play('T: One. Two. Three.\n~1.1\nT(glad): And a dark. That’s her! Captain, the right-hand one!'); S.shot('wheel', 1.3); k.face = 'glad'; await S.wait(.8); await S.play('C(glad): Right it *is*!\n~.5\nC(wow): Oh, she *goes*, doesn’t she? She goes where I *say*!'); S.set('course'); S.A.play('honk'); S.shot('away', .5); S.tween(6, q => { if (S.cur === c) for (const { q: g } of c.lights.slice(0, 1)) g.scale.setScalar(4.0 + q * 6); }); await S.wait(1.6); await S.play('> She went a long way round. She wanted to see what it was like.\n> I let her. Nobody was in a hurry, for the first time in sixty-one years.'); await S.goto('rock', { spot: 'start' });
}
}
