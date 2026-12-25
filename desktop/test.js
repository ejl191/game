'use strict';
/* Plays the start of the game in the real app with a mouse, shuts it, opens it again and checks the save is still there.
   node test.js [path to Saltglass.exe]   with no path it runs from these files.  Pictures go to shots/ */
const { _electron } = require('playwright-core'), fs = require('fs'), path = require('path');
const exe = process.argv[2], shots = path.join(__dirname, 'shots'); fs.mkdirSync(shots, { recursive: true });
const args = process.platform === 'linux' ? ['--no-sandbox'] : []; let bad = 0;
const ok = (name, good, note) => { if (!good) bad++; console.log(good ? 'ok  ' : 'BAD ', name, note === undefined ? '' : `(${note})`); };
const start = async () => {
  const app = await _electron.launch(exe ? { executablePath: exe, args, timeout: 60000 } : { args: [...args, __dirname], timeout: 60000 }); const p = await app.firstWindow(), log = [];
  p.on('pageerror', e => log.push(e.message)); p.on('requestfailed', r => log.push('missing ' + r.url()));
  await p.waitForFunction('window.SG&&SG.ready', null, { timeout: 60000 }); await p.evaluate(() => { SG.speed = 14; SG.auto = .05; SG.log = []; SG.autoPick = L => L.length - 1; }); return { app, p, log };
};
const wait = ms => new Promise(r => setTimeout(r, ms));
/* leave as a player does, by closing the window, and see that the program really ends */
const shut = async g => { const end = new Promise(r => g.app.process().once('exit', () => r(true))); await g.app.evaluate(({ BrowserWindow }) => { setTimeout(() => BrowserWindow.getAllWindows()[0].close(), 50); }); return Promise.race([end, wait(15000).then(() => false)]); };
/* a key press through the window itself: the test tool's own presses go straight to the page and miss the app's keys */
const press = (g, keyCode, modifiers = []) => g.app.evaluate(({ BrowserWindow }, k) => { const c = BrowserWindow.getAllWindows()[0].webContents; c.sendInputEvent({ type: 'keyDown', ...k }); c.sendInputEvent({ type: 'keyUp', ...k }); }, { keyCode, modifiers });
const full = async (g, want) => { for (let i = 0; i < 25; i++) { if (await g.app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].isFullScreen()) === want) return true; await wait(200); } return false; };
/* takes a picture and counts the shades in it, so a black or blank window can't pass */
const picture = async (g, name) => { const png = await g.p.screenshot({ path: path.join(shots, name + '.png') }); const n = await g.p.evaluate(async b => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const c = document.createElement('canvas'); c.width = 160; c.height = 90; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 160, 90); const d = x.getImageData(0, 0, 160, 90).data, seen = new Set(); let light = 0; for (let k = 0; k < d.length; k += 4) { seen.add((d[k] >> 4) * 256 + (d[k + 1] >> 4) * 16 + (d[k + 2] >> 4)); light += d[k] + d[k + 1] + d[k + 2]; } return { shades: seen.size, light: Math.round(light / (d.length / 4 * 3)) }; }, png.toString('base64')); ok('the picture is drawn: ' + name, n.shades > 60 && n.light > 20, `${n.shades} shades, brightness ${n.light}`); };
(async () => {
  let g = await start(), p = g.p; const idle = async () => { await wait(400); await p.waitForFunction('!SG.busy', null, { timeout: 60000 }); };
  const click = async s => { const r = await (await p.$(s)).boundingBox(); await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await wait(200); };
  const win = await g.app.evaluate(({ app, BrowserWindow }) => { const w = BrowserWindow.getAllWindows()[0]; return { size: w.getContentSize(), zoom: w.webContents.getZoomFactor(), title: w.getTitle(), seen: w.isVisible(), menu: w.isMenuBarVisible(), saves: app.getPath('userData'), packed: app.isPackaged }; }); console.log(JSON.stringify(win));
  ok('the window opens, named, with no menu bar', win.seen && win.title === 'Saltglass' && !win.menu); if (exe) ok('running the installed copy', win.packed);
  ok('the game fills the window', await p.evaluate(() => { const r = document.getElementById('game').getBoundingClientRect(); return Math.abs(r.width - innerWidth) < 2 && r.height > innerHeight * .6; }), await p.evaluate('innerWidth+"x"+innerHeight+" at "+devicePixelRatio'));
  console.log('drawn by', await p.evaluate(() => { const c = document.createElement('canvas').getContext('webgl2'), e = c && c.getExtension('WEBGL_debug_renderer_info'); return c ? c.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : c.RENDERER) : 'nothing'; }));
  ok('its own lettering loaded', await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(f => f.status === 'loaded').length >= 2; }));
  await picture(g, '1-title');
  await p.evaluate('SG.noDraw=true'); await click('#tGo'); await idle(); await wait(1500); ok('a click starts the story', await p.evaluate('SG.cur.id') === 'ferry');
  const before = await p.evaluate(() => ({ n: SG.log.length, at: SG.project(SG.hotAt(SG.cur.hot.find(h => h.id === 'engine'))) })); await p.mouse.click(...before.at); await wait(300); await click('[data-verb=look]'); await idle(); ok('clicking a thing and looking at it', await p.evaluate(n => SG.log.length > n, before.n));
  await p.keyboard.press('Escape'); await wait(300); ok('Esc opens the menu', await p.evaluate('SG.paused')); await p.keyboard.press('Escape'); await wait(300); ok('and shuts it', !await p.evaluate('SG.paused'));
  /* full screen needs a real desktop, which a bare Linux test screen hasn't got */
  const desk = process.platform !== 'linux'; await press(g, 'F11'); if (desk) ok('F11 fills the screen', await full(g, true)); await wait(800);
  const fits = await g.app.evaluate(({ BrowserWindow, screen }) => { const w = BrowserWindow.getAllWindows()[0], d = screen.getPrimaryDisplay().size; return { is: w.getContentSize().join('x'), screen: d.width + 'x' + d.height }; }); if (desk) ok('edge to edge', fits.is === fits.screen, JSON.stringify(fits));
  await p.evaluate('SG.noDraw=false'); await wait(2500); await picture(g, '2-ferry-full-screen');
  if (desk) { await press(g, 'Enter', ['alt']); ok('Alt+Enter goes back', await full(g, false)); }
  const flags = await p.evaluate(() => { SG.state.flags.tested = 1; SG.save(); return JSON.parse(localStorage.getItem('saltglass.save.v1')).flags; }); ok('no errors', !g.log.length, g.log.join('; ') || undefined); ok('closing the window ends the program', await shut(g));
  g = await start(); p = g.p; ok('the save is there next time', flags.tested && await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('saltglass.save.v1') || '{}'); return !!(s.flags && s.flags.tested); }));
  ok('and the title offers Continue', /Continue/.test(await p.evaluate(() => document.getElementById('tGo').textContent))); await picture(g, '3-title-again'); await shut(g);
  console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('STOPPED', e.message.slice(0, 900)); process.exit(1); });
