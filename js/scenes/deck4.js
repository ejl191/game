'use strict';
/* Chapter four, scene one: the Patient Margaret above, at eleven minutes past four, with the other Tove aboard. */
{
const S = window.SG, L = S.looks, PI = Math.PI;
const running = c => { c.H.smoke.visible = true; S.A.ambience({ water: 1, engine: .8 }); };
const setup = c => {
  const H = c.H, w = c.w, wu = w.water.userData.water; wu.uAmp.value = .3; wu.uSoft.value = .2; w.lamp(2.2, 2.6, 3.4, '#ffc890', 8, 0, 8); w.lamp(-3.2, 3.0, 2.8, '#ffc890', 7, 0, 7);
  const k = c.add('capA', 'captain', { x: -2.75, z: .72, ry: .35, pose: 'pipe', layer: 1 }); k.rest = 'pipe'; k.mood = k.face = 'calm';
  H.smoke.visible = S.is('run4'); w.tick(dt => { if (S.is('run4')) H.fly.rotation.z -= dt * 7; });
  let sw = 0; c.ring = () => { sw = 1; }; w.tick((dt, t) => { sw = S.damp(sw, 0, .9, dt); H.bell.rotation.z = Math.sin(t * 7) * sw * .55; });
  /* the mooring rope, going straight down */
  const r = (pts, rad) => { const q = new S.Kit(4); q.tube(pts, rad, '#b89a68'); return w.add(q.mesh()); }; c.tight = r([[6.05, 1.2, 1.35], [6.35, 1.18, 1.5], [6.75, .5, 1.62], [7.2, -.4, 1.7]], .035); c.loose = r([[6.05, 1.2, 1.35], [6.6, 1.05, 1.6], [7.2, .28, 1.9], [7.9, .05, 2.0], [8.6, -.25, 1.8]], .032); c.loose.visible = S.is('slack4'); c.tight.visible = !S.is('slack4');
  if (S.is('open4') && !S.is('slack4')) S.cam.roll = -.05;
};
S.scene('deck4', {
  hero: 'other', alone: true, world: () => ({ lookA: 1, lookB: 1 }), lookA: () => L.night(), lookB: () => L.nightB(), build: w => S.sets.ferry(w, { noTower: true, solo: true, flood: .9, lit: 1 }), rain: 0, music: 'still', amb: () => ({ water: 1, engine: S.is('run4') ? .8 : 0 }), vig: .55,
  walk: [[-5.2, .5, 5.5, 1.35]], block: [[-2.75, .72, .38]], spots: { start: [.6, 1.0, .3], resume: [.6, 1.0, .2], quay: [5.2, 1.0, -1.4] },
  shots: { main: { p: [.35, 2.7, 9.6], t: [.35, 1.6, 0], f: 37, track: [-1.7, 2.6, .5] }, wide: { p: [1.5, 3.0, 14], t: [1.2, 2.7, 0], f: 42 }, bell: { p: [-.5, 2.5, 3.4], t: [-.5, 2.3, 0], f: 30 }, face: { p: [1.4, 2.6, 4.2], t: [.9, 2.15, .8], f: 34 }, engine: { p: [2.5, 2.3, 4.2], t: [2.35, 1.6, -.4], f: 38 }, rope: { p: [4.4, 2.5, 5.0], t: [5.7, 1.05, 1.2], f: 38 }, rail: { p: [.6, 2.0, 7.4], t: [.6, .1, 1.5], f: 49 }, tower: { p: [-1.0, 2.4, 9], t: [-4.4, 4.6, -20], f: 34 } },
  setup,
  async enter(c, o) {
    if (S.is('open4')) return; const h = c.hero, k = c.ppl.capA; c.camLock = c.moved = true; h.pose = 'think'; k.g.visible = false; S.shot('wide'); S.shot('main', .3); await S.wait(1.0);
    await S.play('> Ask anyone in Low Carrow who keeps the boats going, and they’ll tell you it’s Tove Marrack.\n> That was me. It had been me since supper.\n~.5'); S.shot('face', 1); h.look = [-.63, 2.3, .1]; await S.play('O(worry): Three coughs and a silence.\n~.7\nO(sad): I know who *that* is.'); h.look = null;
    S.A.play('groan'); S.shot('main'); S.tween(1.6, q => { if (S.cur === c) S.cam.roll = -.05 * q; }); h.pose = 'lift'; h.face = 'wow'; await S.wait(1.6); h.pose = 'idle'; S.A.play('creak'); k.g.visible = true; k.free = true; k.place(-5.0, .8, 1.3); k.pose = 'idle'; await S.walk('capA', -2.75, .72); k.free = false; S.set('open4'); c.camLock = false; h.faceTo(-2.75, .72, .3); S.meet('capA', { still: true }); k.faceTo(h.pos.x, h.pos.z, .3);
    await S.play('M(angry): Marrack! Why is my boat *leaning?*\nO: I’ll look, Captain.\n~1.6\nM(worry): …You’re meant to say something, there.\nO(worry): Am I?\nM: I left you a gap for it.\n~.6\nM(sad): It’s gone right past.');
  },
  hotspots: [
    { id: 'captain', name: 'Captain Dunnock', who: 'capA', r: .62, stand: [-1.7, .95], look: ['She’s looking at the wheel, and the pipe, and the lamp. She’s looking at everything that isn’t wet.', 'She gave me the big bowl, at supper. I haven’t told her why I cried.'], talk: captain, items: { any: 'She’d only ask where I got it.' } },
    { id: 'engine', name: 'Engine', at: [1.9, 1.85, -.2], r: .6, wide: 1.7, stand: [1.75, .62, PI], look: () => S.is('run4') ? 'Purring. I did that. Me, and nobody else’s arm.' : 'The Thackeray. I’ve mended her every day for two years. I did it upside down, and a bit behind, but I *did* it.', use: engine },
    { id: 'rope', name: 'Mooring rope', at: () => [6.0, S.is('slack4') ? 1.15 : 1.1, 1.4], r: .42, stand: [5.3, 1.1, 1.0], look: async c => { S.shot('rope', 1.6); c.moved = true; await S.wait(.7); return S.is('slack4') ? 'That’s better. There’s a bit of give in it now.' : 'It’s as tight as a fiddle string, and it’s going straight *down*. The quay’s under there. The whole boat’s hanging by her nose.'; }, use: rope },
    { id: 'bell', name: 'Ship’s bell', at: [-.63, 2.35, .1], r: .42, stand: [-.55, .62, PI], look: 'I’ve hung it back up. She took the bolt out for the engine, so I cut the engine a new one.\nI’d have done the same. I’d have said *please*.'.split('\n'), use: 'Not yet. If I ring it, it’s an answer. I don’t know what I’m answering.' },
    { id: 'water', name: 'The water', at: [.5, .02, 2.75], r: .34, wide: 4, stand: [.6, 1.3, 0], look: async c => { S.shot('rail', 1.8); c.moved = true; await S.wait(1.4); return S.cyc('wat4', ['There’s the houses, and the lamp, and the end of the quay. And there’s no *boat*. We’re floating on a gap.', 'She’s taken it out. All of them, by themselves, and nobody *told* them to. I didn’t know you could.', 'I scratched my nose at it. Nothing scratched back.', 'I used to know exactly where to stand. It was wherever *she* was.']); } },
    { id: 'tower', name: 'Where the Exchange was', at: [-7.4, 6.4, -26], r: 1.5, stand: [-1.4, 1.2, PI], look: async c => { S.shot('tower', 1.4); c.moved = true; await S.wait(1.1); return S.cyc('tow4', ['There’s a hole in the sky where the Exchange was. Nobody’s said a word about it. They just look up, and then look puzzled, and then wind their watches.', 'I miss the clock. It was always wrong, but you knew where you were with it.']); } },
    { id: 'steps', name: 'Tallow Steps', at: [8.25, 1.35, .3], r: .42, wide: 1.2, stand: [5.3, 1.0, 1.3], look: () => 'The Steps have gone under. The lamps are standing up out of it, like people paddling.' },
    { id: 'belt', name: 'Lifebelt', at: [-4.1, 1.5, .4], r: .34, stand: [-4.0, .8, PI], look: '“Patient Margaret.” I’d only ever seen it backwards.' },
    { id: 'tools', name: 'Toolbox', at: [3.55, 1.3, .2], r: .36, wide: 1.4, stand: [3.4, .75, PI], look: 'Her toolbox. I tidied it. I thought that would be nice for somebody. It turns out it was *hers*, and now nobody can find anything.', use: 'I know where everything is. That’s what’s wrong with it.' },
    { id: 'off', name: 'Gangplank to Tallow Steps', at: [7.1, 1.05, .3], r: .55, stand: [5.4, .8, 1.6], exit: off }
  ]
});
async function captain(c) {
  S.meet('capA'); await S.play(S.is('show') ? S.cyc('cap4c', ['M: You’re still here.\n~.9\nM: That was another one.', 'M: I’m not looking at any water before breakfast.']) : S.is('slack4') ? 'M: She’s up straight, at least.' : S.cyc('cap4', ['M: Well? She’s still leaning.', 'M: I’ve got tea sliding off things, Marrack.\n~.9\nM(sad): …No? Nothing?']));
  await S.topics([
    { id: 'e1', q: 'What goes in the gap?', run: 'M: I don’t *know*. I say something, and then I wait. And I’m all ready to be annoyed.\nM: And you say, “Yes, Captain.”\nO: Isn’t that good?\nM: It’s very restful.\n~.7\nM(sad): I can’t stand it.' },
    { id: 'e2', q: 'Did you hear a bell?', run: 'M: Three, and then nothing. I thought, that’s my engine coughing. But you’d got her shut down.\nO: It wasn’t the engine. It was somebody asking.\nM: Asking what?\n~.7\nO(sad): If I’d come.' },
    { id: 'e3', q: 'Is there a gate, out in the sea wall?', run: gate },
    { id: 'e4', q: 'Do you sleep at all?', run: 'M: Not since supper. I keep thinking I’ve left something on.\nO: What?\nM: I’ve been round twice. It’s all *off*.\n~.5\nM(worry): It’s like a tooth. You only know it’s gone because of your tongue.' },
    { id: 'e5', q: 'I need to take the boat out.', when: () => S.is('slack4') && !S.is('show'), run: ask }
  ], 'Yes, Captain.');
}
async function gate(c) {
  await S.play('M(angry): Who’s been talking to you about *gates?*\nO: Nobody.\nM: My mother went to shut one. She said an hour. I was seven.\n~.7\nM: I went and looked, after. I walked the whole of that wall, end to end. There was *wall*.\nM(sad): So there isn’t a gate. And I’ll thank you not to bring it up before breakfast.');
}
async function ask(c) {
  if (!S.state.asked.e3) { S.state.asked.e3 = 1; await S.play('O: There’s a gate, out in the sea wall. I’ve got to get to it by six.'); await gate(c); await S.play('~.6'); } else await S.play('M: Out where?\nO: To the gate. I’ve got to be there by six.\nM(angry): There *isn’t* a—\nO: I know. You looked.\n~.7');
  await S.play('O: Would you know it, if you saw it?\nM: I’d believe it if I *saw* it. I’m not taking this boat to sea because somebody rang a bell.\n~.5\nO: Then I’ll have to show you.\nM: You’ll have a job, girl. I don’t look at water.'); S.set('show'); c.conv = null; S.shot('face', 1.2); c.moved = true; c.hero.look = null; c.hero.faceTo(5, 3, .3); await S.play('O: There’s a sort of glass that shows you what’s really there. I’ve looked through one. From the wrong end.\nO: Perpetua Lund pours them.'); return 'end';
}
/* she knows this engine better than anybody. She knows it back to front */
async function engine(c) {
  if (S.is('run4')) return 'First rule. Leave a running engine alone.'; const h = c.hero, H = c.H; c.camLock = c.moved = true; S.shot('engine', 1.6); await S.wait(.5); let air = false;
  if (!S.is('tried4')) { S.set('tried4'); await S.play('O: Valve opens to the right. Then you swing her. I’ve done this four thousand times.'); }
  const ok = await S.puzzle([
    { q: 'Turn the valve left', go: async () => { h.pose = 'reach'; S.A.play('turn'); await S.wait(.6); h.pose = 'idle'; if (air) { await S.play('O: It’s as open as it goes.'); return; } air = true; S.A.play('prime'); await S.wait(.4); await S.play(S.is('wrongway') ? 'O(wow): It’s *left*. Up here, it’s *left*.' : 'O(wow): …It opens to the *left?*\nO: Of course it does. I’ve only ever done it from the other side.'); S.set('wrongway'); } },
    { q: 'Turn the valve right', go: async () => { h.pose = 'work'; S.A.play('creak'); await S.wait(.7); h.pose = 'idle'; if (air) { air = false; S.A.play('turn'); await S.play('O(worry): That’s shut it again.'); return; } S.set('wrongway'); await S.play(S.cyc('right4', ['O(worry): It’s gone *tighter*.\nO: It’s always been to the right. That’s the first thing my hand ever learnt.', 'O: Right’s wrong. Then what’s left?\n~.6\nO: …Oh.'])); } },
    { q: 'Swing the flywheel', go: async () => { h.pose = 'holdBoth'; S.A.play('creak'); S.tween(.8, () => { H.fly.rotation.z -= .12; }); await S.wait(.8); h.pose = 'idle'; if (!air) { await S.play('O: Not a breath in her. That valve’s still shut.'); return; } for (let i = 0; i < 3; i++) { S.A.play('clunk'); H.smoke.visible = true; S.tween(.3, () => { H.fly.rotation.z -= .15; }); await S.wait(.55); H.smoke.visible = false; } return true; } },
    { q: 'Leave it', bye: true }]);
  if (!ok) { c.camLock = false; return; } await S.wait(.6); c.camLock = false; S.meet('capA', { still: true }); await S.play('M: That’s three coughs and a silence, Marrack.\n~1.4');
  const i = await S.choose([{ q: 'Yes, Captain.' }, { q: 'She’s only clearing her throat.' }, { q: 'So would you, at four in the morning.' }]);
  await S.play(['O: Yes, Captain.\n~.7\nM(sad): …Yes. I suppose it is.', 'O: She’s only clearing her throat.\n~.7\nM: Hm.\nM(sad): That was very nearly it.', 'O: So would you, at four in the morning.\nM(glad): Ha!\n~.8\nM(worry): …Now, why did that make me want to look behind me?'][i]); c.conv = null; S.shot('engine', 1.2); S.A.play('start'); S.set('run4'); running(c); await S.wait(1.8); await S.play('O(glad): She waits, and *then* she goes. You just have to not be frightened of the quiet bit.');
}
async function rope(c) {
  if (S.is('slack4')) return 'It’s got all the rope it needs.'; const h = c.hero; S.shot('rope', 1.6); c.camLock = c.moved = true; h.pose = 'holdBoth'; await S.wait(.8);
  if (!S.is('run4')) { S.A.play('creak'); await S.wait(.5); h.pose = 'idle'; await S.play(S.is('triedrope') ? 'O: It won’t come. Not with the whole boat hanging on it.' : 'O(worry): It won’t budge. The knot’s fine. It’s just got a ferry on it.\nO: If the engine was running, we could go astern a bit, and take the weight off.'); S.set('triedrope'); return; }
  await S.play('O: Captain! Easy astern!\nM: Easy astern!'); S.A.play('creak'); await S.wait(1.1); h.pose = 'work'; S.A.play('scrape'); await S.wait(.8); await S.play('O: *There*. Right, back under. Left, back over. And let her go.'); S.set('slack4'); c.tight.visible = false; c.loose.visible = true; S.A.play('splash'); S.shot('main', 1); S.A.play('groan'); await S.tween(2.2, q => { S.cam.roll = -.05 * (1 - q) + Math.sin(q * 9) * .012 * (1 - q); }); S.cam.roll = 0; h.pose = 'idle'; await S.wait(.5);
  c.camLock = false; h.faceTo(-2.75, .72, .3); S.meet('capA', { still: true }); await S.play('M(glad): *There* she goes.\nM: What was the matter with her?\nO: Nothing. It’s the quay. It’s gone under.\nM: Under *what?*\n~.8\nO: You could look.\nM: I could.\n~.9\nM(worry): Is it bad?\nO: It’s over the Steps. And it’s still coming *up*.');
}
async function off(c) {
  if (!S.is('slack4')) return 'The plank’s sticking up like a tongue. Nobody’s going anywhere till she’s straight.'; if (!S.is('show')) { S.meet('capA'); await S.play('M: And where are you off to?'); await ask(c); return; } S.A.play('splash'); await S.goto('quay4', { spot: 'ferry' });
}
}
