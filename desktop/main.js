'use strict';
/* The Windows app: one window round the very same game files the web page uses.
   Nothing here changes the game; it only gives it a window, a size and a full-screen key. */
const { app, BrowserWindow, Menu, session } = require('electron');
const path = require('path');
const GAME = path.join(__dirname, app.isPackaged ? 'game' : '..', 'index.html');

/* on laptops with two graphics chips, ask for the faster one; on machines with none, draw in software rather than not at all */
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('enable-unsafe-swiftshader');
/* the game needs nothing from the internet, so the browser inside should not go looking for updates to itself */
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('disable-background-networking');

let win = null;
const open = () => {
  win = new BrowserWindow({ width: 1280, height: 720, minWidth: 800, minHeight: 450, useContentSize: true, show: false, backgroundColor: '#0b1014', title: 'Saltglass', icon: path.join(__dirname, 'icon.ico'), webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: false } });
  const page = win.webContents;
  /* the buttons and words are laid out for a 720-line screen, so on bigger ones everything is scaled up to match */
  const scale = () => { if (win.isDestroyed()) return; const [w, h] = win.getContentSize(); page.setZoomFactor(Math.max(1, Math.min(w / 1280, h / 720))); };
  win.on('resize', scale); page.on('did-finish-load', scale);
  page.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && !k.isAutoRepeat && (k.key === 'F11' || (k.key === 'Enter' && k.alt))) { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); } });
  /* the game never leaves its own page */
  page.setWindowOpenHandler(() => ({ action: 'deny' })); page.on('will-navigate', (e, url) => { if (url !== page.getURL()) e.preventDefault(); });
  win.once('ready-to-show', () => { win.maximize(); win.show(); }); win.on('closed', () => { win = null; }); win.loadFile(GAME);
};

/* a second copy would write over the first one's save, so opening the game again just brings it to the front */
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(async () => {
    /* let the graphics settle first: with no graphics chip there is a moment's change-over to software, and a picture begun before it is lost */
    await Promise.race([app.getGPUInfo('complete').catch(() => {}), new Promise(r => setTimeout(r, 4000))]);
    Menu.setApplicationMenu(null); session.defaultSession.setSpellCheckerLanguages([]); session.defaultSession.setSpellCheckerEnabled(false); session.defaultSession.setPermissionRequestHandler((w, what, ok) => ok(what === 'fullscreen'));
    open();
  });
  app.on('window-all-closed', () => app.quit());
}
