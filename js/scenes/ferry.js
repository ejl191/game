'use strict';
/* Scene one: the deck of the Patient Margaret. Also the title view. */
{
const S = window.SG;
const L = S.looks = {
  dusk: o => S.look(Object.assign({ zen: '#2d2a4c', mid: '#4d6480', hor: '#d08f76', glow: '#d8744a', cloudA: '#3c4260', cloudB: '#c0948c', cover: .52, fogA: '#7a8890', fogB: '#5c7088', fogD: .017, hemiS: '#93adc4', hemiG: '#54474e', hemiI: 1.65, sunC: '#ffb488', sunI: 1.25, rim: '#a4c6da' }, o)),
  /* the water before anything goes wrong: the same evening, near enough */
  duskWater: () => L.dusk({ hor: '#c9977c', fogA: '#74868c' }),
  gold: o => S.look(Object.assign({ zen: '#3b8794', mid: '#8fc2ae', hor: '#f4cf8c', glow: '#e8b060', cloudA: '#b99c90', cloudB: '#f6dfb8', cover: .5, fogA: '#d8b884', fogB: '#a8c4b0', fogD: .013, fogMax: .9, hemiS: '#b8d6cc', hemiG: '#9a7c5c', hemiI: 1.45, sunC: '#ffd79a', sunI: 1.7, rim: '#ffe6b0' }, o)),
  hall: o => S.look(Object.assign({ hemiS: '#8a96bc', hemiG: '#54464e', hemiI: 1.15, sunC: '#aab8e0', sunI: .3, fogA: '#2a2a3a', fogB: '#2a2a3a', fogD: .012, rim: '#94b4d4' }, o)),
  hallGold: o => S.look(Object.assign({ hemiS: '#ffe2b0', hemiG: '#a07850', hemiI: 1.2, sunC: '#ffdca0', sunI: .6, fogA: '#b8905c', fogB: '#b8905c', fogD: .012, rim: '#ffe0a0' }, o))
};
S.mixLook = (to, a, b, k) => { for (const q in to) { if (to[q].isColor) to[q].copy(a[q]).lerp(b[q], k); else to[q] = S.lerp(a[q], b[q], k); } };
S.turnGold = (c, sec) => { const a = L.duskWater(), b = L.gold(); return S.tween(sec, k => S.mixLook(c.w.lookB, a, b, k)); };

const start = c => { const H = c.H; H.smoke.visible = true; c.running = true; };
const setup = c => {
  const H = c.H; c.add('captain', 'captain', { x: -2.75, z: .72, ry: .35, pose: 'pipe' }).hold('pipe', S.prop.pipe());
  H.pin.visible = !S.is('pin') || S.is('engine'); H.boltMesh.visible = !S.is('gotbolt'); H.bell.visible = true; if (S.is('gotbolt')) { H.bell.position.set(-.35, H.y + .36, .55); H.bell.rotation.x = 1.3; } H.lid.rotation.x = S.is('tools') ? -1.9 : 0; if (S.is('engine')) start(c); if (S.is('late')) c.lag = 1.15;
  let sw = 0; c.ring = () => { sw = 1; }; c.w.tick((dt, t) => { if (c.running) H.fly.rotation.z -= dt * 7; sw = S.damp(sw, 0, .7, dt); if (!S.is('gotbolt')) H.bell.rotation.z = Math.sin(t * 7) * sw * .55; });
  c.puff = S.specks({ n: 14, box: [-2.62, 2.62, .95, .12, .5, .12], size: .16, col: '#a8a4ac', vel: [.03, .12, 0], sway: .05, add: false, soft: .3 }); c.w.add(c.puff, 1);
};

const base = { build: w => S.sets.ferry(w), rain: 1, walk: [[-5.2, .5, 5.5, 1.35]], block: [[5.35, .7, .42], [-2.75, .72, .38]], music: 'above', amb: () => ({ rain: 1, water: 1, engine: S.is('engine') ? .8 : 0 }) };
S.scene('title', Object.assign({}, base, { world: () => ({ lookA: 1, lookB: 1 }), lookA: () => L.dusk(), lookB: () => L.gold(), spots: { start: [.4, 1.2, .1] }, shots: { main: { p: [-1.6, 2.2, 14.6], t: [-2.9, 3.2, 0], f: 38 } }, setup(c) { c.hero.pose = 'idle'; c.add('captain', 'captain', { x: -2.75, z: .72, ry: .35, pose: 'pipe' }).hold('pipe', S.prop.pipe()); c.H.smoke.visible = true; c.w.tick(dt => { c.H.fly.rotation.z -= dt * 2; }); } }));

S.scene('ferry', Object.assign({}, base, {
  world: () => ({ lookA: 1, lookB: 1 }), lookA: () => L.dusk(), lookB: () => S.is('late') ? L.gold() : L.duskWater(),
  spots: { start: [1.6, 1.0, -.4], quay: [4.9, 1.0, -1.2], resume: [.6, 1.0, .3] },
  shots: { main: { p: [.35, 2.7, 9.6], t: [.35, 1.6, 0], f: 37, track: [-1.7, 1.7, .38] }, wide: { p: [-2.5, 2.4, 15.5], t: [-2.6, 4.4, 0], f: 44 }, wide2: { p: [-1.2, 2.5, 13], t: [-1.3, 3.0, 0], f: 38 }, engine: { p: [1.9, 2.2, 3.4], t: [1.9, 1.62, -.4], f: 34 }, lag: { p: [.5, 1.95, 7.4], t: [.5, .25, 1.5], f: 49 }, lag2: { p: [.5, 1.5, 5.6], t: [.5, -.55, 2.0], f: 40 }, name: { p: [.4, 1.3, 5.6], t: [.4, .75, 1.7], f: 34 }, bell: { p: [-.6, 2.5, 3.4], t: [-.6, 2.3, 0], f: 30 } },
  setup,
  async enter(c, o) {
    if (S.is('intro')) return; S.set('intro'); c.hero.pose = 'work'; c.hero.place(1.7, .62, Math.PI); S.shot('wide'); S.shot('wide2', .13); await S.wait(1.2);
    await S.play('> Ask anyone in Low Carrow how the city drowned and they’ll tell you it was slow, and on a Tuesday.\n> Sixty-one years on, we live in the top halves of houses, and we get about by boat.\n> Somebody has to keep the boats going. That’s me.');
    S.shot('engine'); S.A.play('cough'); await S.wait(1.3); c.hero.pose = 'idle'; S.meet('captain', { still: true }); c.hero.faceTo(-2.7, .8, .3);
    await S.play('C: That’s three coughs and a silence, Marrack.\nT: I heard.\nC: I only mention it because the silence is still going on.\nT: Give me ten minutes and nobody talking.\nC: I’ll give you one of those.');
    c.conv = null; S.shot('main'); S.wait(.8).then(() => S.toast('Tap the deck to walk. Tap a thing or a person to deal with it.', null, 6));
  },
  hotspots: [
    { id: 'engine', name: 'Engine', at: [1.75, 1.85, -.2], r: .62, wide: 1.7, stand: [1.75, .62, Math.PI],
      look: () => S.is('engine') ? 'Purring. If you were raised by drawers of spoons.' : S.is('pin') ? 'She wants a new coupling pin. Half-inch brass, long as my finger. There’s one just like it holding up the ship’s bell. I know, because I put it there.' : 'She’s a Thackeray two-stroke, older than the flood and about as cheerful. Flywheel’s fine. Belt’s fine. It’ll be something small. It’s always something small.',
      use: async c => { if (S.is('engine')) return 'Leave a running engine alone. First rule. Second rule is the same as the first.'; if (S.is('pin')) return 'Not without a pin to couple it.'; S.shot('engine'); c.moved = true; c.hero.pose = 'work'; await S.wait(.8); S.A.play('clunk'); c.H.pin.visible = false; await S.play('T: Here’s the trouble. The coupling pin’s sheared.\nT(worry): No. Sheared is rough. This has been *cut*. Clean as cheese.'); S.set('pin'); S.give('pin'); await S.play('T: Well, whatever did it, I need another. Half an inch of good brass, long as my finger.'); },
      items: { bolt: async c => { S.shot('engine'); c.moved = true; c.hero.pose = 'work'; await S.wait(.5); S.A.play('spanner'); await S.wait(.9); S.take('bolt'); c.H.pin.visible = true; S.A.play('clunk'); await S.wait(.6); S.set('engine'); S.A.play('cough'); await S.wait(1); start(c); S.A.ambience({ rain: 1, water: 1, engine: .8 }); await S.wait(.6); await theLag(c); }, spanner: () => S.is('engine') ? 'Everything’s as tight as it’s going to get.' : 'Nothing to tighten until there’s a pin in her.', pin: 'Two halves don’t make a whole. Not in engines.', twine: 'I’ve seen it done. I was one of the people who had to swim.' } },
    { id: 'tools', name: 'Toolbox', at: [3.55, 1.3, .2], r: .36, wide: 1.4, stand: [3.4, .75, Math.PI], look: 'My toolbox. Everything in it has a place, and the place is wherever I last dropped it.', use: async c => { if (S.is('tools')) return 'I’ve got what I need. The rest is washers and hope.'; c.hero.pose = 'reach'; await S.tween(.5, k => { c.H.lid.rotation.x = -1.9 * k; }); S.A.play('clunk'); S.set('tools'); S.give('spanner'); await S.wait(.9); S.give('twine'); document.getElementById('bBag').classList.add('new'); await S.play('T: Spanner. Twine. Between them they’ll fix most things. What they won’t fix, you apologise to.'); } },
    { id: 'bell', name: 'Ship’s bell', at: () => S.is('gotbolt') ? [-.35, 1.35, .5] : [-.63, 2.35, .1], r: .42, stand: [-.55, .62, Math.PI], look: () => S.is('gotbolt') ? 'It’s having a lie-down.' : 'The ship’s bell. Hangs off a bracket by one half-inch brass bolt.',
      use: async c => { if (S.is('gotbolt')) return 'It’s having a lie-down.'; S.shot('bell'); c.moved = true; c.hero.pose = 'reachUp'; await S.wait(.5); c.ring(); await S.wait(1.15); S.A.play('bell'); await S.wait(1); c.hero.pose = 'idle'; if (!S.is('rung')) { S.set('rung'); await S.play('T(worry): That’s odd. It swung, and *then* it rang.'); } else await S.play('T: Still late.'); },
      items: { spanner: async c => { if (S.is('gotbolt')) return 'It’s having a lie-down.'; if (!S.is('bellok')) { S.meet('captain', { still: true }); await S.play('C(angry): Marrack. Unhand my bell.\nT: It’s only the bolt I want.\nC: Then you’ll come over here and want it to my face.'); return; } S.shot('bell'); c.moved = true; c.hero.pose = 'reachUp'; S.A.play('spanner'); await S.wait(1); S.set('gotbolt'); c.H.boltMesh.visible = false; c.H.bell.position.set(-.35, c.H.y + .36, .55); c.H.bell.rotation.set(1.3, 0, 0); S.A.play('clunk'); S.give('bolt'); await S.play('T: There. Have a rest, old thing.'); } } },
    { id: 'captain', name: 'Captain Dunnock', who: 'captain', r: .62, stand: [-1.7, .9], look: 'Captain Dunnock. Forty years on the water, and she’s never once been seen looking at it.', talk: captain, items: { any: 'She’d only tell me I was holding it wrong.' } },
    { id: 'belt', name: 'Lifebelt', at: [-4.1, 1.5, .4], r: .34, stand: [-4.0, .8, Math.PI], look: '“Patient Margaret.” Named after the captain’s mother, who wasn’t.' },
    { id: 'tower', name: 'The Exchange', at: [-7.6, 5.0, -20], r: 2.2, stand: [-2.0, 1.2, -2.6], look: () => S.is('late') ? 'The Exchange. Ten past nine, it says. The one in the water says something else. How long has it said something else?' : 'The Exchange. They used to buy and sell corn in there. Now the tide does the trading. The clock’s said ten past nine since I was six.' },
    { id: 'water', name: 'The water', at: [.5, .02, 2.75], r: .34, wide: 4, stand: [.5, 1.3, 0], look: async c => { S.shot('lag'); c.moved = true; await S.wait(1.6); return S.is('late') ? ['T(worry): I nod. I wait. She nods.', 'T(worry): She’s getting later.'][S.is('lens') ? 1 : 0] : 'Black water, with the city standing on its head in it. I’ve never liked how neatly it does that.'; } },
    { id: 'off', name: 'Gangplank to Tallow Steps', exit: async () => { if (!S.is('engine')) return 'Not until she’s running. The captain would have me stuffed.'; await S.goto('quay', { spot: 'ferry' }); }, at: [6.6, 1.5, .3], r: .7, stand: [5.4, 1.15, 1.6] }
  ]
}));

async function theLag(c) {
  S.meet('captain', { still: true }); await S.play('T(glad): There. Purring.\nC: It sounds like a drawer full of spoons.\nT: That’s purring.'); c.conv = null; S.shot('main'); await S.walk('tove', .5, 1.3); c.hero.turn(0); c.hero.look = [.5, -1.5, 4]; S.shot('lag'); await S.wait(1.4);
  await S.play('T: I’ve oil on my nose, haven’t I.'); c.hero.pose = 'think'; await S.wait(1.5); c.hero.pose = 'idle'; await S.wait(1.1); c.lag = 1.15; S.set('late');
  c.hero.pose = 'wave'; await S.wait(2.7); c.hero.face = 'worry'; await S.play('T(worry): …'); c.hero.pose = 'idle'; await S.wait(2.0); c.hero.pose = 'point'; await S.wait(1.7); c.hero.pose = 'idle'; S.A.play('sting'); await S.wait(1.6);
  S.meet('captain', { still: true }); await S.play('T(worry): Captain? My reflection’s late.\nC: Late for what?\nT: For *me*.'); c.camLock = true; S.shot('lag2'); c.moved = true; await Promise.all([S.turnGold(c, 4.5), S.wait(4.8)]); await S.play('T(wow): And since when is the water *gold*?'); c.camLock = false; c.hero.look = c.ppl.captain;
  await S.play('C: Don’t look at it long, girl.\nC: The lamps are out on Tallow Steps. No lamps, no passengers. Go and find out why.\nT: Isn’t that the lamplighter’s job?\nC: That’s right.\nT: Who’s the lamplighter?\n~1.2\nC(worry): There’s… There must be one.\nC: Go and ask.');
}

async function captain(c) {
  S.meet('captain'); if (!S.is('metcap')) { S.set('metcap'); await S.play('C: You’re not a mechanic’s idea of quick, are you?\nT: I’m the captain’s idea of cheap.'); } else await S.play(S.is('engine') ? 'C: What now?' : 'C: She’s still quiet, Marrack.');
  await S.topics([
    { id: 'c1', q: 'Somebody cut the coupling pin.', when: () => S.is('pin') && !S.is('late'), run: 'T: The pin’s been cut. Not worn, not sheared. Cut.\nC: Who’d cut a pin inside a running engine?\nT: Nobody. You’d lose the arm.\nC: Then it isn’t cut. Fix it.' },
    { id: 'c2', q: 'I need the bolt out of your bell.', when: () => S.is('pin') && !S.is('gotbolt') && !S.is('bellok'), run: async () => { await S.play('C: No.\nT: It’s the right size.\nC: A ferry without a bell is just a rumour, Marrack.\nT: A ferry without an engine is just a shed.\n~.8\nC(worry): It’s been ringing late.\nT: Late?\nC: I pull the cord, and there’s a wait. As if it has to *think*. Since Tuesday.\nT: Bells don’t ring late.\nC: That one does. Take your bolt. Maybe a rest’ll do it good.'); S.set('bellok'); } },
    { id: 'c3', q: 'Why don’t you ever look at the water?', run: 'C: Forty years I’ve worked with it. You don’t stare at people you work with.\nT: It’s water, Captain.\nC: Then it won’t mind.\nC: My mother sailed these streets when they were streets. She said, give the water a nod and no more. If you look long enough, something down there has to keep looking *back*.' },
    { id: 'c4', q: 'Remind me how the ferryman’s splice goes.', when: () => S.is('tools'), run: 'C(angry): You’ve *forgotten*?\nT: I like to hear you say it.\nC: Left, over. Right, under. Left, through. And pull like you mean it.\nC(glad): First thing I ever taught you.\nT(glad): First thing you taught me was where to stand so you could shout.\nC: That was for the splice.' },
    { id: 'c5', q: 'What do you know about the lamps?', when: () => S.is('late') && !S.is('remember'), run: 'C: They come on at dusk. Now they don’t.\nT: Someone must do it.\nC(worry): You’d think so. Every time I go to say who, I find I’m thinking about supper.' },
    { id: 'c6', q: 'Think about lamp time. What’s it like?', when: () => S.is('remember') && !S.is('f_song'), run: async () => { await S.play('C: Dusk. Damp. Some fool murdering “The Herring Queen” all the way down the Steps, flat as a plate.\n~1\nC(wow): …Who *was* that? Every night. I used to shout at him.\nT: What did he do?\nC: He’d bow.\n~.8\nC(sad): I haven’t shouted at anyone since Tuesday. I thought I was mellowing.'); S.set('f_song'); S.A.play('chime'); S.toast('Remember this: he sang “The Herring Queen”'); } },
    { id: 'c7', q: 'His name is Corin Teague.', when: () => S.is('corin'), run: 'C: Teague. *Teague!* Nineteen years I’ve been shouting “pipe down” at that man and he’s never once done it.\nC(glad): Good.' }
  ], 'I’ll get on.');
}
}
