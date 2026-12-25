'use strict';
/* Start-up, the title, fitting the screen, the main loop, and what to do next. */
{
const S = window.SG, R = S.R, $ = id => document.getElementById(id);

/* ---------- goals, and Bilge's hints ---------- */
const goal1 = () => {
  const f = S.is, G = (id, text, ...hints) => ({ id, text, hints });
  if (!f('pin')) return G('eng', 'Find out what’s wrong with the ferry’s engine.', 'It’s an engine. You’re an engineer. One of you should make the first move.', 'Tap the engine and put your hand in it. She doesn’t bite. Much.');
  if (!f('gotbolt')) return G('bolt', 'Find something to replace the coupling pin.', 'Half-inch brass, long as a finger. Something on that deck is hanging from one.', 'The bell. But the captain wants asking first, and bolts want a spanner. There’s one in the toolbox.');
  if (!f('engine')) return G('fit', 'Fit the brass bolt to the engine.', 'You have a bolt. The engine has a hole. I’ll let you think.', 'Open the satchel, tap the bolt, then tap the engine.');
  if (!f('bilge')) return G('lamps', 'Find out why the lamps are out on Tallow Steps.', 'There’s somebody sitting right beside a dead lamp. Have a word.', 'Then have a look at the *water* in front of that lamp. A proper look.');
  if (!f('recipe')) return G('ask', 'Ask Perpetua Lund for a saltglass.', 'The glassworks is the big pointed building with the round window. The door is under the window. It’s a door.');
  if (!f('lens')) {
    if (!f('gotsalt')) return G('salt', 'Perpetua needs salt from a cut, a flame from under the water, and a furnace that draws.', 'Salt comes up in a white ring where something’s been cut. You’ve walked past one.', 'It’s round the foot of the lamp by Mr Teague. It’s too hard for fingers. It wants a clean, sharp edge.', 'The cut pin from the engine. Scrape the ring with that.');
    if (!f('draw')) return G('draw', 'Perpetua needs a flame from under the water, and a furnace that draws.', 'The furnace in the pool is burning perfectly well. What’s it got that yours hasn’t?', 'Look at the three pointers on the flue, then at the three in the pool. Make yours match.', 'Left one points right. Middle one points left. Last one straight up.');
    if (!f('flame') && !S.has('bucketlit')) return f('gotbucket') ? G('scoop', 'Fetch a flame that has never been above the water.', 'The lamp’s out. The lamp in the *water* isn’t. And you’re holding a bucket.', 'Stand on Tallow Steps and use the bucket on the lamplight in the water.') : G('bucket', 'Fetch a flame that has never been above the water.', 'My lamps are still burning, down here. You’d want something to carry water in.', 'Dilly has a bucket. Dilly also has a broken urn. You have a spanner. It’s practically a song.', 'Mend the urn with the spanner, then ask her for the bucket.');
    if (!f('flame')) return G('pour', 'Get the lamplight into Perpetua’s furnace.', 'Pour it in. Yes, water, into a furnace. Trust the cat.'); return G('give', 'Give Perpetua the cut salt.', 'It’s in your satchel. She’s right there.');
  }
  if (!f('seen')) return G('see', 'Look at Tallow Steps through the saltglass.', 'Go outside and tap the glass. It’s the round button, on the left.');
  if (!f('corin')) { const c = !f('f_tea') ? 'Ask Dilly about the mug on the end of the row.' : !f('f_song') ? 'Go back to the ferry, and ask the captain what lamp time is like.' : !f('f_hat') ? 'Perpetua’s window looks out on his lamp. Ask her who was afraid of the dark.' : 'You’ve got all three. Go and tell him about himself.'; return G('who' + ['f_tea', 'f_song', 'f_hat'].filter(f).length + (f('f_tea') ? 't' : '') + (f('f_song') ? 's' : ''), 'Help the lamplighter remember who he was.', 'Three people saw him every single night. Tea, temper and glass. Talk to them, then tell *him*.', c); }
  if (!f('exch')) return G('go', 'Take the punt to the Exchange.', 'He gave you a key. There’s a chain on the punt. Draw your own conclusions.');
  if (!f('instill')) { if (!f('jam')) return G('jam', 'Make the water flat, and make the clocks agree.', 'What’s pushing the water about? That great brass thing on the left. And what’s pushing *it*?', 'Jam something hard into the gears. You won’t get it back. I’m sorry. I know you were close.', 'The spanner. In the going train, on the right.'); if (!f('hung')) return f('gotbucket') ? G('drip', 'Make the water flat, and make the clocks agree.', 'Something’s dripping. Catch it before it lands.', 'There’s a hook right under the leak, and you have a bucket.') : G('dripb', 'Make the water flat, and make the clocks agree.', 'Something’s dripping. You’d want a bucket.'); const t = S.val('hands') || []; if (!(t[0] === 2 && t[1] === 45)) return G('clock', 'Make the clocks agree.', 'Read the clock in the water. It’s upside down, not wrong. Then set yours to match, with the crank.', 'Short hand nearly at three, long hand on the nine. Quarter to three.'); return G('cross', 'Go through.', 'Kneel at the end of the jetty and put your hand on the water. I’ll be on the other side.'); }
  if (!f('spliced')) { if (!S.has('thread')) return G('reel', 'Find Mr Teague’s other half, and the end of his thread.', 'He’s by the lamp. He’s gone rather stiff. The end of him’s been wound onto a reel.', 'Look on that rack. The tags say what a person’s made of. What’s he made of?', 'Two sugars. A window. One song, flat.'); return G('knot', 'Splice Mr Teague back together.', 'Use the thread on him. Your other half will hold the far end. How did the captain say it went?', 'Left, right, left. But she’s your *reflection*, you know. Tell her left and she’ll go right.', 'So tell her right, left, right.'); }
  return G('home', 'Go home.', 'Quickly.');
};

S.goal = () => (S['goal' + S.state.ch] || goal1)();

/* ---------- fitting the screen: held upright, the whole game is turned on its side ---------- */
S.fit = force => {
  const W = innerWidth, H = innerHeight, coarse = matchMedia('(pointer: coarse)').matches, turned = coarse && H > W * 1.05, g = $('game'), v = S.view; let w = turned ? H : W, h = turned ? W : H; g.classList.toggle('turned', turned);
  if (!turned && w / h < 1.25) { const nh = Math.round(w / 1.6); g.style.transform = `translateY(${Math.round((h - nh) / 2)}px)`; h = nh; } else g.style.transform = turned ? `translateX(${W}px) rotate(90deg)` : ''; g.style.width = w + 'px'; g.style.height = h + 'px'; Object.assign(v, { w, h, vw: W, turned });
  if (S.settings.quality !== 'auto') R.q = +S.settings.quality; else if (force) R.q = 2; if (S.lowres !== undefined) R.q = S.lowres; R.resize(w, h);
};

/* ---------- title ---------- */
const LAST = 4, NUM = ['', 'one', 'two', 'three', 'four'];
/* the card at the end of a chapter; waits until the player goes on */
S.theEnd = async () => { S.save(); const ch = S.state.ch || 1; $('esub').textContent = ch < LAST ? 'End of chapter ' + NUM[ch] : 'The end'; $('eNext').hidden = ch >= LAST; if (ch < LAST) $('eNext').textContent = 'On to chapter ' + NUM[ch + 1]; $('endcard').hidden = false; S.ended = true; await S.until(() => !S.ended); };
S.toTitle = async () => { S.inTitle = true; S.ui.hud(false); $('endcard').hidden = true; await S.goto('title'); $('title').hidden = false; ask = 0; list = false; buttons(); };
/* a save that somebody is part of the way through */
const opened = s => s.flags[s.ch === 1 ? 'intro' : 'open' + s.ch];
const part = ch => { const s = S.readSave(ch); return s && !s.flags.done && opened(s) ? s : null; };
const half = () => { const s = part(); return s || [1, 2, 3, 4].map(part).reduce((a, b) => (b && (!a || b.stamp > a.stamp) ? b : a), null); };
let ask = 0, list = false; const buttons = () => {
  const old = half(), last = S.readSave(), next = old ? 0 : last && last.flags.done && last.ch < LAST ? last.ch + 1 : 1, main = !ask && !list, B = (id, on, text) => { const e = $(id); e.hidden = !on; if (text) e.textContent = text; };
  $('tload').hidden = true; $('tbtns').classList.toggle('list', list && !ask); $('tsub').textContent = ask ? S.CHAPTERS[ask] : list ? 'Which chapter?' : S.CHAPTERS[old ? old.ch : next];
  /* choosing a chapter that is half played asks first, so that nobody loses their place */
  B('tGo', main || ask, ask || old ? 'Continue' : 'Chapter ' + NUM[next]); B('tNew', ask); B('tList', main); for (let i = 1; i <= LAST; i++) B('tCh' + i, list && !ask, i + '. ' + S.CHAPTERS[i].split(': ')[1]); B('tBack', !main);
};
S.onCloud = () => { if (S.inTitle && S.ready) buttons(); };
const begin = async state => { S.A.start(); S.A.play('open'); $('title').hidden = $('endcard').hidden = true; ask = 0; list = false; S.state = state; S.inTitle = false; S.ended = false; S.ui.held = null; S.ui.drawBag(); if (state.ch > 1 && !opened(state)) { S.busy++; await S.fade(1, .6); await S.card(...S.CHAPTERS[state.ch].split(': ')); S.busy--; } await S.goto(state.scene, { resume: state.flags.intro }); };
const pick = ch => { if (part(ch)) { ask = ch; buttons(); } else begin(S.fresh(ch)); };
$('tGo').onclick = () => { const old = ask ? part(ask) : half(); if (old) return begin(old); const s = S.readSave(); begin(S.fresh(ask || (s && s.flags.done && s.ch < LAST ? s.ch + 1 : 1))); }; $('tNew').onclick = () => begin(S.fresh(ask)); $('tList').onclick = () => { S.A.play('tap'); list = true; buttons(); }; for (let i = 1; i <= LAST; i++) $('tCh' + i).onclick = () => pick(i); $('tBack').onclick = () => { if (ask) ask = 0; else list = false; buttons(); };
$('eNext').onclick = () => { const n = Math.min(LAST, (S.state.ch || 1) + 1); begin(part(n) || S.fresh(n)); }; $('eBack').onclick = () => { S.ended = false; S.toTitle(); };

/* ---------- loop, with quality that adapts to the phone ---------- */
let last = 0, acc = 0, n = 0, slow = 0; const loop = now => {
  requestAnimationFrame(loop); let dt = (now - last) / 1000; const raw = dt; last = now; if (dt > .5) dt = .05; if (S.paused || document.hidden) return;
  if (S.settings.quality === 'auto' && S.lowres === undefined && S.ready && raw > 0 && raw < 1.5) { acc += raw; if (++n >= 60 || (acc > 2.5 && n > 3)) { slow = acc / n > .036 ? slow + 1 : 0; acc = n = 0; if (slow > 1 && R.q > 0) { R.q--; slow = 0; S.fit(); } } }
  let t = Math.min(dt, .066) * S.speed; while (t > 1e-5) { const s = Math.min(t, .05); S.tick(s); t -= s; } if (!S.noDraw) S.frame();
};
(async () => {
  try { R.init($('view')); } catch (e) { $('tload').textContent = 'This game needs 3D graphics (WebGL 2), and this browser won’t start them.'; $('tload').id = 'tfail'; return; }
  S.inTitle = true; S.ui.init(); S.fit(true); addEventListener('resize', () => S.fit()); if (window.visualViewport) visualViewport.addEventListener('resize', () => S.fit()); $('view').addEventListener('webglcontextlost', e => { e.preventDefault(); S.save(); }); $('view').addEventListener('webglcontextrestored', () => location.reload());
  await Promise.race([Promise.all(['600 40px "Grenze Gotisch"', '500 18px "Alegreya Sans"', 'italic 500 18px "Alegreya"'].map(f => document.fonts.load(f))).catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
  requestAnimationFrame(t => { last = t; loop(t); }); S.makeIcons(); await S.goto('title'); S.ready = true; buttons();
  /* when a new version of the page replaces this one mid-game, carry straight on */
  const hot = window.claude && window.claude.hot; if (hot) try { const carry = d => { if (d && d.state && d.state.v === 1 && S.inTitle) begin(d.state); }; hot.snapshot(() => ({ state: S.inTitle ? null : S.readSave() })); if (hot.ready) hot.ready(carry); else carry(hot.data); } catch (e) { /* the title is fine */ }
})();
}
