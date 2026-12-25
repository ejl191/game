/* Dev helper: serves the game and drives it in headless Chromium.  node tools/shot.js out.png "js to run" [w h] */
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const root = path.join(__dirname, '..'), types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
exports.serve = () => new Promise(r => { const s = http.createServer((q, a) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f)) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(a); }).listen(0, () => r({ port: s.address().port, close: () => s.close() })); });
exports.open = async (o = {}) => {
  const s = await exports.serve(), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const c = await b.newContext({ viewport: { width: o.w || 852, height: o.h || 393 }, deviceScaleFactor: o.dpr || 1, hasTouch: true, isMobile: true }); const p = await c.newPage(); const log = [];
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning' || o.log) log.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => log.push('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
  await p.goto(`http://localhost:${s.port}/${o.page || 'index.html'}`); return { p, log, close: async () => { await b.close(); s.close(); } };
};
