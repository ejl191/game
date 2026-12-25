/* Pokes everything with everything, at random, looking for errors and dead ends.
   node tools/monkey.js state.json [seconds] [seed] */
const fs = require('fs'), { open } = require('./shot.js'); const [, , st, secs = 25, seed = 1] = process.argv;
(async () => {
  const o = await open({ w: 740, h: 342 }), p = o.p; await p.evaluate(() => { window.S = window.SG; }); await p.waitForFunction('S.ready', null, { timeout: 25000 });
  await p.evaluate(([s, seed]) => { document.getElementById('title').hidden = true; S.inTitle = false; S.noSave = true; S.state = s; S.speed = 16; S.auto = .02; S.log = []; S.noDraw = true; const r = S.rng(seed); window.rnd = r; S.autoPick = L => Math.floor(r() * L.length); S.autoPuzzle = (b, end) => { const b0 = b[Math.floor(r() * b.length)]; S.wait(.2).then(async () => { for (let i = 0; i < 4; i++) { const q = b[Math.floor(r() * (b.length - 1))]; if (await q.go()) return end(true); } end(false); }); }; window.did = []; S.goto(s.scene, { resume: true }); }, [JSON.parse(fs.readFileSync(st)), +seed]);
  const t0 = Date.now(); let n = 0, stuck = 0, last = Date.now(); const seen = new Set();
  while (Date.now() - t0 < secs * 1000) {
    const r = await p.evaluate(() => { if (S.ended) return 'end'; if (S.busy) return 'busy'; const c = S.cur, H = c.hot.filter(S.hotOn), h = H[Math.floor(rnd() * H.length)], v = ['look', 'talk', 'use', 'exit', 'item', 'item'].filter(q => q === 'item' ? S.state.inv.length : h[q]); const k = v[Math.floor(rnd() * v.length)], it = S.state.inv[Math.floor(rnd() * S.state.inv.length)]; if (k === 'exit' && rnd() < .5) return 'skip'; const n0 = S.log.length; const w = c.id + '/' + h.id + ' ' + k + (k === 'item' ? ' ' + it : ''); did.push(w); S.act(h, k, it); if (rnd() < .15 && S.is('lens')) S.lens(!S.lensOn); return w; });
    if (r === 'end') { console.log('reached the end'); break; } if (r !== 'busy' && r !== 'skip') { n++; seen.add(r); last = Date.now(); } if (Date.now() - last > 20000) { stuck = 1; break; } await p.waitForTimeout(r === 'skip' ? 5 : 110);
  }
  const s = await p.evaluate(() => JSON.stringify({ scene: S.cur.id, busy: S.busy, inv: S.state.inv, fx: ['warp', 'white', 'fade', 'lens'].map(k => S.R.fx[k].value), roll: S.cam.roll, last: did.slice(-3) })); console.log(stuck ? 'STUCK' : 'fine', n, 'pokes', seen.size, 'different', s); console.log(o.log.filter(l => /PAGEERROR|^error/.test(l)).slice(0, 6).join('\n')); await o.close(); process.exit(stuck ? 1 : 0);
})();
