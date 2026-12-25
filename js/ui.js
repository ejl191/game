'use strict';
/* Everything drawn over the picture: words, choices, the satchel, the verb ring and the menu. */
{
const S = window.SG, $ = id => document.getElementById(id);
const UI = S.ui = { held: null, bagOpen: false };
const I = { eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/></svg>', hand: '<svg viewBox="0 0 24 24"><path d="M7 12V5.5a1.5 1.5 0 0 1 3 0V11 4a1.5 1.5 0 0 1 3 0v7-5.5a1.5 1.5 0 0 1 3 0V12 8a1.5 1.5 0 0 1 3 0v6c0 4-2.5 7-6.5 7-3 0-4.500-1.500-6-4l-2.700-4.500c-.8-1.500 1-2.600 2.100-1.300L7 13"/></svg>', talk: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11h-8l-5 4v-4H4z"/><path d="M8 9.200h8M8 12.300h5"/></svg>', bag: '<svg viewBox="0 0 24 24"><path d="M5 9h14l1 10.500a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19.500z"/><path d="M8.500 9V7a3.500 3.500 0 0 1 7 0v2M4.700 13h14.600"/></svg>', menu: '<svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h14"/></svg>', lamp: '<svg viewBox="0 0 24 24"><path d="M12 3v2.500M4.500 6.500l1.800 1.800M19.500 6.500l-1.800 1.800M3 14h2.500M18.500 14H21"/><circle cx="12" cy="14" r="3.600"/><path d="M8 20.500h8"/></svg>', lens: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.500"/><path d="M8 9.500a3.500 3.500 0 0 1 3-2M15.800 15.800 21 21"/></svg>' };
S.NAMES = { tove: ['Tove', '#f0b04a'], other: ['Tove', '#f3dd9a'], captain: ['Captain Dunnock', '#9db8e6'], dilly: ['Dilly Prue', '#f0927a'], teague: ['Mr Teague', '#c3b8dc'], lund: ['Perpetua Lund', '#e89a6a'], bilge: ['Bilge', '#d8d05a'], shear: ['The Shearwater', '#8fd0c4'], agnes: ['Agnes Lund', '#b8d47a'], wren: ['Wren Hobday', '#f2a36a'], hobday: ['Mrs Hobday', '#c8a8e0'], penny: ['Mr Penny', '#a8d8cc'], capA: ['Captain Dunnock', '#9db8e6'], margaret: ['Margaret Dunnock', '#f0c878'], small: ['Nell', '#f3d27a'], crake: ['Miss Crake', '#f09a7a'], crakeA: ['Miss Crake', '#e8c0a0'], none: ['', '#fff'] };
S.cssPt = (cx, cy) => { const g = S.view; return g.turned ? [cy, g.vw - cx] : [cx, cy]; };

/* a promise that a tap resolves */
let tapWait = null; S.tapped = () => { if (!tapWait || performance.now() < tapWait.t) return !!tapWait; const w = tapWait; tapWait = null; w.r(); return true; };
const untilTap = (min, extra) => new Promise(r => { if (S.auto) { S.wait(S.auto).then(r); return; } const w = tapWait = { r, t: performance.now() + min }; if (extra) extra(() => { if (tapWait === w) { tapWait = null; r(); } }); });

/* *this* is leant on */
const lean = (e, text) => { e.textContent = ''; text.split('*').forEach((s, i) => { if (i % 2) { const q = document.createElement('em'); q.textContent = s; e.append(q); } else e.append(s); }); };
S.say = async (who, text, face) => {
  const c = S.cur, p = c && c.ppl[who], n = who === 'other' && S.is('ebba') ? ['Ebba', S.NAMES.other[1]] : who === 'captain' && S.state.ch === 4 ? ['Captain Nell', S.NAMES.captain[1]] : S.NAMES[who]; if (p && face) p.face = face; if (c && c.cross && p) S.overWater(p); else if (c && c.conv && !c.camLock) S.convCam(who);
  $('who').textContent = who === 'teague' && S.is('corin') ? 'Corin Teague' : n[0]; $('who').style.color = n[1]; lean($('line'), text);
  $('talk').hidden = false; $('caption').classList.remove('on'); S.A.speak(who, text); if (S.log) S.log.push(n[0] + ': ' + text);
  let open = true; if (p) { p.talking = true; S.wait(Math.max(.9, text.length * .048)).then(() => { if (open) p.talking = false; }); }
  await untilTap(220, S.settings.voices && S.A.hasVoice ? done => S.until(() => !S.A.speaking).then(() => S.wait(.35)).then(done) : null);
  open = false; if (p) p.talking = false; S.A.hush(); $('talk').hidden = true;
};
S.caption = async (text, hold) => { const e = $('caption'); lean(e, text); e.classList.add('on'); if (S.log) S.log.push('> ' + text); if (hold) await S.wait(hold); else await untilTap(700); e.classList.remove('on'); await S.wait(.25); };
S.choose = opts => new Promise(r => {
  const b = $('choices'); b.replaceChildren(); b.classList.toggle('two', opts.length > 4);
  opts.forEach((o, i) => { const e = document.createElement('button'); e.type = 'button'; lean(e, o.q); if (o.old) e.className = 'old'; if (o.bye) e.className = 'bye'; e.onclick = () => { S.A.play('tap'); b.hidden = true; r(i); }; b.append(e); }); b.hidden = false;
  if (S.autoPick) S.wait(.05).then(() => { const i = S.autoPick(opts); if (i !== undefined && !b.hidden) { b.hidden = true; r(i); } });
});
/* a card between chapters, on black */
S.card = async (a, b, sec = 3.4) => { const e = $('card'); $('ca').textContent = a; $('cb').textContent = b; e.hidden = false; await S.wait(.1); e.classList.add('on'); await Promise.race([S.wait(sec), untilTap(900)]); e.classList.remove('on'); await S.wait(.7); e.hidden = true; };
let toastN = 0; S.toast = (t, icon, sec = 2.2) => { const e = $('toast'), n = ++toastN; e.replaceChildren(); if (icon && S.icons[icon]) { const i = new Image(); i.src = S.icons[icon]; i.alt = ''; e.append(i); } e.append(t); e.classList.add('on'); S.wait(sec).then(() => { if (n === toastN) e.classList.remove('on'); }); };

/* ---------- satchel ---------- */
const word = v => (typeof v === 'function' ? v() : v), low = t => (/^Margaret/.test(t) ? t : t[0].toLowerCase() + t.slice(1));
S.itemName = i => word(S.items[i].name); S.itemDesc = i => word(S.items[i].desc);
/* two things from the satchel that go together: S.mix['a+b'] = script or function */
S.mix = {}; const mix = (a, b) => S.mix[a + '+' + b] || S.mix[b + '+' + a];
S.has = i => S.state.inv.includes(i);
S.give = (i, quiet) => { if (!S.has(i)) S.state.inv.push(i); if (!quiet) { S.A.play('get'); S.toast(S.itemName(i), i); } UI.drawBag(); };
S.take = i => { S.state.inv = S.state.inv.filter(q => q !== i); if (UI.held === i) UI.hold(null); UI.drawBag(); };
UI.hold = i => { UI.held = i; $('using').hidden = !i; if (i) { const t = document.createElement('b'), d = document.createElement('small'); t.textContent = 'Use ' + low(S.itemName(i)) + ' on…'; d.textContent = S.itemDesc(i); $('utext').replaceChildren(t, d); $('toast').classList.remove('on'); } UI.drawBag(); };
UI.drawBag = () => {
  const b = $('items'); b.replaceChildren(); for (const id of S.state.inv) { const e = document.createElement('button'); e.type = 'button'; e.dataset.item = id; e.setAttribute('aria-label', S.itemName(id)); if (id === UI.held) e.className = 'sel'; const im = new Image(); im.src = S.icons[id] || ''; im.alt = ''; e.append(im);
    e.onclick = () => { S.A.play('tap'); const m = UI.held && UI.held !== id && mix(UI.held, id); if (m && !S.busy) { UI.hold(null); UI.bag(false); S.run(c => S.does(m, c)); return; } if (UI.held === id) { UI.hold(null); $('idesc').textContent = ''; return; } UI.hold(id); UI.bag(false); }; b.append(e); }
  if (!S.state.inv.length) $('idesc').textContent = 'Nothing but lint and a biscuit.'; else if (!UI.held) $('idesc').textContent = 'Tap something to take it out, then tap where to use it.';
};
UI.bag = on => { UI.bagOpen = on; $('bag').hidden = !on; if (on) { $('idesc').textContent = ''; UI.drawBag(); if (UI.held) $('idesc').textContent = S.itemDesc(UI.held); } };

/* ---------- verb ring ---------- */
UI.verbs = (h, x, y) => {
  const v = $('verbs'), b = $('vbtns'), L = []; if (h.look) L.push(['look', I.eye, 'Look at']); if (h.talk) L.push(['talk', I.talk, 'Talk to']); if (h.use) L.push(['use', I.hand, 'Use']);
  b.replaceChildren(); $('vname').textContent = typeof h.name === 'function' ? h.name() : h.name; const W = S.view.w, H = S.view.h; x = S.clamp(x, 110, W - 110); y = S.clamp(y, 96, H - 60); v.style.left = x + 'px'; v.style.top = y + 'px'; v.hidden = false;
  L.forEach(([k, svg, l], i) => { const e = document.createElement('button'); e.type = 'button'; e.innerHTML = svg; e.dataset.verb = k; e.setAttribute('aria-label', l + ' ' + $('vname').textContent); e.style.left = (i - (L.length - 1) / 2) * 62 + 'px'; e.style.top = '-10px'; e.onclick = () => { S.A.play('tap'); UI.closeVerbs(); S.act(h, k); }; b.append(e); });
};
UI.closeVerbs = () => { $('verbs').hidden = true; };
UI.verbsOpen = () => !$('verbs').hidden;
UI.hud = on => { $('hud').hidden = !on; if (!on) { UI.bag(false); UI.closeVerbs(); $('using').hidden = true; $('marks').hidden = true; } else { $('bLens').hidden = !S.is('lens'); $('marks').hidden = false; $('using').hidden = !UI.held; } };

/* puzzle buttons: resolves when one of them returns true */
S.puzzle = btns => new Promise(r => { const p = $('puzzle'); p.replaceChildren(); const end = v => { p.hidden = true; r(v); }; let busy = false; for (const b of btns) { const e = document.createElement('button'); e.type = 'button'; lean(e, b.q); if (b.bye) e.className = 'bye'; e.onclick = async () => { if (busy) return; if (b.bye) return end(false); busy = true; const v = await b.go(); busy = false; if (v) end(true); }; p.append(e); } p.hidden = false; if (S.autoPuzzle) S.autoPuzzle(btns, end); });

/* ---------- menu ---------- */
const el = (t, o = {}, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c); return e; };
UI.menu = () => {
  const m = $('menu'), b = $('mbox'), close = () => { m.hidden = true; S.paused = false; S.saveSettings(); }; S.paused = true; m.hidden = false; b.replaceChildren(); b.scrollTop = 0; UI.closeVerbs();
  const G = S.goal && !S.inTitle ? S.goal() : null; b.append(el('h2', { textContent: S.inTitle ? 'Settings' : 'Saltglass' })); if (G) b.append(el('p', { textContent: G.text })); const hint = el('p', { className: 'hint', hidden: true }); if (G) b.append(hint);
  const row = (l, c) => el('label', {}, l, c), range = (k, id) => { const r = el('input', { type: 'range', min: 0, max: 1, step: .05, value: S.settings[k], id }); r.oninput = () => { S.settings[k] = +r.value; S.A.levels(); }; r.onpointerdown = e => { if (!S.view.turned) return; e.preventDefault(); const set = ev => { const q = r.getBoundingClientRect(); r.value = S.clamp((ev.clientY - q.top) / q.height); r.oninput(); }; set(e); r.setPointerCapture(e.pointerId); r.onpointermove = set; r.onpointerup = r.onpointercancel = () => { r.onpointermove = null; }; }; return r; };
  b.append(row('Music', range('music', 'sMus')), row('Sounds', range('sound', 'sSfx')));
  const seg = (label, key, vals, after) => { const B = el('button', { type: 'button', className: 'act quiet', id: 's_' + key }), show = () => { B.textContent = (vals.find(v => v[0] === S.settings[key]) || vals[0])[1]; }; show(); B.onclick = () => { const i = vals.findIndex(v => v[0] === S.settings[key]); S.settings[key] = vals[(i + 1) % vals.length][0]; show(); after(); }; return row(label, B); };
  b.append(seg('Text size', 'text', [[1, 'Normal'], [1.15, 'Large'], [1.3, 'Larger'], [.9, 'Small']], UI.textSize), seg('Picture', 'quality', [['auto', 'Automatic'], ['2', 'Best'], ['1', 'Balanced'], ['0', 'Fast']], () => S.fit(true)));
  if (S.A.hasVoice) { const c = el('input', { type: 'checkbox', checked: S.settings.voices, id: 'sVoice' }); c.onchange = () => { S.settings.voices = c.checked; }; b.append(row('Read lines aloud', c)); }
  if (document.fullscreenEnabled) { const f = el('button', { type: 'button', className: 'act', textContent: document.fullscreenElement ? 'Leave full screen' : 'Full screen' }); f.onclick = async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape').catch(() => {}); } } catch (e) { S.toast('Full screen isn’t available here.'); } close(); }; b.append(f); }
  if (G) { const a = el('button', { type: 'button', className: 'act', textContent: 'Ask Bilge for a hint' }); a.onclick = () => { const k = 'hint_' + G.id, n = Math.min(S.val(k) || 0, G.hints.length - 1); hint.textContent = '“' + G.hints[n] + '”'; hint.hidden = false; S.set(k, n + 1); a.textContent = n + 1 >= G.hints.length ? 'That’s all he’ll say' : 'Ask again'; }; b.append(a); }
  if (!S.inTitle) { const q = el('button', { type: 'button', className: 'act quiet', textContent: 'Save and leave' }); q.onclick = () => { if (!S.busy) S.save(); close(); S.toTitle(); }; b.append(q); }
  const x = el('button', { type: 'button', className: 'act go', id: 'mClose', textContent: S.inTitle ? 'Done' : 'Keep playing' }); x.onclick = close; b.append(x); m.onclick = e => { if (e.target === m) close(); };
};
UI.textSize = () => document.documentElement.style.setProperty('--ts', S.settings.text);
UI.init = () => {
  $('bMenu').innerHTML = I.menu; $('bEye').innerHTML = I.lamp; $('bLens').innerHTML = I.lens; $('bBag').innerHTML = I.bag; UI.textSize();
  $('bMenu').onclick = () => { S.A.play('tap'); UI.menu(); }; $('bBag').onclick = () => { S.A.play(UI.bagOpen ? 'close' : 'open'); $('bBag').classList.remove('new'); UI.closeVerbs(); UI.bag(!UI.bagOpen); }; $('bEye').onclick = () => { S.A.play('tap'); S.reveal = S.time + 3.5; }; $('bLens').onclick = () => { $('bLens').classList.remove('new'); S.lens(!S.lensOn); }; $('ucancel').onclick = () => { UI.hold(null); $('idesc').textContent = ''; };
  /* a tap that brings up a button must not press it as well: the finger has to come down on the button it presses */
  let on = null, at = -9e9; document.addEventListener('pointerdown', e => { on = e.target.closest && e.target.closest('button'); at = performance.now(); }, true); document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b && e.detail && b !== on && performance.now() - at < 900) { e.stopPropagation(); e.preventDefault(); } }, true);
  const g = $('game'); let dn = null; g.addEventListener('pointerdown', e => { S.A.start(); if (e.target.closest('button,#bag,#menu,input,select')) return; dn = [e.clientX, e.clientY, performance.now()]; }); g.addEventListener('pointerup', e => { if (!dn) return; const d = Math.hypot(e.clientX - dn[0], e.clientY - dn[1]); const t = dn; dn = null; if (d > 28 || S.paused || S.inTitle) return; if (S.tapped()) return; S.tapWorld(...S.cssPt(t[0], t[1])); }); g.addEventListener('pointercancel', () => { dn = null; });
  for (const ev of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(ev, e => e.preventDefault(), { passive: false }); document.addEventListener('touchmove', e => { if (!e.target.closest || !e.target.closest('#mbox')) e.preventDefault(); }, { passive: false });
  addEventListener('keydown', e => { if (e.target.matches && e.target.matches('input')) return; if (e.key === ' ' || e.key === 'Enter') { if (e.target.tagName !== 'BUTTON' && S.tapped()) e.preventDefault(); } else if (e.key === 'Escape' && !S.inTitle) { if (S.paused) $('mClose').click(); else if (!S.busy) UI.menu(); } else if (!S.busy && !S.inTitle && !S.paused) { if (e.key === 'i') $('bBag').click(); if (e.key === 'l' && S.is('lens')) $('bLens').click(); if (e.key === 'h') $('bEye').click(); } });
};
}
