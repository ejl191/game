'use strict';
/* Characters: each one is a single skinned mesh modelled in code, posed by springy joint targets. */
{
const S = window.SG, T = THREE;
const BONES = { hips: [null, 0, .92, 0], spine: ['hips', 0, 1.06, 0], chest: ['spine', 0, 1.22, 0], neck: ['chest', 0, 1.42, -.005], head: ['neck', 0, 1.47, 0],
  armL: ['chest', .16, 1.355, 0], foreL: ['armL', .205, 1.1, -.01], handL: ['foreL', .217, .865, .01], armR: ['chest', -.16, 1.355, 0], foreR: ['armR', -.205, 1.1, -.01], handR: ['foreR', -.217, .865, .01],
  legL: ['hips', .085, .9, 0], shinL: ['legL', .09, .49, 0], footL: ['shinL', .09, .09, 0], legR: ['hips', -.085, .9, 0], shinR: ['legR', -.09, .49, 0], footR: ['shinR', -.09, .09, 0],
  eyeL: ['head', .043, 1.572, .112], eyeR: ['head', -.043, 1.572, .112], browL: ['head', .044, 1.606, .112], browR: ['head', -.044, 1.606, .112], mouth: ['head', 0, 1.497, .115] };
const NAMES = Object.keys(BONES), IX = {}; NAMES.forEach((n, i) => IX[n] = i);
const { smooth, clamp, damp, lerp } = S;

class Skin extends S.Kit {
  constructor(seed) { super(seed); this.SI = []; this.SW = []; this.w = () => [['hips', 1]]; this.ix = IX; }
  raw(...a) {
    const s = this.P.length; super.raw(...a);
    for (let i = s; i < this.P.length; i += 3) { let w = this.w(this.P[i], this.P[i + 1], this.P[i + 2]).filter(q => q[1] > .001).sort((p, q) => q[1] - p[1]).slice(0, 4); const t = w.reduce((x, q) => x + q[1], 0); while (w.length < 4) w.push([null, 0]); for (const q of w) { this.SI.push(q[0] ? this.ix[q[0]] : 0); this.SW.push(q[1] / t); } }
    return this;
  }
  on(b, fn) { const o = this.w; this.w = typeof b === 'string' ? () => [[b, 1]] : b; fn(this); this.w = o; }
  /* a smooth skin through elliptical rings [y, rx, rz, cx, cz] */
  loft(rings, color, o = {}) {
    const n = o.seg || 18, P = [], I = [];
    for (const [y, rx, rz, cx = 0, cz = 0] of rings) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, t = clamp((rings[0][0] - y) / (rings[0][0] - rings[rings.length - 1][0] || 1)); const f = 1 + (o.fold || 0) * t * t * Math.sin(a * (o.folds || 7) + 1); P.push(cx + Math.sin(a) * rx * f, y + (o.hem && y === rings[rings.length - 1][0] ? Math.sin(a * 3) * o.hem : 0), cz + Math.cos(a) * rz * f); }
    const up = rings[0][0] < rings[rings.length - 1][0];
    for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n, c = a + n, d = b + n; if (up) I.push(a, b, c, b, d, c); else I.push(a, c, b, b, c, d); }
    for (const [cap, j] of [[o.capA, 0], [o.capB, rings.length - 1]]) if (cap) { const r = rings[j], k = P.length / 3; P.push(r[3] || 0, r[0] + (cap === true ? 0 : cap), r[4] || 0); for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; if ((j === 0) === up) I.push(k, b, a); else I.push(k, a, b); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals();
    return this.geo(g, 0, 0, 0, color, Object.assign({ v: .02, g: .8 }, o));
  }
  /* a lock of hair or a finger: a tube that tapers */
  lock(pts, r0, r1, color, o = {}) {
    const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n = o.seg || 7, g = new T.TubeGeometry(c, n, 1, 6), p = g.attributes.position, q = new T.Vector3();
    for (let i = 0; i <= n; i++) { c.getPointAt(i / n, q); const t = i / n, r = (r0 + (r1 - r0) * t) * (o.bulge ? 1 + o.bulge * Math.sin(t * Math.PI) : 1); for (let j = 0; j <= 6; j++) { const k = i * 7 + j; p.setXYZ(k, q.x + (p.getX(k) - q.x) * r, q.y + (p.getY(k) - q.y) * r, q.z + (p.getZ(k) - q.z) * r); } }
    g.computeVertexNormals(); this.geo(g, 0, 0, 0, color, Object.assign({ v: .1, g: .9 }, o));
    if (r1 > .004) this.ball(...pts[pts.length - 1], r1 * 1.0, color, { seg: 6, hs: 4, v: .02 }); return this;
  }
}

const torsoW = (x, y) => y < 1 ? [['hips', 1]] : y < 1.13 ? [['hips', 1 - smooth(1, 1.13, y)], ['spine', smooth(1, 1.13, y)]] : [['spine', 1 - smooth(1.13, 1.27, y)], ['chest', smooth(1.13, 1.27, y)]];
const skirtW = (x, y) => { if (y > .97) return torsoW(x, y); const k = smooth(.97, .55, y) * .8, l = smooth(-.09, .09, x); return [['hips', 1 - k], ['legL', k * l], ['legR', k * (1 - l)]]; };
const armW = s => (x, y) => { const e = smooth(1.17, 1.04, y), w = smooth(.9, .84, y), c = smooth(1.30, 1.40, y) * .45; return [['chest', c], ['arm' + s, (1 - e) * (1 - c)], ['fore' + s, e * (1 - w)], ['hand' + s, w]]; };
const legW = s => (x, y) => { const k = smooth(.56, .42, y), f = smooth(.14, .08, y), h = smooth(.84, .94, y) * .5; return [['hips', h], ['leg' + s, (1 - k) * (1 - h)], ['shin' + s, k * (1 - f)], ['foot' + s, f]]; };

const HY = 1.555;
function headPoint(nx, ny, nz, f) {
  let x = nx * .112 * f.wide, y = ny * .142, z = nz * .125; const t = smooth(.05, -1, ny), fr = Math.max(nz, 0);
  x *= 1 - f.jaw * t; z *= 1 - .16 * t; z += .02 * t * fr; if (nz < 0 && ny > -.3) z *= 1.08;
  x *= 1 + .05 * Math.exp(-((ny + .25) ** 2) * 16) * f.cheek; z -= .006 * fr * Math.exp(-((Math.abs(nx) - .4) ** 2) * 30 - (ny - .12) ** 2 * 40);
  return [x, HY + y, z];
}
function buildHead(k, d) {
  const f = Object.assign({ wide: 1, jaw: .3, cheek: 1, nose: 1, noseW: 1, age: 0 }, d.face), skin = d.skin, sk = new T.Color(skin);
  const shade = (m, r = 0, g = 0, b = 0) => '#' + new T.Color(clamp(sk.r * m + r), clamp(sk.g * m + g), clamp(sk.b * m + b)).getHexString();
  k.on('head', () => {
    const g = new T.SphereGeometry(1, 30, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...headPoint(p.getX(i), p.getY(i), p.getZ(i), f)); g.computeVertexNormals();
    const a = k.C.length; k.geo(g, 0, 0, 0, skin, { v: 0, g: .9 });
    for (let i = a; i < k.C.length; i += 3) { const x = k.P[i], y = k.P[i + 1] - HY, z = k.P[i + 2]; if (z < .02) continue; const bl = Math.exp(-(((Math.abs(x) - .06) / .03) ** 2) - (((y + .035) / .028) ** 2)) * (d.blush === undefined ? .3 : d.blush); k.C[i] *= 1 + bl * .25; k.C[i + 1] *= 1 - bl * .55; k.C[i + 2] *= 1 - bl * .45; const so = Math.exp(-(((Math.abs(x) - .043) / .026) ** 2) - (((y - .02) / .022) ** 2)) * .22; for (let c = 0; c < 3; c++) k.C[i + c] *= 1 - so; }
    /* nose */
    const nz = .121; k.lock([[0, HY + .03, nz - .008], [0, HY + .0, nz + .004], [0, HY - .022, nz + .016 * f.nose]], .008 * f.noseW, .0135 * f.noseW, shade(1.0, .02), { v: 0 });
    k.ball(0, HY - .025, nz + .012 * f.nose, .0145 * f.noseW, shade(1.02, .05), { s: [1.15, .85, 1], seg: 8, hs: 6, v: 0 });
    for (const s of [-1, 1]) { k.ball(s * .011 * f.noseW, HY - .028, nz + .002, .009 * f.noseW, shade(.95, .02), { seg: 6, hs: 5, v: 0 }); k.ball(s * .112 * f.wide, HY - .005, -.005, .026, shade(.94, .03), { s: [.45, 1.1, .8], seg: 8, hs: 6, v: 0 }); }
    k.ball(0, HY - .062, .1155, .02, shade(.86, .06), { s: [1.1, .3, .35], seg: 8, hs: 5, v: 0 });
    if (f.age) for (const s of [-1, 1]) { k.lock([[s * .03, HY - .02, .113], [s * .044, HY - .045, .106], [s * .045, HY - .066, .096]], .0022, .001, shade(.7), { v: 0 }); k.lock([[s * .028, HY - .0085, .115], [s * .044, HY - .015, .112], [s * .06, HY - .008, .1]], .002, .001, shade(.74), { v: 0 }); }
    if (d.freckles) for (let i = 0; i < 14; i++) { const x = k.rnd(-.065, .065); k.ball(x, HY - .015 + k.rnd(-.018, .012), .122 - x * x * 5.4, .0022, shade(.66), { seg: 4, hs: 3, v: 0 }); }
  });
  k.on('neck', () => k.loft([[1.38, .06, .06, 0, -.01], [1.44, .05, .053, 0, -.005], [1.5, .052, .056, 0, 0]], shade(.88), { seg: 12 }));
  const ink = d.eye || '#1d1716';
  for (const [s, b] of [[1, 'eyeL'], [-1, 'eyeR']]) k.on(b, () => { k.ball(s * .043, 1.572, .110, .0148, ink, { s: [.92, 1.32, .5], seg: 10, hs: 8, v: 0, g: .55 }); k.ball(s * .043 + .0045, 1.5785, .1172, .0042, '#fffaf0', { seg: 5, hs: 4, v: 0, g: 1 }); if (d.iris) k.ball(s * .043 - .002, 1.565, .1152, .0065, d.iris, { s: [1, .8, .4], seg: 6, hs: 4, v: 0, g: 1 }); });
  k.on('head', () => { for (const s of [-1, 1]) k.lock([[s * .024, 1.5865, .1165], [s * .043, 1.5945, .1165], [s * .063, 1.5855, .104]], .0028, .0022, d.lash || '#2a1c18', { v: 0 }); });
  const bc = d.brow || d.hairC; for (const [s, b] of [[1, 'browL'], [-1, 'browR']]) k.on(b, () => k.lock([[s * .022, 1.606, .118], [s * .044, 1.614, .1165], [s * .066, 1.606, .102]], .005 * (d.browW || 1), .0025, bc, { v: 0 }));
  k.on('mouth', () => { k.ball(0, 1.497, .1135, .0225, d.lip || shade(.45, .12), { s: [1, .16, .34], seg: 12, hs: 6, v: 0, g: 1 }); });
}

/* ---------- hair and hats ---------- */
const cap = (k, c, o = {}) => { const g = new T.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, o.th || 1.75), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = 1 + .035 * Math.sin(Math.atan2(x, z) * 9 + y * 3); p.setXYZ(i, x * .125 * r * (o.w || 1), y * .153 * r, z * .144 * r); } g.computeVertexNormals(); k.geo(g, 0, HY + .012, -.007, c, { rx: o.rx === undefined ? -.42 : o.rx, v: .02, g: .7 }); };
const HAIR = {
  tove(k, c) {
    cap(k, c);
    /* a side fringe, choppy sides and a stubby tail tied with cord */
    for (let i = 0; i < 9; i++) { const t = i / 8, a = lerp(-.9, 1.15, t); k.lock([[-.02 + .01 * t, HY + .15, .05], [Math.sin(a) * .085, HY + .125 - .012 * t, .06 + Math.cos(a) * .062], [Math.sin(a) * .118, HY + .078 - .04 * Math.abs(a), .02 + Math.cos(a) * .11]], .026, .007, c, { bulge: .3 }); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.lock([[s * .09, HY + .09, .045 - i * .035], [s * .124, HY + .02, .05 - i * .038], [s * (.122 - .008 * i), HY - .055 - k.r() * .035, .045 - i * .034]], .026, .008, c, { bulge: .3 });
    for (let i = 0; i < 6; i++) { const a = (i - 2.5) * .22; k.lock([[Math.sin(a) * .05, HY + .03, -.12], [Math.sin(a) * .07, HY - .02, -.165], [Math.sin(a) * .06, HY - .1 - k.r() * .03, -.16]], .025, .007, c, { bulge: .3 }); }
    k.ring(0, HY + .025, -.135, .026, .009, '#b8452f', { rx: .4, seg: 10 });
  },
  loose(k, c) {
    cap(k, c);
    for (let i = 0; i < 9; i++) { const t = i / 8, a = -lerp(-.9, 1.15, t); k.lock([[.02 - .01 * t, HY + .15, .05], [Math.sin(a) * .085, HY + .125 - .012 * t, .06 + Math.cos(a) * .062], [Math.sin(a) * .12, HY + .078 - .04 * Math.abs(a), .02 + Math.cos(a) * .11]], .026, .007, c, { bulge: .3 }); }
    for (let i = 0; i < 17; i++) { const a = lerp(1.05, Math.PI * 2 - 1.05, i / 16), x = Math.sin(a), z = Math.cos(a); k.lock([[x * .1, HY + .08, z * .11 - .01], [x * .135, HY - .01, z * .14 - .01], [x * .128, HY - .1, z * .135 - .012], [x * .14, HY - .165 - k.r() * .02, z * .145 - .015]], .028, .008, c, { bulge: .25 }); }
  },
  captain(k, c) {
    cap(k, c, { w: 1.02 }); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; k.ball(Math.cos(a) * .04, HY + .0 + Math.sin(a) * .04, -.15, .03, c, { seg: 7, hs: 5 }); } k.ball(0, HY, -.165, .045, c, { seg: 8, hs: 6 });
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.lock([[s * .1, HY + .07, .05 - i * .04], [s * .127, HY + .0, .035 - i * .04], [s * .1, HY - .03, -.06 - i * .02]], .024, .01, c);
    const n = '#1d2a42'; k.loft([[HY + .075, .134, .148, 0, -.012], [HY + .125, .136, .15, 0, -.016], [HY + .15, .17, .178, 0, -.024], [HY + .178, .165, .172, 0, -.03], [HY + .195, .09, .1, 0, -.03]], n, { capB: .004, seg: 22 }); k.ring(0, HY + .1, -.014, .139, .009, '#c9a04a', { rx: Math.PI / 2, seg: 24, s: [1, 1.09, 1] });
    k.ball(0, HY + .085, .115, .1, '#14171f', { s: [1, .1, .62], rx: .25, seg: 14, hs: 6 }); k.ball(0, HY + .132, .134, .018, '#d9b25a', { s: [1, 1, .4], seg: 8, hs: 6 });
  },
  dilly(k, c) {
    cap(k, c); for (let i = 0; i < 64; i++) { const a = i * 2.399, y = lerp(.98, -.25, Math.sqrt(i / 64)), r = Math.sqrt(Math.max(0, 1 - y * y)), x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > .35 && y < .62) continue; k.ball(x * .142, HY + .03 + y * .15, z * .15 - .012, k.rnd(.032, .05), c, { seg: 7, hs: 5, v: .16, j: .006 }); }
    for (const s of [-1, 0, 1]) k.ball(s * .045, HY + .19, -.03 - Math.abs(s) * .01, .05, c, { seg: 8, hs: 6 }); const t = '#3f8a86'; k.ring(0, HY + .075, -.01, .137, .017, t, { rx: Math.PI / 2 - .45, seg: 26, s: [1, 1.08, 1] }); k.ball(.035, HY + .165, .09, .028, t, { s: [1.3, .7, .7], seg: 7, hs: 5 }); k.ball(-.03, HY + .168, .088, .028, t, { s: [1.3, .7, .7], seg: 7, hs: 5 });
  },
  teague(k, c) {
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.lock([[s * .105, HY + .05, .03 - i * .04], [s * .128, HY - .01, .02 - i * .042], [s * .125, HY - .06, .02 - i * .04]], .022, .007, c); for (let i = 0; i < 5; i++) k.lock([[(i - 2) * .04, HY + .03, -.12], [(i - 2) * .045, HY - .06, -.135]], .024, .01, c);
    for (let i = 0; i < 9; i++) { const x = (i - 4) * .0105; k.lock([[x, HY - .045, .124 - x * x * 4], [x * 1.6, HY - .062, .13 - x * x * 5], [x * 2.1, HY - .083 + Math.abs(x) * .3, .122 - x * x * 6]], .0085, .003, c, { v: .12 }); }
    const h = '#3d3a45'; k.loft([[HY + .06, .128, .142, 0, -.01], [HY + .075, .13, .145, 0, -.01], [HY + .22, .115, .125, 0, -.022], [HY + .30, .118, .128, .004, -.03], [HY + .312, .1, .11, .004, -.03]], h, { capB: -.012, seg: 22 }); k.loft([[HY + .058, .125, .14, 0, -.01], [HY + .056, .205, .22, 0, -.004], [HY + .068, .206, .221, 0, -.004], [HY + .078, .12, .135, 0, -.01]], h, { seg: 26 }); k.loft([[HY + .078, .134, .149, 0, -.011], [HY + .115, .131, .145, 0, -.014]], '#8a5a3a', { seg: 22 });
  },
  lund(k, c) { cap(k, c, { w: .93, rx: -.3, th: 1.6 }); for (const s of [-1, 1]) { k.ring(s * .043, HY + .098, .112, .033, .0095, '#a9743a', { rx: -.42, ry: s * .22, seg: 14 }); k.ball(s * .043, HY + .098, .112, .03, '#31545a', { s: [1, 1, .3], rx: -.42, ry: s * .22, seg: 10, hs: 6 }); } k.ring(0, HY + .082, -.008, .128, .008, '#3a2a22', { rx: Math.PI / 2 - .12, seg: 26, s: [1, 1.09, 1] }); },
  agnes(k, c) {
    cap(k, c, { w: 1.02 }); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; k.ball(Math.sin(a) * .118, HY + .1 + Math.cos(a) * -.012, Math.cos(a) * .128 - .008, .029, c, { s: [1.1, .9, 1.1], rz: i, seg: 7, hs: 5, v: .14 }); }
    for (let i = 0; i < 5; i++) { const a = lerp(-.8, .8, i / 4); k.lock([[Math.sin(a) * .06, HY + .13, .07], [Math.sin(a) * .105, HY + .1, .1 * Math.cos(a) + .012], [Math.sin(a) * .13, HY + .045 - k.r() * .02, .09 * Math.cos(a)]], .017, .005, c, { bulge: .3 }); }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.lock([[s * .11, HY + .05, .03 - i * .04], [s * .135, HY - .01, .03 - i * .045], [s * .12, HY - .075 - k.r() * .03, .02 - i * .04]], .017, .005, c, { bulge: .3 });
    k.lock([[-.12, HY + .15, -.05], [.14, HY + .17, -.02]], .008, .006, '#7fd0b0'); k.ball(.145, HY + .172, -.02, .017, '#f0b04a', { seg: 8, hs: 6 });
  },
  wren(k, c) {
    cap(k, c, { w: 1.04 }); for (let i = 0; i < 8; i++) { const a = lerp(-1, 1, i / 7); k.lock([[Math.sin(a) * .04, HY + .15, .05], [Math.sin(a) * .09, HY + .12, .06 + Math.cos(a) * .058], [Math.sin(a) * .115, HY + .062 + (i % 2) * .018, .022 + Math.cos(a) * .105]], .025, .009, c, { bulge: .3 }); }
    for (const s of [-1, 1]) { k.ring(s * .125, HY + .06, -.03, .02, .009, '#3f9a96', { ry: Math.PI / 2, seg: 9 }); for (let i = 0; i < 5; i++) k.lock([[s * .125, HY + .06, -.03], [s * (.17 + i * .008), HY + .075 - i * .02, -.04 + (i - 2) * .02], [s * (.2 + i * .004), HY + .05 - i * .035, -.045 + (i - 2) * .032]], .022, .005, c, { bulge: .4 }); }
  },
  hobday(k, c) {
    cap(k, c, { w: 1.03 }); for (const [y, r, n] of [[.13, .085, 9], [.185, .065, 7], [.23, .04, 5]]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; k.ball(Math.sin(a) * r * .8, HY + y, Math.cos(a) * r * .8 - .035, r * .55, c, { seg: 8, hs: 6, v: .1 }); }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.ring(s * .122, HY + .03 - i * .038, .045 - i * .006, .019, .012, c, { ry: Math.PI / 2, seg: 9 }); k.lock([[-.1, HY + .2, -.1], [.12, HY + .23, .02]], .006, .006, '#d9b25a'); k.lock([[.09, HY + .19, -.1], [-.11, HY + .25, .0]], .006, .006, '#d9b25a');
  },
  penny(k, c) {
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.lock([[s * .1, HY + .055 - (i % 2) * .02, .02 - i * .025], [s * .135, HY + .055, .012 - i * .03], [s * (.155 + k.r() * .01), HY + .03 + k.r() * .03, .0 - i * .034]], .023, .007, c, { bulge: .3 }); for (let i = 0; i < 4; i++) k.lock([[(i - 1.5) * .045, HY + .02, -.122], [(i - 1.5) * .05, HY - .045, -.14]], .022, .008, c);
    k.ring(0, HY + .072, -.004, .124, .007, '#2c4a44', { rx: Math.PI / 2 - .12, seg: 26, s: [1, 1.08, 1] }); k.ball(0, HY + .088, .118, .115, '#3f8a72', { s: [1.02, .07, .66], rx: .34, seg: 16, hs: 6, v: 0 });
    for (const s of [-1, 1]) k.ring(s * .043, HY + .012, .128, .029, .0042, '#c9a35a', { ry: s * .16, seg: 18 }); k.lock([[-.014, HY + .016, .138], [.014, HY + .016, .138]], .0035, .0035, '#c9a35a'); for (const s of [-1, 1]) k.lock([[s * .072, HY + .015, .118], [s * .112, HY + .012, .02]], .003, .003, '#c9a35a');
    for (let i = 0; i < 6; i++) { const x = (i - 2.5) * .012; k.lock([[x, HY - .046, .127 - x * x * 4], [x * 1.7, HY - .058, .128 - x * x * 5]], .008, .004, c, { v: .1 }); }
  },
  crake(k, c) {
    cap(k, c, { w: 1.03 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.lock([[s * .1, HY + .07, .06 - i * .035], [s * .128, HY + .015, .055 - i * .04], [s * (.12 + k.r() * .02), HY - .04 - k.r() * .02, .045 - i * .036]], .022, .009, c, { bulge: .35 });
    /* a long white plait, over one shoulder */
    k.lock([[.06, HY + .0, -.13], [.13, HY - .06, -.1], [.15, HY - .12, .0]], .034, .024, c); for (let i = 0; i < 8; i++) k.ball(.15 - i * .006 + (i % 2) * .016, HY - .13 - i * .042, .03 + i * .014 + (i % 2) * .008, .036 - i * .0022, c, { s: [1, .8, .85], rz: (i % 2 - .5) * .8, seg: 8, hs: 6, v: .1 }); k.ring(.112, HY - .46, .146, .017, .008, '#d9a83e', { rx: Math.PI / 2, seg: 10 }); k.ball(.112, HY - .495, .15, .022, c, { s: [.9, 1.5, .9], seg: 7, hs: 5 });
    /* a knitted hat with a bobble */
    const n = '#2f6a74', m = '#e0b04a'; k.loft([[HY + .07, .137, .15, 0, -.014], [HY + .11, .14, .153, 0, -.016], [HY + .165, .118, .128, 0, -.022], [HY + .205, .07, .076, 0, -.026], [HY + .225, .02, .022, 0, -.028]], n, { capB: .004, seg: 22 }); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; k.ball(Math.sin(a) * .137, HY + .09, Math.cos(a) * .15 - .014, .02, m, { s: [1, 1.5, .7], seg: 6, hs: 4, v: .08 }); } k.ball(0, HY + .25, -.028, .044, m, { seg: 10, hs: 8, j: .006, v: .14 });
  },
  helmet(k) {
    const cu = '#9a6a4c', br = '#c9954c'; k.ball(0, HY + .015, 0, .195, cu, { seg: 26, hs: 18, v: 0, g: .6 }); k.loft([[HY - .1, .165, .165], [HY - .14, .2, .2], [HY - .19, .235, .21], [HY - .24, .29, .2]], cu, { seg: 24, v: 0 });
    k.ring(0, HY - .135, 0, .2, .017, br, { rx: Math.PI / 2, seg: 28 }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; k.ball(Math.sin(a) * .205, HY - .12, Math.cos(a) * .205, .014, br, { seg: 6, hs: 4 }); }
    k.ring(0, HY + .015, .182, .088, .02, br, { seg: 26 }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; k.ball(Math.sin(a) * .09, HY + .015 + Math.cos(a) * .09, .2, .009, '#e2b66a', { seg: 5, hs: 4 }); }
    for (const s of [-1, 1]) { k.ring(s * .182, HY + .02, .03, .052, .014, br, { ry: Math.PI / 2, seg: 18 }); k.ball(s * .182, HY + .02, .03, .046, '#1c2f33', { s: [.3, 1, 1], seg: 10, hs: 8 }); } k.cyl(0, HY + .2, 0, .04, .03, .05, br); k.ring(0, HY + .27, 0, .03, .009, br, { ry: .6 });
    k.lock([[0, HY + .1, -.18], [0, HY + .02, -.3], [.02, HY - .25, -.26], [.03, HY - .5, -.2]], .024, .024, '#4a4038', { seg: 14, v: .02 });
  }
};

/* ---------- bodies ---------- */
function buildBody(k, d) {
  const g = d.girth || 1, coat = d.coat, c2 = d.coat2 || coat, tr = d.trousers || '#3b4650', bt = d.boots || '#4a3428', hem = d.hem === undefined ? .62 : d.hem;
  const W = w => w * g;
  for (const [s, S1] of [[1, 'L'], [-1, 'R']]) k.on(legW(S1), () => {
    k.loft([[.96, .088, .095, s * .078, 0], [.8, .085, .09, s * .086, 0], [.62, .07, .074, s * .089, .004], [.49, .06, .064, s * .09, .006], [.36, .058, .062, s * .09, -.004]], tr, { seg: 12 });
    k.loft([[.40, .072, .076, s * .09, -.004], [.37, .074, .078, s * .09, -.004], [.22, .062, .068, s * .09, -.006], [.1, .056, .064, s * .09, -.002], [.05, .054, .062, s * .09, 0]], bt, { seg: 12, capB: true });
    k.ball(s * .092, .052, .055, .062, bt, { s: [.92, .8, 1.75], seg: 12, hs: 8, v: .02 }); k.ball(s * .092, .014, .05, .066, '#241a17', { s: [.95, .26, 1.8], seg: 12, hs: 5, v: 0 });
  });
  /* torso and coat skirt in one skin */
  k.on(skirtW, () => {
    const R = [[1.43, .062, .062, 0, -.008], [1.405, W(.1), .078, 0, -.008], [1.37, W(.158), .098, 0, -.006], [1.3, W(.172), W(.118), 0, 0], [1.2, W(.162), W(.122) + (d.belly || 0) * .5, 0, .004 + (d.belly || 0) * .4], [1.08, W(.148) + (d.belly || 0) * .5, W(.114) + (d.belly || 0), 0, .003 + (d.belly || 0) * .5], [.98, W(.156) + (d.belly || 0) * .5, W(.12) + (d.belly || 0) * .7, 0, 0]];
    const fl = d.flare === undefined ? .05 : d.flare, n = 5; for (let i = 1; i <= n; i++) { const t = i / n; R.push([lerp(.98, hem, t), W(.162) + fl * t + (d.belly || 0) * .4 * (1 - t), W(.13) + fl * .9 * t, 0, -.004 * t]); }
    k.loft(R, coat, { seg: 26, fold: .05, folds: 7, g: .72, v: 0, hem: .006 });
    k.loft([[hem + .03, W(.146) + fl * .82, W(.116) + fl * .72, 0, 0], [hem + .16, W(.14) + fl * .5, W(.11) + fl * .45, 0, 0]], '#2a2326', { seg: 26, v: 0 });
    /* front edge, buttons */
    const fz = y => { for (let i = 0; i < R.length - 1; i++) if (y <= R[i][0] && y >= R[i + 1][0]) { const t = (R[i][0] - y) / (R[i][0] - R[i + 1][0]); return lerp(R[i][2] + (R[i][4] || 0), R[i + 1][2] + (R[i + 1][4] || 0), t); } return R[R.length - 1][2]; };
    if (!d.noFront) { const p = []; for (let i = 0; i <= 8; i++) { const y = lerp(1.38, hem + .01, i / 8); p.push([.012, y, fz(y) + .003]); } k.lock(p, .0075, .009, d.trim || '#2e2622', { seg: 20, v: 0 }); for (let i = 0; i < (d.buttons || 4); i++) { const y = lerp(1.3, .82, i / Math.max(1, (d.buttons || 4) - 1)); for (const s of d.double ? [-1, 1] : [-1]) k.ball(s * .038, y, fz(y) + .004, .011, d.button || '#d9b25a', { s: [1, 1, .5], seg: 7, hs: 5, v: 0 }); } }
    if (d.belt) { k.loft([[1.075, W(.158) + (d.belly || 0) * .5, W(.124) + (d.belly || 0), 0, .003 + (d.belly || 0) * .5], [1.02, W(.162) + (d.belly || 0) * .5, W(.127) + (d.belly || 0) * .9, 0, .002]], d.belt, { seg: 26, v: 0 }); k.box(.0, 1.026, W(.132) + (d.belly || 0) * 1.4, .05, .045, .012, '#c9a35a', { c: .004 }); }
    if (d.pouches) { k.box(.125, .93, .08, .085, .11, .055, '#6b4630', { ry: .6 }); k.box(.125, 1.0, .082, .09, .04, .062, '#7d5338', { ry: .6 }); k.box(-.135, .93, .06, .075, .1, .05, '#6b4630', { ry: -.7 }); k.lock([[-.155, 1.02, .02], [-.165, .92, .02], [-.165, .82, .015]], .008, .008, '#aeb4b0'); k.ball(-.165, .8, .015, .018, '#aeb4b0', { s: [.5, 1, 1], seg: 8, hs: 5 }); }
    if (d.apron) { const a = d.apron, P = []; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const y = lerp(1.28, .56, i / 4), w = y > 1.08 ? .1 : W(.15); P.push([s * w, y]); }
      for (let i = 0; i < 12; i++) { const y0 = lerp(1.29, .56, i / 12), y1 = lerp(1.29, .56, (i + 1) / 12), up = y0 > 1.1; const w = up ? .1 : W(.15) + (1.1 - y0) * .05; const n = 6; for (let j = 0; j < n; j++) { const ym = (y0 + y1) / 2, xm = lerp(-w, w, (j + .5) / n), a2 = Math.asin(clamp(xm / (W(.17) + (d.belly || 0) * .5 + .03), -1, 1)); const zz = (ym < hem ? W(.13) + fl : fz(ym)) * Math.cos(a2) + .012; k.box(xm, y1, zz, 2 * w / n * 1.06, (y0 - y1) * 1.06, .012, d.stripe && j % 2 ? d.stripe : a, { ry: a2 * .9, c: 0, j: 0, v: .02, g: .97 }); } }
      for (const s of [-1, 1]) k.lock([[s * .09, 1.28, fz(1.28) + .01], [s * .1, 1.38, .05], [s * .06, 1.43, -.03]], .01, .01, a, { v: 0 }); }
  });
  if (d.collar) k.on(() => [['chest', 1]], () => { k.loft([[1.36, W(.13), .115, 0, -.01], [1.42, .1, .105, 0, -.012], [1.47, .098, .1, 0, -.018], [1.46, .082, .085, 0, -.016], [1.4, .07, .07, 0, -.01]], d.collar, { seg: 20, v: 0 }); });
  if (d.hood) k.on(() => [['chest', 1]], () => { k.ring(0, 1.4, -.035, .105, .038, d.hood, { rx: Math.PI / 2 + .28, seg: 24, ts: 8, s: [1.08, 1.02, 1], v: 0 }); k.ball(0, 1.37, -.12, .1, d.hood, { s: [1.15, 1.05, .6], seg: 14, hs: 10, v: 0 }); });
  if (d.scarf) k.on(() => [['chest', .75], ['neck', .25]], () => { k.ring(0, 1.43, .0, .074, .03, d.scarf, { rx: Math.PI / 2 + .16, seg: 22, ts: 8, s: [1, 1.05, 1], v: 0 }); k.ring(0, 1.455, .0, .066, .024, d.scarf, { rx: Math.PI / 2 - .1, seg: 22, ts: 8, v: 0 }); k.lock([[.03, 1.42, .1], [.05, 1.34, .135], [.055, 1.24, .14], [.06, 1.16, .142]], .024, .03, d.scarf, { v: 0, s: [1, 1, 1] }); k.lock([[.015, 1.42, .1], [.02, 1.34, .135], [.012, 1.27, .138]], .02, .026, d.scarf, { v: 0 }); });
  /* arms and hands */
  for (const [s, S1] of [[1, 'L'], [-1, 'R']]) {
    const sl = d.sleeve || coat, up = d.rolled;
    k.on(armW(S1), () => {
      k.loft([[1.395, .035, .04, s * W(.125), -.004], [1.37, .056, .062, s * W(.152), -.003], [1.32, .062, .066, s * (W(.172) + .004), -.002], [1.2, .055, .058, s * (W(.182) + .012), -.004], [1.1, .05, .053, s * .207, -.008], ...(up ? [[1.06, .056, .058, s * .209, -.006], [1.03, .054, .056, s * .21, -.005]] : [[.98, .05, .052, s * .213, 0], [.885, .052, .054, s * .216, .008]])], sl, { seg: 14, v: 0, capA: true, capB: true });
      if (up) k.loft([[1.06, .037, .039, s * .209, -.006], [.98, .035, .037, s * .213, 0], [.87, .027, .029, s * .216, .01]], d.skin, { seg: 12, v: 0 }); else k.loft([[.915, .057, .059, s * .215, .006], [.872, .059, .061, s * .2165, .009]], d.cuff || c2, { seg: 14, v: 0 });
      const h = d.glove || d.skin, x = s * .217; k.loft([[.9, .027, .03, x, .01], [.86, .026, .031, x, .012], [.82, .027, .038, x, .013]], h, { seg: 10, v: 0 }); k.ball(x, .822, .014, .043, h, { s: [.66, 1.05, .95], seg: 10, hs: 8, v: 0 });
      for (let i = 0; i < 4; i++) { const z = .044 - i * .019; k.lock([[x, .81, z], [x - s * .004, .772, z + .002], [x - s * .018, .736 + Math.abs(i - 1.3) * .005, z]], .0118, .0095, h, { seg: 4, v: 0 }); } k.lock([[x - s * .008, .84, .044], [x - s * .016, .805, .066], [x - s * .02, .778, .064]], .0135, .0105, h, { seg: 4, v: 0 });
    });
  }
}

const DEF = {
  tove: { skin: '#c4906e', hairC: '#3b2320', hair: 'tove', coat: '#e0a526', coat2: '#b87d1a', cuff: '#c48a1e', trousers: '#2f5a5e', boots: '#5a3424', belt: '#5c3a28', pouches: true, scarf: '#c23f2c', hood: '#cf931f', trim: '#8a5c18', button: '#7a4a2a', hem: .7, flare: .055, freckles: true, face: { jaw: .33 } },
  other: { skin: '#cd9a78', hairC: '#3b2320', hair: 'loose', coat: '#e6c476', coat2: '#cfa552', cuff: '#d8b05e', trousers: '#5a7f80', boots: '#7a5844', belt: '#8a6a50', pouches: true, hood: '#dcb765', trim: '#a88848', button: '#96704c', hem: .7, flare: .055, freckles: true, face: { jaw: .33 } },
  captain: { skin: '#8c6150', hairC: '#dcd8d0', hair: 'captain', coat: '#263654', coat2: '#1d2a42', trousers: '#2a2a34', boots: '#1f1c20', double: true, button: '#e0b859', collar: '#1d2a42', trim: '#18223a', hem: .48, flare: .075, girth: 1.18, belly: .035, scale: .95, face: { wide: 1.08, jaw: .2, nose: 1.3, noseW: 1.25, age: 1 }, blush: .2, browW: 1.3, brow: '#c8c4bc' },
  dilly: { skin: '#dfae92', hairC: '#a8573a', hair: 'dilly', coat: '#4d7f7a', coat2: '#3b6662', sleeve: '#e8d9bd', rolled: true, trousers: '#6a5560', boots: '#5a3a30', apron: '#e9dcc4', stripe: '#b0635a', noFront: true, hem: .3, flare: .12, girth: 1.16, belly: .03, scale: .97, freckles: true, face: { wide: 1.1, jaw: .2, nose: .8 }, blush: .75 },
  teague: { skin: '#cdaf9c', hairC: '#c9c4bd', hair: 'teague', coat: '#77718a', coat2: '#5f5a72', trousers: '#4a4654', boots: '#33292a', scarf: '#8f8a6a', trim: '#4f4a5e', button: '#a9a0b0', hem: .34, flare: .06, girth: .88, scale: 1.07, face: { wide: .92, jaw: .36, nose: 1.5, age: 1, cheek: .4 }, blush: .25, browW: 1.7 },
  lund: { skin: '#b0836a', hairC: '#bdb9b4', hair: 'lund', coat: '#9a5138', coat2: '#8a3822', sleeve: '#b06a4a', rolled: true, trousers: '#3b3540', boots: '#3a2a24', apron: '#6e4a34', noFront: true, hem: .66, flare: .03, girth: .95, scale: 1.09, face: { wide: .93, jaw: .3, nose: 1.35, age: 1, cheek: .5 }, blush: .2, browW: 1.2, brow: '#8f8a86' },
  agnes: { skin: '#d6a184', hairC: '#c98a5c', hair: 'agnes', coat: '#6f9a58', coat2: '#55803f', sleeve: '#e6d3a4', rolled: true, trousers: '#5a4a5a', boots: '#6a4030', apron: '#c96a4a', stripe: '#d88a54', noFront: true, scarf: '#e8b04a', hem: .36, flare: .1, girth: 1.02, scale: 1.0, freckles: true, face: { wide: 1.03, jaw: .28, nose: 1.05, age: 1 }, blush: .6, brow: '#a06a48' },
  wren: { skin: '#dba888', hairC: '#c8622e', hair: 'wren', coat: '#d98a3c', coat2: '#3f7a80', cuff: '#3f7a80', trousers: '#4a4a66', boots: '#8a4a3a', collar: '#3f7a80', noFront: true, hem: .66, flare: .06, girth: .98, scale: .7, headK: 1.36, freckles: true, face: { wide: 1.08, jaw: .16, nose: .7 }, blush: .7 },
  hobday: { skin: '#a8745c', hairC: '#7a6a86', hair: 'hobday', coat: '#8a6aa6', coat2: '#6a4f86', trousers: '#4a3a50', boots: '#33262c', hood: '#d8b6c8', trim: '#5f4678', button: '#e6cf9a', hem: .2, flare: .17, girth: 1.24, belly: .05, scale: .94, face: { wide: 1.12, jaw: .18, nose: .95, noseW: 1.15, age: 1 }, blush: .5, brow: '#5a4c64' },
  margaret: { skin: '#8c6150', hairC: '#2e2228', hair: 'loose', coat: '#3f5f88', coat2: '#314c70', trousers: '#4a4a58', boots: '#3a2a28', button: '#e0b45a', buttons: 4, double: true, collar: '#d9cdb4', hem: .5, flare: .05, girth: 1.02, scale: 1.04, face: { wide: 1.02, jaw: .3, nose: 1.1 }, blush: .4 },
  small: { skin: '#8c6150', hairC: '#2e2228', hair: 'wren', coat: '#e0b45a', coat2: '#c8963f', trousers: '#4a4a58', boots: '#7a3a34', noFront: true, hem: .6, flare: .07, girth: 1.06, scale: .58, headK: 1.32, face: { wide: 1.08, jaw: .2, nose: .8 }, blush: .6 },
  penny: { skin: '#d8b39c', hairC: '#e6e0d4', hair: 'penny', coat: '#3f6f6a', coat2: '#e9dfc8', sleeve: '#e9dfc8', cuff: '#3a3a44', trousers: '#4a4650', boots: '#2a2422', trim: '#2c4f4c', button: '#d9b25a', collar: '#e9dfc8', hem: .74, flare: .03, girth: .9, scale: .88, headK: 1.06, face: { wide: .97, jaw: .36, nose: 1.3, age: 1, cheek: .6 }, blush: .35, browW: 1.5 },
  crake: { skin: '#c79678', hairC: '#efece4', hair: 'crake', coat: '#e2d6bc', coat2: '#c4b596', sleeve: '#3f6f7a', cuff: '#e9dcc4', trousers: '#3b4256', boots: '#2f3a34', belt: '#5a3c28', scarf: '#d9a83e', trim: '#8a7a5a', button: '#5a3424', hem: .3, flare: .1, girth: 1.08, belly: .02, scale: 1.05, freckles: true, face: { wide: 1.02, jaw: .3, nose: 1.4, age: 1, cheek: .3 }, blush: .6, browW: 1.5, brow: '#d8d4cc' },
  shear: { skin: '#26383c', hairC: '#333', hair: 'helmet', noHead: true, coat: '#33474a', coat2: '#26383c', glove: '#5b4334', trousers: '#26302f', boots: '#2a2422', belt: '#4a3526', trim: '#1c2a2c', button: '#a8763e', hem: .24, flare: .13, girth: 1.18, scale: 1.24 }
};

/* the captain from underneath, once her mother has seen to her */
DEF.nell = Object.assign({}, DEF.captain, { scarf: '#c23f2c' });

/* ---------- poses: joint angles in radians, on top of standing at ease ---------- */
const BASE = { armL: [.04, 0, .055], armR: [.04, 0, -.055], foreL: [-.22, 0, 0], foreR: [-.22, 0, 0], handL: [0, 0, -.05], handR: [0, 0, .05], legL: [0, 0, .03], legR: [0, 0, -.03] };
const POSE = {
  idle: {}, hips: { armL: [.35, 0, .75], foreL: [-1.1, 0, -1.25], armR: [.35, 0, -.75], foreR: [-1.1, 0, 1.25] },
  fold: { armL: [-.55, 0, .1], foreL: [-1.1, 0, -1.15], armR: [-.55, 0, -.1], foreR: [-1.2, 0, 1.15], spine: [-.04, 0, 0] },
  reach: { armR: [-1.25, 0, -.1], foreR: [-.35, 0, 0], spine: [.12, .12, 0], armL: [-.1, 0, .15] }, reachUp: { armR: [-2.3, 0, -.15], foreR: [-.35, 0, 0], armL: [-1.9, 0, .1], foreL: [-.8, 0, 0], spine: [-.08, 0, 0] },
  work: { armR: [-.95, 0, .12], foreR: [-.9, 0, .25], armL: [-.85, 0, -.12], foreL: [-1, 0, -.25], spine: [.28, 0, 0], head: [.25, 0, 0] },
  hold: { armR: [-.5, 0, -.05], foreR: [-1.25, 0, .15] }, pole: { armR: [-.75, 0, -.25], foreR: [-.75, 0, .1] }, holdBoth: { armR: [-.55, 0, .05], foreR: [-1.05, 0, .3], armL: [-.55, 0, -.05], foreL: [-1.05, 0, -.3] },
  pipe: { armR: [-.75, 0, .12], foreR: [-2.0, 0, .5], armL: [-.35, 0, .05], foreL: [-1.25, 0, -1.1] },
  sit: { drop: -.44, legL: [-1.52, 0, .06], legR: [-1.52, 0, -.06], shinL: [1.5, 0, 0], shinR: [1.42, 0, 0], armL: [-.5, 0, .05], foreL: [-.75, 0, -.35], armR: [-.5, 0, -.05], foreR: [-.75, 0, .35], spine: [.16, 0, 0], head: [.08, 0, 0] },
  play: { drop: -.44, legL: [-1.52, 0, .06], legR: [-1.4, 0, -.06], shinL: [1.5, 0, 0], shinR: [1.2, 0, 0], armL: [-.7, 0, .02], foreL: [-.95, 0, -.05], armR: [-.85, 0, -.02], foreR: [-.75, 0, .05], spine: [.1, 0, 0] }, play2: { drop: -.44, legL: [-1.4, 0, .06], legR: [-1.52, 0, -.06], shinL: [1.2, 0, 0], shinR: [1.5, 0, 0], armL: [-.9, 0, .12], foreL: [-.68, 0, .1], armR: [-.66, 0, -.12], foreR: [-1.0, 0, -.1], spine: [.16, 0, .03] },
  poised: { drop: -.44, legL: [-1.52, 0, .06], legR: [-1.52, 0, -.06], shinL: [1.5, 0, 0], shinR: [1.42, 0, 0], armL: [-1.1, 0, .05], foreL: [-.6, 0, 0], armR: [-1.1, 0, -.05], foreR: [-.6, 0, 0], head: [.15, 0, 0] },
  sketch: { drop: -.44, legL: [-1.52, 0, .06], legR: [-1.52, 0, -.06], shinL: [1.5, 0, 0], shinR: [1.42, 0, 0], armL: [-.5, 0, -.1], foreL: [-1.3, 0, -.4], armR: [-.62, 0, .1], foreR: [-1.05, 0, .35], spine: [.24, 0, 0], head: [.3, 0, 0] },
  blow: { armR: [-1.05, 0, .1], foreR: [-1.55, 0, .3], armL: [-1.1, 0, -.05], foreL: [-.75, 0, -.2], spine: [.08, 0, 0], head: [.12, 0, 0] },
  kneel: { drop: -.44, legL: [-1.5, 0, .05], shinL: [1.55, 0, 0], legR: [.05, 0, -.05], shinR: [1.62, 0, 0], footR: [.5, 0, 0], spine: [.2, 0, 0] },
  water: { drop: -.44, legL: [-1.5, 0, .1], shinL: [1.55, 0, 0], legR: [.05, 0, -.05], shinR: [1.62, 0, 0], footR: [.5, 0, 0], hips: [.25, 0, 0], spine: [.45, 0, 0], chest: [.15, 0, 0], head: [.1, 0, 0], armR: [-1.05, 0, 0], foreR: [-.15, 0, 0], armL: [-.7, 0, .15], foreL: [-.6, 0, 0] },
  shears: { armR: [-1.15, 0, .15], foreR: [-.7, 0, .2], armL: [-1.1, 0, -.15], foreL: [-.75, 0, -.2] }, point: { armR: [-1.45, 0, -.12], foreR: [-.08, 0, 0] }, pointL: { armL: [-1.45, 0, .12], foreL: [-.08, 0, 0] },
  shrug: { armL: [-.2, 0, .35], foreL: [-1.3, 0, .6], armR: [-.2, 0, -.35], foreR: [-1.3, 0, -.6], head: [0, 0, .12] }, think: { armR: [-.75, 0, .2], foreR: [-2.1, 0, .35], armL: [-.4, 0, 0], foreL: [-1.3, 0, -1.1], head: [.08, .1, .05] },
  wave: { armR: [-2.5, 0, -.35], foreR: [-.5, 0, -.2] }, hush: { armR: [-.4, -.1, .3], foreR: [-2.4, 0, .65], head: [.03, 0, 0] }, handL: { armL: [-1.3, 0, .1], foreL: [-.25, 0, 0], spine: [.08, 0, 0] },
  talk1: { armR: [-.45, 0, -.12], foreR: [-1.25, 0, -.35] }, talk2: { armL: [-.4, 0, .12], foreL: [-1.2, 0, .35] }, talk3: { armR: [-.5, 0, -.1], foreR: [-1.1, 0, -.2], armL: [-.45, 0, .1], foreL: [-1.05, 0, .2] }, talk4: { head: [.05, 0, .1], spine: [.05, .08, 0] }, stiff: { armL: [0, 0, .03], armR: [0, 0, -.03] }, lift: { armR: [-1.9, 0, -.15], foreR: [-.35, 0, 0], head: [-.25, 0, 0] }
};
const FACE = { calm: [0, 0, 0], worry: [.32, .004, 0], angry: [-.34, -.006, 0], glad: [.08, .006, 1], sly: [-.12, .004, 1], sad: [.4, 0, -1], wow: [.12, .014, 0] };

const _v = new T.Vector3();
S.geoCache = new Map();
S.Person = class {
  constructor(id, o = {}) {
    const d = this.def = DEF[id]; this.id = id; this.key = o.key || id;
    let g = S.geoCache.get(id);
    if (!g) {
      const k = new Skin(id.length * 17 + 3); buildBody(k, d); if (d.noHead) k.on('head', () => HAIR.helmet(k)); else { buildHead(k, d); k.on('head', () => HAIR[d.hair](k, d.hairC)); }
      g = k.mesh(null).geometry; g.setAttribute('skinIndex', new T.BufferAttribute(new Uint16Array(k.SI), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Float32Array(k.SW), 4)); g.boundingSphere = new T.Sphere(new T.Vector3(0, .9, 0), 1.6); S.geoCache.set(id, g);
    }
    const B = this.b = {}, list = []; for (const n of NAMES) { const q = BONES[n], b = new T.Bone(); b.name = n; if (q[0]) { const p = BONES[q[0]]; b.position.set(q[1] - p[1], q[2] - p[2], q[3] - p[3]); B[q[0]].add(b); } else b.position.set(q[1], q[2], q[3]); B[n] = b; list.push(b); }
    if (d.headK) B.head.scale.setScalar(d.headK);
    this.mat = S.mat({ soft: .22, paint: .5, scale: 1.5, rim: .55, wob: .22, fade: !!o.fade, own: true });
    const m = this.mesh = new T.SkinnedMesh(g, this.mat); m.add(B.hips); m.updateMatrixWorld(true); m.bind(new T.Skeleton(list)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    this.g = new T.Group(); this.g.add(m); const sc = this.sc = d.scale || 1; this.g.scale.setScalar(sc);
    this.pos = this.g.position; this.ry = 0; this.vry = 0; this.cur = {}; for (const n of NAMES) this.cur[n] = [0, 0, 0]; this.drop = 0;
    this.pose = o.pose || 'idle'; this.rest = this.pose; this.face = 'calm'; this.fc = [0, 0, 0]; this.ph = 0; this.v = 0; this.path = null; this.talking = false; this.mouth = 0; this.t = Math.random() * 9; this.bl = 2; this.look = null; this.lk = [0, 0]; this.gest = null; this.gt = 0; this.frozen = false; this.speedK = 1;
    this.props = {};
  }
  place(x, z, ry, y) { this.pos.x = x; this.pos.z = z; if (y !== undefined) this.pos.y = y; if (ry !== undefined) { this.ry = ry; this.g.rotation.y = ry; } this.path = null; return this; }
  eye(out = new T.Vector3()) { this.b.head.updateWorldMatrix(true, false); return out.set(0, .09, 0).applyMatrix4(this.b.head.matrixWorld); }
  layer(n) { this.g.traverse(q => q.layers.set(n)); return this; }
  hold(name, mesh, bone = 'handR') { this.drop1(name); if (mesh) { mesh.traverse(q => { q.layers.mask = this.mesh.layers.mask; q.castShadow = true; }); this.b[bone].add(mesh); this.props[name] = mesh; } }
  drop1(name) { const p = this.props[name]; if (p) { p.parent.remove(p); delete this.props[name]; } }
  turn(a) { this.ry = a; } faceTo(x, z, cheat = 0) { let a = Math.atan2(x - this.pos.x, z - this.pos.z); if (cheat) a += S.wrap(0 - a) * cheat; this.ry = a; }
  update(dt) {
    if (this.frozen) return;
    this.t += dt; const t = this.t, tgt = {}; let sp = 0;
    /* walking along a path */
    if (this.path) {
      const p = this.path[0], dx = p[0] - this.pos.x, dz = p[1] - this.pos.z, l = Math.hypot(dx, dz); sp = (this.run ? 3.7 : 2.0) * this.speedK; const last = this.path.length === 1;
      if (last) sp *= clamp(l / .35, .35, 1); const st = sp * dt; if (l > .02) this.ry = Math.atan2(dx, dz);
      if (l <= st + .01) { this.pos.x = p[0]; this.pos.z = p[1]; this.path.shift(); if (!this.path.length) { this.path = null; const f = this.done; this.done = null; f && f(true); } } else { this.pos.x += dx / l * st; this.pos.z += dz / l * st; }
    }
    this.v = damp(this.v, sp, 10, dt); this.g.rotation.y = S.dampAngle(this.g.rotation.y, this.ry, this.path ? 11 : 7, dt);
    const w = clamp(this.v / 1.6), r = clamp((this.v - 2.2) / 1.4); this.ph += dt * this.v * (4.3 - r * .9) / this.sc;
    /* targets: base + pose + gesture */
    if (this.talking) { this.gt -= dt; if (this.gt <= 0) { this.gt = 1.1 + Math.random() * 1.6; this.gest = Math.random() < .3 ? null : 'talk' + (1 + Math.floor(Math.random() * 4)); } } else this.gest = null;
    const po = POSE[this.v > .4 && this.pose !== 'pole' ? 'idle' : this.pose] || {}, armsBusy = !!(po.armR || po.armL), ge = this.gest && (!armsBusy || this.gest === 'talk4') ? POSE[this.gest] : null;
    for (const n of NAMES) { const a = BASE[n] || [0, 0, 0], p = po[n], q = ge && ge[n]; tgt[n] = [(q || p || a)[0], (q || p || a)[1], (q || p || a)[2]]; }
    let drop = po.drop || 0;
    /* the walk */
    if (w > .01) { const s = Math.sin(this.ph), c = Math.cos(this.ph), A = (.5 + r * .25) * w; const add = (n, i, v) => tgt[n][i] += v; add('legL', 0, -s * A); add('legR', 0, s * A); add('shinL', 0, w * (.18 + (.55 + r * .5) * Math.max(0, c))); add('shinR', 0, w * (.18 + (.55 + r * .5) * Math.max(0, -c))); add('footL', 0, -s * .2 * w); add('footR', 0, s * .2 * w);
      if (this.pose !== 'pole') { add('armR', 0, -s * .45 * w * (1 + r * .5)); add('foreR', 0, -r * .9 * w); } add('armL', 0, s * .45 * w * (1 + r * .5)); add('foreL', 0, -r * .9 * w); add('hips', 1, s * .07 * w); add('spine', 1, -s * .13 * w); add('spine', 0, .05 * w + r * .14); drop += (Math.abs(c) - .6) * .028 * w; add('hips', 2, c * .025 * w);
      if (this.onStep) { const q = Math.floor(this.ph / Math.PI + .5); if (q !== this.stepN) { if (this.stepN !== undefined && w > .4) this.onStep(this); this.stepN = q; } } }
    /* breathing and small shifts */
    const br = Math.sin(t * 1.7); tgt.chest[0] += br * .014; tgt.spine[0] += Math.sin(t * .6) * .012 * (1 - w); tgt.spine[2] += Math.sin(t * .37) * .014 * (1 - w); tgt.armL[2] += br * .012; tgt.armR[2] -= br * .012; tgt.head[2] += Math.sin(t * .5) * .02;
    if (this.talking) { tgt.head[0] += Math.sin(t * 5.1) * .035 + Math.sin(t * 2.3) * .03; tgt.head[1] += Math.sin(t * 1.9) * .05; }
    /* looking */
    let ly = 0, lx = 0; if (this.look) { const L = this.look.eye ? this.look.eye(_v) : _v.set(...this.look); const flip = this.g.parent && this.g.parent.scale.x < 0 ? -1 : 1; const dx = (this.look.eye ? L.x * flip : L.x) - this.pos.x, dz = L.z - this.pos.z, dy = L.y - (this.pos.y + 1.55 * this.sc + this.drop); ly = clamp(S.wrap(Math.atan2(dx, dz) - this.g.rotation.y), -1.15, 1.15); lx = clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -.6, .8); if (Math.abs(S.wrap(Math.atan2(dx, dz) - this.g.rotation.y)) > 2.2) { ly = 0; lx = 0; } if (this.g.scale.x < 0) ly = -ly; }
    this.lk[0] = damp(this.lk[0], ly, 5, dt); this.lk[1] = damp(this.lk[1], lx, 5, dt); tgt.head[1] += this.lk[0] * .65; tgt.neck[1] += this.lk[0] * .3; tgt.head[0] += this.lk[1] * .75;
    const K = this.snap ? 1e3 : 9; for (const n of NAMES) { const c = this.cur[n], q = tgt[n]; for (let i = 0; i < 3; i++) c[i] = damp(c[i], q[i], n[0] === 'l' || n[0] === 's' && n !== 'spine' || n[0] === 'f' && n !== 'foreL' && n !== 'foreR' ? K * 2 : K, dt); }
    this.drop = damp(this.drop, drop, K, dt); this.snap = false;
    /* face */
    this.bl -= dt; let lid = 1; if (this.bl < .16) { lid = Math.abs(this.bl - .08) / .08; if (this.bl <= 0) this.bl = 1.6 + Math.random() * 3.6; } if (this.shut) lid = .08;
    const f = FACE[this.face] || FACE.calm; for (let i = 0; i < 3; i++) this.fc[i] = damp(this.fc[i], f[i], 8, dt);
    const mt = this.talking ? Math.max(0, .25 + Math.sin(t * 17) * .5 + Math.sin(t * 11.3) * .45) : 0; this.mouth = damp(this.mouth, mt, 22, dt); this.lid = clamp(lid, .08, 1) * (this.face === 'wow' ? 1.15 : this.face === 'glad' ? .86 : this.face === 'angry' || this.face === 'sly' ? .8 : 1);
    this.apply();
  }
  apply() {
    const B = this.b; for (const n of NAMES) B[n].rotation.set(...this.cur[n]); B.hips.position.y = .92 + this.drop;
    B.eyeL.scale.y = B.eyeR.scale.y = this.lid; B.browL.rotation.z = -this.fc[0]; B.browR.rotation.z = this.fc[0]; B.browL.position.y = B.browR.position.y = 1.606 - 1.47 + this.fc[1];
    B.mouth.scale.set(1 + this.fc[2] * .18 - this.mouth * .22, 1 + this.mouth * 3.4, 1); B.mouth.position.y = 1.497 - 1.47 - this.mouth * .004;
  }
  /* for reflections that lag: a snapshot of the whole pose, and playing one back */
  snapshot() { const a = [this.pos.x, this.pos.y, this.pos.z, this.g.rotation.y, this.drop, this.lid || 1, this.mouth, ...this.fc]; for (const n of NAMES) a.push(...this.cur[n]); return a; }
  restore(a) { this.pos.set(a[0], a[1], a[2]); this.g.rotation.y = a[3]; this.drop = a[4]; this.lid = a[5]; this.mouth = a[6]; this.fc = [a[7], a[8], a[9]]; let i = 10; for (const n of NAMES) { this.cur[n][0] = a[i++]; this.cur[n][1] = a[i++]; this.cur[n][2] = a[i++]; } this.apply(); }
};

/* ---------- Bilge, a cat ---------- */
const CB = { hips: [null, 0, .1, 0], chest: ['hips', 0, .2, .03], head: ['chest', 0, .34, .07], tail1: ['hips', 0, .05, -.1], tail2: ['tail1', .09, .03, -.16], tail3: ['tail2', .18, .035, -.1], eyeL: ['head', .03, .372, .13], eyeR: ['head', -.03, .372, .13], mouth: ['head', 0, .333, .145], earL: ['head', .045, .42, .06], earR: ['head', -.045, .42, .06] };
S.Cat = class {
  constructor(o = {}) {
    let g = S.geoCache.get('cat'); const names = Object.keys(CB);
    if (!g) {
      const k = new Skin(5); k.ix = {}; names.forEach((n, i) => k.ix[n] = i); const bk = '#25222a', wh = '#e9e2d4';
      k.on((x, y) => [['hips', 1 - smooth(.12, .24, y)], ['chest', smooth(.12, .24, y)]], () => {
        k.loft([[.005, .1, .125, 0, -.02], [.05, .115, .14, 0, -.02], [.12, .105, .125, 0, -.012], [.2, .078, .09, 0, .01], [.27, .062, .068, 0, .035], [.33, .05, .052, 0, .052]], bk, { seg: 18, v: 0, g: .85, capB: true });
        k.ball(0, .235, .068, .052, wh, { s: [.85, 1.35, .75], v: 0 }); for (const s of [-1, 1]) { k.lock([[s * .036, .22, .07], [s * .036, .1, .098], [s * .036, .02, .105]], .028, .02, bk, { v: 0 }); k.ball(s * .036, .016, .118, .024, wh, { s: [1, .7, 1.35], v: 0 }); k.ball(s * .09, .055, .02, .062, bk, { s: [.7, 1, 1.35], v: 0 }); k.ball(s * .088, .014, .085, .022, wh, { s: [1, .7, 1.5], v: 0 }); }
      });
      k.on('head', () => { k.ball(0, .372, .075, .074, bk, { s: [1.08, .94, .95], seg: 16, hs: 12, v: 0 }); k.ball(0, .343, .13, .03, wh, { s: [1.25, .8, .85], v: 0 }); k.ball(0, .356, .155, .0085, '#c9807a', { s: [1.2, .8, .8], v: 0 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.lock([[s * .03, .347 - i * .004, .147], [s * .1, .352 - i * .014 + .008, .135]], .0013, .0006, '#f5f0e4', { v: 0 }); });
      for (const [s, b] of [[1, 'eyeL'], [-1, 'eyeR']]) k.on(b, () => { k.ball(s * .03, .374, .134, .0155, '#d8c83c', { s: [1, 1, .55], v: 0, g: 1 }); k.ball(s * .03, .374, .142, .0095, '#14120f', { s: [.5, 1.25, .4], v: 0, g: 1 }); k.ball(s * .03 + .004, .379, .1455, .003, '#fff', { v: 0, g: 1 }); });
      for (const [s, b] of [[1, 'earL'], [-1, 'earR']]) k.on(b, () => { k.cyl(s * .045, .425, .065, .031, .003, .058, bk, { seg: 6, rz: -s * .22, s: [1, 1, .6], v: 0 }); k.cyl(s * .045, .427, .073, .02, .002, .044, '#8f5d5c', { seg: 5, rz: -s * .22, s: [1, 1, .5], v: 0 }); });
      k.on('mouth', () => k.ball(0, .334, .148, .012, '#5a2f30', { s: [1.1, .25, .5], v: 0 }));
      k.on((x, y, z) => { const t = clamp((x + .01) / .2); return [['tail1', 1 - smooth(.1, .45, t)], ['tail2', smooth(.1, .45, t) * (1 - smooth(.55, .85, t))], ['tail3', smooth(.55, .85, t)]]; }, () => { k.lock([[0, .04, -.1], [.09, .028, -.16], [.18, .03, -.11], [.2, .035, .0], [.17, .035, .06]], .022, .016, bk, { seg: 14, v: 0 }); });
      g = k.mesh(null).geometry; g.setAttribute('skinIndex', new T.BufferAttribute(new Uint16Array(k.SI), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Float32Array(k.SW), 4)); g.boundingSphere = new T.Sphere(new T.Vector3(0, .2, 0), .6); S.geoCache.set('cat', g);
    }
    const B = this.b = {}, list = []; for (const n of names) { const q = CB[n], b = new T.Bone(); if (q[0]) { const p = CB[q[0]]; b.position.set(q[1] - p[1], q[2] - p[2], q[3] - p[3]); B[q[0]].add(b); } else b.position.set(q[1], q[2], q[3]); B[n] = b; list.push(b); }
    this.mat = S.mat({ soft: .15, paint: .4, scale: 2.5, rim: 1.3, wob: .2, own: true }); const m = this.mesh = new T.SkinnedMesh(g, this.mat); m.add(B.hips); m.updateMatrixWorld(true); m.bind(new T.Skeleton(list)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    this.g = new T.Group(); this.g.add(m); this.sc = o.scale || 1.5; this.g.scale.setScalar(this.sc); this.pos = this.g.position; this.ry = 0; this.t = 3; this.bl = 2; this.key = 'bilge'; this.lk = 0; this.mo = 0; this.def = {}; this.cur = {};
  }
  place(x, z, ry, y) { this.pos.x = x; this.pos.z = z; if (y !== undefined) this.pos.y = y; if (ry !== undefined) { this.ry = ry; this.g.rotation.y = ry; } return this; }
  layer(n) { this.g.traverse(q => q.layers.set(n)); return this; } faceTo() {}
  eye(out = new T.Vector3()) { this.b.head.updateWorldMatrix(true, false); return out.set(0, .03, .06).applyMatrix4(this.b.head.matrixWorld); }
  update(dt) {
    this.t += dt; const t = this.t, B = this.b; let ly = 0; if (this.look) { const L = this.look.eye(_v); const flip = this.g.parent && this.g.parent.scale.x < 0 ? -1 : 1; ly = clamp(S.wrap(Math.atan2(L.x * flip - this.pos.x, L.z - this.pos.z) - this.g.rotation.y), -1.2, 1.2); }
    this.lk = damp(this.lk, ly, 4, dt); this.g.rotation.y = S.dampAngle(this.g.rotation.y, this.ry, 6, dt); B.head.rotation.set((this.look ? -.3 : 0) + Math.sin(t * .7) * .04 + (this.talking ? Math.sin(t * 4) * .05 : 0), this.lk + Math.sin(t * .43) * .12, Math.sin(t * .9) * .05);
    B.tail1.rotation.y = Math.sin(t * .8) * .12; B.tail2.rotation.y = Math.sin(t * 1.1 + 1) * .25; B.tail3.rotation.set(0, Math.sin(t * 1.6 + 2) * .4, Math.max(0, Math.sin(t * .9)) * .5); B.earR.rotation.z = Math.max(0, Math.sin(t * 1.3) - .93) * 5; B.chest.scale.setScalar(1 + Math.sin(t * 2) * .012);
    this.bl -= dt; let lid = 1; if (this.bl < .3) { lid = Math.abs(this.bl - .15) / .15; if (this.bl <= 0) this.bl = 2 + Math.random() * 5; } B.eyeL.scale.y = B.eyeR.scale.y = clamp(lid, .08, 1); this.mo = damp(this.mo, this.talking ? Math.max(0, .3 + Math.sin(t * 15) * .6) : 0, 20, dt); B.mouth.scale.y = 1 + this.mo * 4;
  }
};
}
