'use strict';
/* Scene two: Tallow Steps, the drowned end of the city. */
{
const S = window.SG, L = S.looks;
const fade = () => S.is('corin') ? 1 : .34 + .16 * ['g_tea', 'g_song', 'g_hat'].filter(S.is).length;

const setup = c => {
  const H = c.H, w = c.w; c.lag = 1.15;
  const t = c.add('teague', 'teague', { x: .75, z: -1.0, ry: .35, pose: 'sit', layer: 1, fade: true }); t.fixed = true; t.mat.userData.u.uFade.value = fade(); t.mood = t.face = 'sad'; if (S.is('corin')) { t.mood = t.face = 'calm'; }
  const d = c.add('dilly', 'dilly', { x: -6.2, z: -4.5, ry: .15, pose: 'idle' }); d.fixed = true;
  c.cat({ x: 3.15, z: -.32, ry: .1, layer: 2 }); const g = c.cat({ x: 3.15, z: -.32, ry: .1, layer: 3, extra: true }); g.mat.userData.u.uEmit.value = .5; g.mat.userData.u.uTint.value.set('#bfe8dc');
  H.lamps.forEach(l => l.set(S.is('corin') ? 0 : 0)); if (S.is('urn')) steam(c);
  H.chain.visible = !S.is('unchained');
  /* what the saltglass shows: every tie runs down to the water */
  const tie = (p, k = .8, r = .014) => w.add(S.tie([p, [p[0] + .1, p[1] * .7 + .3, p[2] * .4 + .3], [p[0] - .15, .55, .55], [p[0], -.6, 1.1]], { k, r }), 3); const r = S.rng(6);
  for (const [x, y] of [[-12.6, 5.4], [-11, 3.4], [-8, 5], [-6.7, 5.2], [-5.4, 4.6], [3.6, 4.4], [5.6, 5.4], [7.6, 4.3], [10.5, 5.6], [12.3, 3.6]]) tie([x + r() * .3, y, -5.3], .55); for (const l of H.lamps) if (l.x !== 1.9) tie([l.x, l.y, -.7]); for (let i = 0; i < 6; i++) tie([-7.6 + i * .5, 2.0 + r() * .5, -4.2 + r()], .8, .011); tie([8.1, .5, .9], .7);
  w.add(S.tie([[H.towerX, 24, -44], [H.towerX + 1, 14, -36], [H.towerX - .4, 3, -28], [H.towerX, -1, -24]], { k: 2.2, r: .06 }), 3);
  c.cut = w.add(S.tie([[.75, 1.75, -1.1], [.95, 1.2, -.4], [1.3, .95, .2], [1.15, 1.35, .7]], { k: 1.6, sway: .22, r: .02 }), 3); const mine = S.tie([[0, 1.15, -.1], [.05, .7, .5], [-.1, -.1, .9], [0, -1, 1.2]], { k: .8, sway: .03, r: .009 }); mine.layers.set(3); c.hero.g.add(mine);
  for (let i = 0; i < 9; i++) { const q = S.glow(3.0 + i * .52, H.y + .04, -.75 + (i % 2) * .22, .3, '#9fe8d8', .55); q.scale.set(.34, .12, 1); w.add(q, 3); }
};
const steam = c => { if (c.steam) return; const u = c.H.urn; c.steam = c.w.add(S.specks({ n: 16, box: [u[0] + .13, u[1] + .8, u[2], .1, .8, .1], size: .22, col: '#e8e4dc', vel: [.03, .25, 0], sway: .06, add: false, soft: .28 })); };

S.scene('quay', {
  world: () => ({ lookA: 1, lookB: 1 }), lookA: () => L.dusk(), lookB: () => L.gold(), build: w => S.sets.quay(w), rain: 1, music: 'above', amb: { rain: 1, water: 1 },
  walk: [[-12, -3.1, 10.6, -.6], [-4.3, -4.7, 10.2, -3.1]], block: [[1.9, -.72, .42], [-9.7, -.72, .36], [9.6, -.72, .36], [.75, -1, .62], [-8.6, -.42, .4], [-2.9, -.42, .4], [7.3, -.42, .4], [-4.55, -3.35, .42], [-2.1, -4.9, .75], [-4.45, -4.5, .5]],
  spots: { start: [-10.8, -1.4, 1.2], ferry: [-10.8, -1.4, 1.2], chapel: [5.6, -4.2, .2], exchange: [8.0, -1.1, -2.6], resume: [-1, -1.8, .3] },
  shots: { main: { p: [0, 2.55, 9.4], t: [0, 1.5, -2], f: 35, track: [-7.6, 7.2, .92] }, start: { p: [-3, 3.4, 13.5], t: [-2, 3.2, -4], f: 42 }, water: { p: [2.6, 2.3, 8.6], t: [2.6, .45, 0], f: 49 }, cat: { p: [2.9, 1.5, 4.6], t: [2.9, -.55, .3], f: 30 }, cat2: { p: [2.6, 1.7, 5.4], t: [2.75, .05, -.4], f: 40 }, lamp: { p: [1.4, 1.75, 2.6], t: [1.6, 1.5, -.8], f: 38 }, sky: { p: [0, 2.3, 8.6], t: [-.6, 5.2, -20], f: 42 }, punt: { p: [7.6, 2.0, 7], t: [7.8, 1.0, -.6], f: 36 } },
  setup,
  async enter(c, o) { if (!S.is('steps')) { S.set('steps'); S.shot('start'); S.shot('main', .55); S.walk('tove', -8.6, -1.8); await S.wait(2.6); await S.play('T: Tallow Steps. Dark as the inside of a boot.'); c.calm = true; } },
  onLens(c) { if (S.is('seen')) return; S.run(async () => {
    S.set('seen'); S.shot('start', .7); c.moved = true; await S.wait(1.4); await S.play('T(wow): Oh.\nT: Everything’s *tied*. Every window, every lamp. Silver, going down into the water.'); S.shot('sky', 1.1); await S.wait(1.6); await S.play('T(worry): The whole of the Exchange, and there’s only one thread on it.');
    S.shot('lamp', 1.6); await S.wait(1.3); await S.play('T: And Mr Teague’s has been cut. The end’s just drifting.\nT(worry): …And mine. Mine’s half cut through.'); await S.walk('tove', 2.55, -.85, true); c.hero.turn(.4); S.shot('cat2');
    await S.play('B: Now you see the trouble.\nT: Can I tie him back on?\nB: It wants two ends. One’s up there, such as it is. The other’s down here with me. And just at present there isn’t enough of him to tie *to*. He’s more hat than man.\nT: How do I get more of him?\nB: How does anyone? Ask the people who noticed him.\nT: Nobody remembers him.\nB: Their *heads* don’t.'); S.set('remember'); }); },
  hotspots: [
    { id: 'dilly', name: 'Dilly Prue', who: 'dilly', dy: 1.25, r: .5, stand: [-5.2, -2.95], look: 'Dilly Prue. She’s sold tea to everyone on the Steps, and advice to everyone who only wanted tea.', talk: dilly, items: { any: 'She’d only find a use for it, and then I’d never see it again.' } },
    { id: 'urn', name: 'Tea urn', at: [-7.55, 2.2, -3.8], r: .45, stand: [-7.4, -2.95, Math.PI], look: () => S.is('urn') ? 'Singing like a kettle in love.' : 'A copper tea urn. It hisses, and something’s rattling in the valve.', use: () => S.is('urn') ? 'It’s working. Don’t touch it. Don’t even look proud.' : 'The valve’s seized solid. That’s not a job for fingers.',
      items: { spanner: async c => { if (S.is('urn')) return 'It’s fixed. If I fix it again it’ll break.'; c.hero.pose = 'work'; S.A.play('spanner'); await S.wait(1.1); await S.play('T: Quarter turn. Bit more…'); S.A.play('pour'); steam(c); S.set('urn'); c.hero.pose = 'idle'; await S.play('T: There’s your culprit. It’s a button.'); S.meet('dilly'); await S.play('D(wow): That’s my good button!\nD(glad): Listen to it *sing*! You’re a marvel, you are. I’d offer you an eel, but I can see your face.'); } } },
    { id: 'mug', name: 'The mug on the end', at: [-6.0, 2.1, -4.9], r: .24, when: () => S.is('remember') && !S.is('f_tea'), stand: [-5.9, -2.95], look: 'One hook empty, and one mug already down and full. Lemon in it. Still steaming. There’s nobody at the counter but me.' },
    { id: 'eel', name: 'Eel bucket', at: [-4.55, .95, -3.35], r: .36, when: () => !S.is('gotbucket'), stand: [-4.2, -2.7], look: 'There’s an eel in there, going round and round. I know the feeling.', use: async () => { S.meet('dilly', { still: true }); await S.play('D(angry): Oi! That’s Gerald’s.'); } },
    { id: 'board', name: 'Notice board', at: [-2.1, 2.0, -4.85], r: .6, wide: 1.2, stand: [-2.1, -4.0, Math.PI], look: ['“Lost: one hat. Black, tall. Answers to nothing.”', '“Tides. In. Later, out.”', '“The Exchange clock will be mended on Tuesday.” It doesn’t say which.', '“Has anyone seen”, and then nothing. Just the pin holes where the rest of it was.', '“Prue’s Hot Eels. Now With Tea.” I hope that means *also*.'] },
    { id: 'tower', name: 'The Exchange', at: [-1.0, 5.2, -20], r: 2.0, stand: [-.6, -4.2, Math.PI], look: () => S.is('corin') ? 'That’s where he’s gone. The man with the shears.' : 'The Exchange, leaning on the sky. Was it always that thin? Not narrow. *Thin*. Like a cup you can see your fingers through.' },
    { id: 'teague', name: () => S.is('corin') ? 'Corin Teague' : 'Man on a crate', who: 'teague', dy: 1.0, r: .55, stand: [-.35, -1.5], look: () => S.is('corin') ? 'Corin Teague, lamplighter. You couldn’t miss him if you tried.' : 'An old man in a top hat, sitting on a crate in the rain. If I look straight at him I can see the wall behind him.', talk: teague, items: { twine: 'It wants the other end before I can splice it.', any: 'It’d go straight through him, poor soul.' } },
    { id: 'lamp', name: 'Dead lamp', at: [1.9, 3.0, -.72], r: .75, wide: .6, stand: [2.5, -1.3], look: 'Cold as a key. There’s oil in it. There’s a wick. It’s just… not lit, in the way a stopped clock’s not late.', use: 'I’ve no flame. And I’ve a feeling a flame wouldn’t stay.' },
    { id: 'salt', name: 'White ring', at: [1.9, 1.15, -.72], r: .26, wide: 1.4, stand: [2.55, -1.1], look: () => S.is('gotsalt') ? 'I’ve had enough off it. It’s already growing back.' : 'A hard white line round the foot of the lamp, as if a tide stopped there once and never left.', use: () => S.is('gotsalt') ? 'I’ve got some.' : 'It won’t come off with fingernails. I haven’t got any fingernails. It wants something with a good clean edge.',
      items: { pin: async c => { if (S.is('gotsalt')) return 'I’ve got plenty.'; c.hero.pose = 'work'; S.A.play('scrape'); await S.wait(1.1); S.set('gotsalt'); S.give('salt'); await S.play('T: Whatever cut this pin, it left an edge you could shave with. There. Colder than it ought to be.'); } } },
    { id: 'water', name: 'Lamplight on the water', at: [2.05, .02, 2.9], r: .42, wide: 1.5, stand: [2.6, -.62, .1], look: water, items: { bucket: scoop, bucketlit: 'I’ve got my light. Greedy to take two.', any: 'I’m not dropping that in there. Somebody might drop it back.' } },
    { id: 'bilge', name: 'Bilge', at: [3.35, .02, 2.0], r: .34, wide: 1.3, when: () => S.is('bilge'), stand: [2.75, -.62, .4], look: 'My cat, who died in March, sitting on the wrong side of the water and washing his foot at me.', talk: bilge, items: { any: 'He says no. He hasn’t said it out loud, but he says no.' } },
    { id: 'church', name: 'P. Lund, Glass', exit: async () => { S.A.play('creak'); await S.goto('chapel', { spot: 'start' }); }, at: [5.6, 2.0, -5.4], r: .95, wide: .7, stand: [5.6, -4.65, Math.PI] },
    { id: 'jars', name: 'Glass jars', at: [3.75, 1.0, -5.05], r: .3, wide: 1.4, stand: [3.8, -4.2, Math.PI], look: 'Seconds, left out for anyone who wants them. Every one’s better than anything I own.' },
    { id: 'punt', name: 'Lamplighter’s punt', at: [8.3, .55, 1.0], r: .5, wide: 2.6, stand: [8.1, -.95, 0], look: () => S.is('corin') ? 'Mr Teague’s punt. She leaks on the left.' : 'A punt with a lamp on the prow. Chained up, and a good chain too.', use: async c => { if (S.is('unchained')) return row(c); return S.is('corin') ? 'He gave me the key for that.' : 'Chained.'; }, items: { spanner: () => S.is('unchained') ? 'She’s loose already.' : 'I could have that chain off in ten minutes. But it’s somebody’s. That’s what a chain means.', key: async c => { S.set('unchained'); S.A.play('turn'); c.H.chain.visible = false; S.take('key'); await S.wait(.6); await row(c); } } },
    { id: 'ferry', name: 'The Patient Margaret', exit: async () => { await S.goto('ferry', { spot: 'quay' }); }, at: [-12.6, 1.4, .4], r: .8, stand: [-11.8, -1.0, -.6] }
  ]
});

async function row(c) { S.shot('punt', 1.2); c.moved = true; await S.play(S.is('exch') ? 'T: Back to the Exchange, then.' : 'T: The Exchange. Right. Mind the left side.'); S.A.play('splash'); await S.goto('exchange', { spot: 'start' }); }

async function water(c) {
  S.shot('water'); c.moved = true; await S.wait(.9); if (S.is('bilge')) return S.is('recipe') && !S.is('flame') ? 'The lamp’s out. The lamp *in the water* is burning. It’s just sitting there on top, like something you could pick up.' : 'The lamp’s out up here. Down there it’s still burning, and there’s an empty crate beside it.';
  await S.play('T: That’s not right. The lamp’s out. The lamp *in the water* is burning.\nT(worry): And there’s no Mr Teague on the crate down there. Just the crate.\nB: Took you long enough.\nT(wow): Who said that?\nB: Down here. No. *Down* here. Honestly, it’s like training a dog.'); S.shot('cat'); S.A.play('sting'); await S.wait(1.2);
  await S.play('T(wow): …Bilge?\nT: You died. In March. I buried you in a biscuit tin.\nB: And I was very touched. It was a good tin.'); S.set('bilge'); await bilge(c, true);
}
async function bilge(c, first) {
  if (!first) { S.shot('cat2'); c.moved = true; c.camLock = true; await S.play(S.val('bilgeN') % 2 ? 'B: I was about to have a nap.' : 'B: You again.'); S.set('bilgeN', (S.val('bilgeN') || 0) + 1); } else S.shot('cat2'); c.camLock = true; c.conv = null;
  await S.topics([
    { id: 'b1', q: 'You can talk.', run: 'B: I could always talk. I’m the *reflection*. You only ever asked the other one.' },
    { id: 'b2', q: 'What’s happening to the water?', run: 'B: It’s not the water, it’s the string. Everything up there has one down here. A thing and its reflection, tied together. You move, it moves. It’s all very tedious, and it holds the world up.\nT: And?\nB: And somebody’s going about with a pair of shears.' },
    { id: 'b3', q: 'Who is he?', when: () => S.state.asked.b2, run: 'B: Calls himself the Shearwater. Which is a sort of bird, so he’s either a poet or an idiot. Big fellow. Brass head.' },
    { id: 'b4', q: 'What happens to a thing when it’s cut?', when: () => S.state.asked.b2, run: 'B: Look at your lamplighter. Up there, people stop noticing you. Then *you* stop noticing you. Then there’s a crate with nobody on it.\nT: And down there?\nB: I’ll not put you off your dinner.' },
    { id: 'b5', q: 'Why is my reflection late?', when: () => S.state.asked.b2, run: 'B: Because he’s started on yours. Halfway through, by the look of it. Your engine pin happened to be standing next to it at the time.\nT(worry): He was *that close*?\nB: You were whistling.' },
    { id: 'b6', q: 'How do I stop him?', when: () => !S.is('lens'), run: 'B: You can’t mend what you can’t see. You want a saltglass. Perpetua Lund used to pour them, before she got sad.\nB: Go and ask her. I’d leave the cat out of it. People get peculiar.' },
    { id: 'b7', q: 'What’s it like, being dead?', run: 'B: I’m not dead. *He’s* dead. I was simply left in the middle of a stretch.\nB(sad): …You might scratch the water now and then. It’s not the same, but one notices.' },
    { id: 'b8', q: 'What should I be doing?', run: async () => { const G = S.goal(), k = 'hint_' + G.id, n = Math.min(S.val(k) || 0, G.hints.length - 1); S.set(k, n + 1); await S.say('bilge', G.hints[n]); } }
  ], 'Stay there.');
}
async function scoop(c) {
  if (S.is('flame')) return 'The furnace is lit. Leave the poor lamp something.'; if (!S.is('recipe')) return S.is('bilge') ? 'I could scoop that light straight up. I can’t think why I’d want to. Yet.' : 'It’s only water. Isn’t it?';
  S.shot('water'); c.moved = true; c.hero.pose = 'water'; await S.wait(1.1); S.A.play('splash'); await S.wait(.5); S.A.play('light'); c.hero.hold('bucket', S.prop.bucket(true)); S.take('bucket'); S.give('bucketlit'); c.hero.pose = 'hold'; await S.wait(.7); S.shot(S.one(c.hero, { d: 2.7 }));
  await S.play('T(wow): I’ve a bucket of water with a lamp burning in it.\nT: I’m just going to carry on as if that’s all right.'); c.hero.drop1('bucket');
}

async function dilly(c) {
  S.meet('dilly'); if (!S.is('metdil')) { S.set('metdil'); await S.play('D(glad): Tove Marrack! You look like something the tide changed its mind about.\nD: Tea? You’ll not get tea. The urn’s sulking.'); } else await S.play(S.is('urn') ? 'D(glad): Here she is. The urn whisperer.' : 'D: Still sulking, before you ask. The urn, not me.');
  await S.topics([
    { id: 'd1', q: 'What’s wrong with the urn?', when: () => !S.is('urn'), run: 'D: It hisses, it rattles, and it gives me nothing. I was married to one like that.\nT: I could look at it.\nD: Would you? There’s an eel in it for you.\nT: I’d sooner not.\nD: There’s *not* an eel in it for you, then.' },
    { id: 'd2', q: 'Why are the lamps out?', when: () => !S.is('corin'), run: 'D: Are they? …So they are. D’you know, I’ve been squinting all week and I thought it was my age.\nT: Who usually lights them?\nD: Well, the… You know. Him.\nT: Who?\nD(worry): There’s no him, is there? I don’t know why I said *him*. They just come on, love. They’ve always just come on.' },
    { id: 'd3', q: 'Who’s the man on the crate?', when: () => !S.is('corin'), run: 'D: What man?\nT: By the lamp. Top hat. He’s looking right at us.\nD(worry): There’s nobody there, love. Have you had your dinner?' },
    { id: 'd4', q: 'Can I borrow that bucket?', when: () => S.is('bilge') && !S.is('gotbucket'), run: async () => { if (!S.is('urn')) return S.play('D: Gerald’s bucket? I don’t lend to people when I’ve had no tea.'); await S.play('D: That’s Gerald’s bucket.\nT: Who’s Gerald?\nD: The eel.\nT: I’ll be careful with it.\nD: Go on, then. You did mend the urn. He can have the sink.\nD: He’ll want it back, mind. He’s particular.'); S.set('gotbucket'); S.give('bucket'); } },
    { id: 'd5', q: 'Whose mug is that, on the end?', when: () => S.is('remember') && !S.is('f_tea'), run: async () => { await S.play('D: That one? Nobody’s. It’s always been nobody’s.\n~.7\nD: Funny thing, though. Every night, lamp time, I pour it out. Two sugars, slice of lemon. And then I stand here holding it like a lemon myself, because there’s nobody to give it to.\nT: Every night?\nD(worry): What d’you suppose that means?\nT: It means your hands remember him.\nD(sad): …Two sugars. He always looked so pleased to be *asked*.'); S.set('f_tea'); S.A.play('chime'); S.toast('Remember this: two sugars and a slice of lemon'); } },
    { id: 'd6', q: 'How’s Mr Teague’s tea?', when: () => S.is('corin'), run: 'D(glad): Drunk! He drank it! And he said it was the best he’d had since Tuesday, and I said it’s the *only* one you’ve had since Tuesday, and he laughed.\nD: I don’t know what you did, love. But I’ve stopped squinting.' },
    { id: 'd7', q: 'What’s the news on the Steps?', run: 'D: Well. The Hobdays have gone up another floor. That’s them in the attic now, all six and the harmonium. And they’re saying the water’s *down* an inch since spring.\nT: Down?\nD: That’s what I said. I said, where’s it gone, then? Somebody must have it.' }
  ], 'Mind the eels.');
}

async function teague(c) {
  S.meet('teague'); const t = c.ppl.teague;
  if (!S.is('mettea')) { S.set('mettea'); await S.play('T: Excuse me. Are you the lamplighter?\nG(sad): …You’ll be wanting somebody else, miss.\nT: There isn’t anybody else.\nG: No. That’s what I’m finding.\n~.6\nG(wow): Forgive me. You can *see* me?\nT: You’re wearing a top hat in the rain. You’re hard to miss.\nG(sad): You’d think so. Wouldn’t you.'); } else await S.play(S.is('corin') ? 'G(glad): Miss Marrack! I was just being seen by a gentleman with a dog.' : 'G: Oh. You came back. People don’t, as a rule.');
  const grow = async f => { S.set(f); const u = t.mat.userData.u.uFade, a = u.value; S.A.play('light'); await S.tween(1.4, k => { u.value = S.lerp(a, S.is('g_tea') && S.is('g_song') && S.is('g_hat') ? .9 : fade(), k); }); if (S.is('g_tea') && S.is('g_song') && S.is('g_hat')) { await named(c); return 'end'; } };
  await S.topics([
    { id: 'g1', q: 'Why are the lamps out?', when: () => !S.is('corin'), run: 'G: I light them. I *do* light them. I touch the taper to the wick, and it takes, and I turn round, and it’s dark again. As if nobody had been.' },
    { id: 'g2', q: 'How long have you been sitting here?', when: () => !S.is('corin'), run: 'G: Since Tuesday, I think. A man came up out of the water and asked me the time. Very civil. Then there was a sort of a *snip*.\nG: Nothing hurt. But nobody’s said good evening to me since.' },
    { id: 'g3', q: 'What’s your name?', when: () => !S.is('corin'), run: 'G: Teague. Mr Teague.\nG(worry): There was another one, in front of it. My mother used it. I had it on Tuesday.' },
    { id: 'g4', q: 'What’s that white ring on the lamp?', when: () => !S.is('corin'), run: 'G: Salt. It came up the moment he’d gone. It’s not like sea salt, miss. It’s what’s left when something’s been cut that ought not to be.\nG: There’s a bit on my boots as well.' },
    { id: 'g5', q: 'You take two sugars and a slice of lemon.', when: () => S.is('f_tea') && !S.is('g_tea'), run: async () => { await S.play('T: Dilly still pours it. Every night.\nG(wow): Does she? …Does she *really*?\nG(glad): I always told her the lemon was for scurvy. It wasn’t. I just like to be asked.'); return grow('g_tea'); } },
    { id: 'g6', q: 'You sing “The Herring Queen”. Flat.', when: () => S.is('f_song') && !S.is('g_song'), run: async () => { await S.play('G(angry): I do *not* sing flat.\nT: The captain says like a plate.\nG: That woman has shouted at me every evening for nineteen years.\n~.8\nG(glad): Every evening. Fancy that. She was *listening*.'); return grow('g_song'); } },
    { id: 'g7', q: 'You took your hat off to a window.', when: () => S.is('f_hat') && !S.is('g_hat'), run: async () => { await S.play('T: Every night, one whole winter. For Agnes Lund.\nG(sad): The glassmaker’s wife. She was frightened of the dark. So I used to light hers first, you see. So it would be the longest.\nG: I never knew if she saw.\nT: She saw.'); return grow('g_hat'); } },
    { id: 'g8', q: 'Tell me about the man with the shears.', when: () => S.is('corin'), run: 'G: Brass helmet. Lovely manners. He took my punt out afterwards, bold as you like, and brought it back an hour later. That was the *Exchange* he went to.\nG(worry): I think he’s cutting the clock, miss. And if nobody minds the time…' }
  ], 'I’ll be back.');
}
async function named(c) {
  const t = c.ppl.teague; await S.play('G(wow): Corin.\nG: It’s *Corin*. Corin Teague! Forty-one lamps, the Steps to the Exchange, and home by the baker’s!'); S.set('corin'); t.mood = 'calm'; S.A.play('solve'); await S.tween(1.2, k => { t.mat.userData.u.uFade.value = S.lerp(.9, 1.01, k); });
  c.conv = null; c.camLock = true; S.shot(S.two(c.ppl.dilly, c.ppl.dilly, { f: 30 })); c.moved = true; await S.play('D(glad): Oh! Good evening, Mr Teague! Wherever have *you* been?'); c.camLock = false; S.meet('teague');
  await S.play('G(glad): …Good evening, Miss Prue.\n~.8\nT: You’re still cut. I can see the end of it. I need to find the other one.\nG: He went to the Exchange, miss. The man with the shears. He took my punt there, and brought it back dripping.\nG: Take her. Here’s the key. Mind the left side, she leaks.\nT(glad): I can fix that.\nG(glad): I expect you can.'); S.give('key'); await S.wait(.4);
}
}
