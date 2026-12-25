'use strict';
/* Things Tove can carry: names, what she says about them, and a small model for each icon. */
{
const S = window.SG, T = THREE, PI = Math.PI;
S.items = {
  spanner: { name: 'Spanner', desc: 'My good spanner. We’ve been through a lot, mostly bolts.', make: k => { k.box(0, -.32, 0, .09, .6, .045, '#aeb6b4', { c: .012 }); k.ring(0, .38, 0, .1, .04, '#b8c0bd', { arc: PI * 1.55, rz: PI * .72, seg: 16 }); k.ring(0, -.36, 0, .06, .03, '#b8c0bd', { seg: 14 }); }, rot: [0, .3, -.7] },
  twine: { name: 'Tarred twine', desc: 'Tarred twine. Holds, seals and smells.', make: k => { for (let i = 0; i < 5; i++) k.ring(0, -.16 + i * .08, 0, .24 - Math.abs(i - 2) * .02, .055, ['#a5763f', '#8f6434'], { rx: PI / 2, seg: 22 }); k.tube([[.22, .1, .1], [.35, -.05, .16], [.32, -.25, .2], [.42, -.34, .14]], .035, '#a5763f'); }, rot: [.5, .2, 0] },
  pin: { name: 'Cut pin', desc: 'Half a coupling pin. The broken end is as smooth as a coin, and sharp enough to scrape with.', make: k => { k.cyl(0, -.3, 0, .11, .11, .5, '#9aa3a2', { seg: 14 }); k.cyl(0, .2, 0, .11, .11, .01, '#eef4f2', { seg: 14, g: 1, rx: .5 }); k.cyl(0, -.34, 0, .16, .16, .08, '#87908f', { seg: 6 }); }, rot: [.3, 0, -.8] },
  bolt: { name: 'Brass bolt', desc: 'Half-inch brass, long as my finger. The bell won’t miss it. The captain might.', make: k => { k.cyl(0, -.32, 0, .09, .09, .5, '#d9a94e', { seg: 14 }); k.cyl(0, .16, 0, .18, .18, .13, '#e8bd64', { seg: 6 }); for (let i = 0; i < 6; i++) k.ring(0, -.28 + i * .05, 0, .092, .012, '#b8883a', { rx: PI / 2, seg: 14 }); }, rot: [.4, 0, -.7] },
  bucket: { name: 'Eel bucket', desc: 'A good tin bucket. It smells of Gerald.', make: k => { k.lathe(0, -.3, 0, [[0, .01], [.2, .01], [.3, .5], [.32, .52], [.29, .52], [.2, .06], [0, .06]], '#94a0a2', { seg: 20, v: .02 }); k.ring(0, .21, 0, .31, .018, '#6f7a7c', { rx: PI / 2 }); k.ring(0, .2, 0, .31, .014, '#4f5658', { arc: PI, rx: .5 }); }, rot: [.45, .3, 0] },
  bucketlit: { name: 'Bucket of lamplight', desc: 'A bucket of water with a lamp burning in it. There is no lamp. I’m not thinking about it.', make: k => { S.items.bucket.make(k); k.cyl(0, .12, 0, .27, .27, .02, '#ffcf6a', { seg: 20, g: 1.6 }); for (let i = 0; i < 5; i++) k.ball((i - 2) * .08, .19 + (i % 2) * .05, .02 * i, .07, ['#ffb03a', '#ffe08a'], { s: [.7, 1.7, .7], g: 1.4 }); }, rot: [.55, .3, 0], emit: .5 },
  salt: { name: 'Cut salt', desc: 'White, hard, and colder than it should be. Not sea salt. The other kind.', make: k => { k.ball(0, -.12, 0, .3, '#b9a98c', { s: [1, .75, .7], j: .03 }); for (let i = 0; i < 16; i++) k.box(k.rnd(-.2, .2), k.rnd(.0, .16), k.rnd(-.1, .16), .11, .11, .11, '#f4f6f4', { rx: k.r() * 3, ry: k.r() * 3, c: .012, g: .85 }); }, rot: [.4, .2, 0] },
  key: { name: 'Punt key', desc: 'Mr Teague’s key to the punt. Worn thin with being used.', make: k => { k.ring(0, .24, 0, .14, .04, '#c9a35a', { seg: 20 }); k.cyl(0, -.36, 0, .035, .035, .48, '#c9a35a'); k.box(.09, -.34, 0, .14, .06, .04, '#c9a35a'); k.box(.07, -.22, 0, .1, .06, .04, '#c9a35a'); }, rot: [0, .3, -.7] },
  thread: { name: 'Silver thread', desc: 'The loose end of a person. It hums if you hold it near your ear. “The Herring Queen”, a bit flat.', make: k => { for (let i = 0; i < 7; i++) k.ring(0, -.12 + i * .04, 0, .22 - Math.abs(i - 3) * .012, .02, '#dff8f0', { rx: PI / 2, seg: 26, g: 1 }); k.tube([[.2, .1, .1], [.36, .2, .1], [.3, .36, .05], [.42, .44, 0]], .02, '#dff8f0', { g: 1 }); k.cyl(0, -.22, 0, .1, .1, .4, '#7a5236', { seg: 12 }); }, rot: [.5, .2, .2], emit: .5 }
};
S.icons = {};
S.makeIcons = () => {
  const R = S.R, gl = R.gl, N = 192, rt = new T.WebGLRenderTarget(N, N, { samples: 4 }), sc = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 10), buf = new Uint8Array(N * N * 4); cam.position.set(0, 0, 2.6);
  const h = new T.HemisphereLight('#dfe8f0', '#7a5a60', 2.2), d = new T.DirectionalLight('#ffe2b8', 2.6); d.position.set(-1.5, 2, 2.5); sc.add(h, d); const fog = S.U.uFogD.value; S.U.uFogD.value = 0; S.U.uRimC.value.set('#bfe0e8'); const cc = gl.getClearAlpha(); gl.setClearColor(0, 0);
  for (const id in S.items) {
    const it = S.items[id], k = new S.Kit(id.length + 3); it.make(k); const m = k.mesh(S.mat({ soft: 1, paint: .7, scale: 1.3, rim: .8, emit: it.emit || 0 }), { cast: false, receive: false }); m.rotation.set(...it.rot); sc.add(m); gl.setRenderTarget(rt); gl.render(sc, cam); gl.readRenderTargetPixels(rt, 0, 0, N, N, buf); sc.remove(m); m.geometry.dispose();
    const c = document.createElement('canvas'), o = document.createElement('canvas'); c.width = c.height = N; o.width = o.height = 128; const g = c.getContext('2d'), im = g.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = ((N - 1 - y) * N + x) * 4, b = (y * N + x) * 4, al = buf[a + 3]; for (let i = 0; i < 3; i++) im.data[b + i] = al ? Math.min(255, 255 * Math.pow(buf[a + i] / al, 1 / 2.2)) : 0; im.data[b + 3] = al; } g.putImageData(im, 0, 0); const q = o.getContext('2d'); q.shadowColor = 'rgba(0,0,0,.5)'; q.shadowBlur = 4; q.shadowOffsetY = 3; q.drawImage(c, 4, 4, 120, 120); S.icons[id] = o.toDataURL();
  }
  S.U.uFogD.value = fog; gl.setClearColor(0, cc); gl.setRenderTarget(null); rt.dispose();
};
/* small models people hold */
S.prop = {
  pipe: () => { const k = new S.Kit(2); k.lathe(0, -.04, .1, [[0, 0], [.018, .005], [.022, .035], [.02, .05], [.014, .05], [.012, .02]], '#5a3424', { seg: 10 }); k.tube([[0, -.02, .1], [0, -.03, .06], [0, .01, .0]], .007, '#2a1c18'); return k.mesh(); },
  spanner: () => { const k = new S.Kit(2); k.box(0, -.06, .12, .022, .02, .24, '#aeb6b4', { c: .005 }); k.ring(0, -.05, .26, .03, .012, '#b8c0bd', { arc: PI * 1.5, ry: PI / 2, rz: 0 }); return k.mesh(); },
  shears: () => { const k = new S.Kit(2); for (const s of [-1, 1]) { k.ring(s * .05, -.06, -.02, .05, .014, '#c08a50', { rx: PI / 2 }); k.box(s * .02, -.075, .3, .03, .02, .62, '#dfe8e6', { ry: -s * .1, c: .004, taper: .8, g: .9 }); } k.cyl(0, -.09, .1, .022, .022, .05, '#c9954c'); return k.mesh(S.mat({ emit: .35, rim: 1.2, soft: .2 })); },
  taper: () => { const k = new S.Kit(2); k.cyl(0, -.9, .04, .016, .013, 2.5, '#7a5a3c'); k.ring(0, 1.6, .04, .03, .009, '#c9a35a'); return k.mesh(); },
  bucket: lit => { const k = new S.Kit(3); k.lathe(0, -.4, .03, [[0, .01], [.1, .01], [.14, .23], [.13, .23], [.1, .04], [0, .04]], '#94a0a2', { seg: 16 }); k.ring(0, -.17, .03, .14, .007, '#4f5658', { arc: PI }); const m = k.mesh(); if (lit) { m.add(S.flame(0, -.22, .03, .16, .26, 1.6)); m.add(S.glow(0, -.12, .03, 1.1, '#ffb45e', .8)); } return m; }
};
}
