'use strict';
/* The modelling kit: hundreds of small hand-shaped pieces are merged into one mesh with painted vertex colours,
   so a detailed set still costs a phone only a few draw calls. */
{
const S = window.SG, T = THREE;
const v3 = (x, y, z) => new T.Vector3(x, y, z);
const col = new Map();
const lin = h => { let c = col.get(h); if (!c) col.set(h, c = new T.Color(h)); return c; };
const _m = new T.Matrix4(), _e = new T.Euler(), _q = new T.Quaternion(), _s = v3(1, 1, 1), _p = v3(), _n = v3(), _nm = new T.Matrix3();

S.Kit = class {
  constructor(seed = 1) { this.P = []; this.N = []; this.C = []; this.I = []; this.r = S.rng(seed); this.st = [new T.Matrix4()]; }
  get top() { return this.st[this.st.length - 1]; }
  /* run fn with everything it draws moved, turned and scaled */
  at(x, y, z, ry, fn, sc = 1, rx = 0, rz = 0) {
    const m = new T.Matrix4().compose(v3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), typeof sc === 'number' ? v3(sc, sc, sc) : v3(...sc));
    this.st.push(this.top.clone().multiply(m)); fn(this); this.st.pop(); return this;
  }
  pick(a) { return a[Math.floor(this.r() * a.length)]; }
  rnd(a, b) { return a + this.r() * (b - a); }
  /* o.g: brightness at the bottom of the piece, o.v: random brightness, o.top: colour of upward faces */
  raw(pos, nor, idx, color, m, o = {}) {
    if (Array.isArray(color)) color = this.pick(color);
    const M = _m.multiplyMatrices(this.top, m); _nm.getNormalMatrix(M);
    const base = this.P.length / 3, v = 1 + (this.r() - 0.5) * 2 * (o.v === undefined ? 0.09 : o.v), c = lin(color), hot = (this.r() - 0.5) * 0.08;
    const tc = o.top && lin(o.top), g = o.g === undefined ? 0.72 : o.g;
    let lo = 1e9, hi = -1e9; for (let i = 1; i < pos.length; i += 3) { if (pos[i] < lo) lo = pos[i]; if (pos[i] > hi) hi = pos[i]; }
    const h = hi - lo || 1, flip = M.determinant() < 0;
    for (let i = 0; i < pos.length; i += 3) {
      _p.set(pos[i], pos[i + 1], pos[i + 2]).applyMatrix4(M); this.P.push(_p.x, _p.y, _p.z);
      _n.set(nor[i], nor[i + 1], nor[i + 2]).applyMatrix3(_nm).normalize(); this.N.push(_n.x, _n.y, _n.z);
      const k = v * (g + (1 - g) * S.clamp((pos[i + 1] - lo) / h)), q = tc && nor[i + 1] > 0.6 ? tc : c;
      this.C.push(q.r * k * (1 + hot), q.g * k, q.b * k * (1 - hot));
    }
    for (let i = 0; i < idx.length; i += 3) this.I.push(base + idx[i], base + idx[i + (flip ? 2 : 1)], base + idx[i + (flip ? 1 : 2)]);
    return this;
  }
  geo(g, x, y, z, color, o = {}) {
    _e.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); const m = new T.Matrix4().compose(v3(x, y, z), _q.setFromEuler(_e), o.s ? v3(...o.s) : _s);
    const p = Array.from(g.attributes.position.array); let n = g.attributes.normal.array;
    if (o.j) { const q = new Map(); for (let i = 0; i < p.length; i += 3) { const k = p[i].toFixed(3) + p[i + 1].toFixed(3) + p[i + 2].toFixed(3); let d = q.get(k); if (!d) q.set(k, d = [(this.r() - 0.5) * o.j, (this.r() - 0.5) * o.j, (this.r() - 0.5) * o.j]); p[i] += d[0]; p[i + 1] += d[1]; p[i + 2] += d[2]; } }
    const idx = g.index ? g.index.array : Array.from({ length: p.length / 3 }, (_, i) => i);
    this.raw(p, n, idx, color, m, o); g.dispose(); return this;
  }
  /* a box standing on y, with worn (chamfered) edges */
  box(x, y, z, w, h, d, color, o = {}) {
    const c = Math.min(o.c === undefined ? 0.02 : o.c, w * 0.3, h * 0.3, d * 0.3), H = [w / 2, h / 2, d / 2], pos = [], nor = [], idx = [], j = o.j === undefined ? Math.min(0.012, h * 0.06) : o.j;
    const V = {}; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const e of [-1, 1]) {
      const dx = (this.r() - 0.5) * j * 2, dy = (this.r() - 0.5) * j * 2, dz = (this.r() - 0.5) * j * 2, tp = b > 0 && o.taper ? o.taper : 1;
      for (let ax = 0; ax < 3; ax++) V[[a, b, e, ax]] = [a * (H[0] - (ax === 0 ? 0 : c)) * tp + dx, b * (H[1] - (ax === 1 ? 0 : c)) + dy, e * (H[2] - (ax === 2 ? 0 : c)) * tp + dz];
    }
    const face = q => {
      const A = q[0], B = q[1], D = q[2], ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], wx = D[0] - A[0], wy = D[1] - A[1], wz = D[2] - A[2];
      let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const cx = q.reduce((s, p) => s + p[0], 0), cy = q.reduce((s, p) => s + p[1], 0), cz = q.reduce((s, p) => s + p[2], 0), out = nx * cx + ny * cy + nz * cz > 0 ? 1 : -1, b = pos.length / 3;
      for (const p of q) { pos.push(...p); nor.push(nx * out, ny * out, nz * out); }
      if (out > 0) idx.push(b, b + 1, b + 2); else idx.push(b, b + 2, b + 1);
      if (q.length > 3) { if (out > 0) idx.push(b, b + 2, b + 3); else idx.push(b, b + 3, b + 2); }
    };
    const K = (s, ax) => V[[s[0], s[1], s[2], ax]];
    for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) { const u = (ax + 1) % 3, w2 = (ax + 2) % 3, f = (a, b) => { const q = [0, 0, 0]; q[ax] = s; q[u] = a; q[w2] = b; return K(q, ax); }; face([f(-1, -1), f(1, -1), f(1, 1), f(-1, 1)]); }
    if (c > 0.004 && !o.lite) {
      for (const [a, b] of [[0, 1], [1, 2], [0, 2]]) for (const sa of [-1, 1]) for (const sb of [-1, 1]) { const e = 3 - a - b, f = (se, ax) => { const q = [0, 0, 0]; q[a] = sa; q[b] = sb; q[e] = se; return K(q, ax); }; face([f(-1, a), f(1, a), f(1, b), f(-1, b)]); }
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const e of [-1, 1]) face([K([a, b, e], 0), K([a, b, e], 1), K([a, b, e], 2)]);
    }
    const m = new T.Matrix4().compose(v3(x, y + h / 2, z), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), v3(1, 1, 1));
    return this.raw(pos, nor, idx, color, m, o);
  }
  cyl(x, y, z, r1, r2, h, color, o = {}) { const g = new T.CylinderGeometry(r2, r1, h, o.seg || 10, o.hs || 1, !!o.open); return this.geo(g, x, y + (o.mid ? 0 : h / 2), z, color, o); }
  ball(x, y, z, r, color, o = {}) { return this.geo(new T.SphereGeometry(r, o.seg || 12, o.hs || 8), x, y, z, color, o); }
  ring(x, y, z, r, t, color, o = {}) { return this.geo(new T.TorusGeometry(r, t, o.ts || 6, o.seg || 18, o.arc || Math.PI * 2), x, y, z, color, o); }
  tube(pts, r, color, o = {}) { const c = new T.CatmullRomCurve3(pts.map(p => v3(...p)), !!o.closed, 'catmullrom', o.tension === undefined ? 0.5 : o.tension); return this.geo(new T.TubeGeometry(c, o.seg || pts.length * 5, r, o.rs || 6, !!o.closed), 0, 0, 0, color, Object.assign({ g: 0.95 }, o)); }
  lathe(x, y, z, prof, color, o = {}) { return this.geo(new T.LatheGeometry(prof.map(p => new T.Vector2(p[0], p[1])), o.seg || 14, o.a0 || 0, o.arc || Math.PI * 2), x, y, z, color, o); }
  /* a shape in the xy plane pushed out along z */
  shape(x, y, z, pts, depth, color, o = {}) { const s = pts instanceof T.Shape ? pts : new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))); return this.geo(new T.ExtrudeGeometry(s, { depth, bevelEnabled: !!o.bevel, bevelSize: o.bevel || 0, bevelThickness: o.bevel || 0, bevelSegments: 1, curveSegments: o.curve || 8 }), x, y, z, color, o); }
  /* a flat arch-headed panel */
  arch(x, y, z, w, h, depth, color, o = {}) {
    const s = new T.Shape(), r = w / 2, k = o.point || 0, t = h - r * (1 + k * 0.5); s.moveTo(-r, 0); s.lineTo(-r, t);
    if (k) { s.quadraticCurveTo(-r, t + r * 0.75, 0, h); s.quadraticCurveTo(r, t + r * 0.75, r, t); } else s.absarc(0, t, r, Math.PI, 0, true);
    s.lineTo(r, 0); s.lineTo(-r, 0); return this.shape(x, y, z, s, depth, color, o);
  }
  /* an arch-headed frame around that panel */
  archFrame(x, y, z, w, h, t, depth, color, o = {}) {
    const mk = (r, hh, k) => { const p = [], tt = hh - r * (1 + k * 0.5); p.push([-r, 0], [-r, tt]); for (let i = 1; i < 10; i++) { const a = i / 10; if (k) { const u = a < 0.5 ? a * 2 : (a - 0.5) * 2, q = a < 0.5 ? [[-r, tt], [-r, tt + r * 0.75], [0, hh]] : [[0, hh], [r, tt + r * 0.75], [r, tt]]; p.push([(1 - u) ** 2 * q[0][0] + 2 * u * (1 - u) * q[1][0] + u * u * q[2][0], (1 - u) ** 2 * q[0][1] + 2 * u * (1 - u) * q[1][1] + u * u * q[2][1]]); } else p.push([-Math.cos(a * Math.PI) * r, tt + Math.sin(a * Math.PI) * r]); } p.push([r, tt], [r, 0]); return p; };
    const k = o.point || 0, a = mk(w / 2 + t, h + t, k), b = mk(w / 2, h, k); return this.shape(x, y, z, [...a, ...b.reverse()], depth, color, o);
  }
  /* a rope that sags between two points */
  rope(a, b, sag, r, color) { const p = []; for (let i = 0; i <= 6; i++) { const t = i / 6; p.push([S.lerp(a[0], b[0], t), S.lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * sag, S.lerp(a[2], b[2], t)]); } return this.tube(p, r, color); }
  mesh(mat, o = {}) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(this.N), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(this.C), 3));
    g.setIndex(this.P.length / 3 > 65535 ? new T.BufferAttribute(new Uint32Array(this.I), 1) : new T.BufferAttribute(new Uint16Array(this.I), 1));
    const m = new T.Mesh(g, mat || S.mat()); m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false; return m;
  }
};

/* ---------- signs ---------- */
S.sign = (w, h, draw, o = {}) => {
  const px = o.px || 256, c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w);
  draw(c.getContext('2d'), c.width, c.height); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), S.mat({ map: t, paint: 0.5, soft: 0.25, emit: o.emit || 0, side: o.side || T.FrontSide, alpha: o.alpha ? 0.999 : 1 })); m.receiveShadow = true; return m;
};
S.lettering = (text, fg, bg, o = {}) => (g, w, h) => {
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); const r = S.rng(text.length); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,240,210'},${r() * 0.07})`; g.fillRect(r() * w, r() * h, r() * w * 0.4, 1 + r() * h * 0.06); } }
  if (o.border) { g.strokeStyle = o.border; g.lineWidth = h * 0.04; g.strokeRect(h * 0.07, h * 0.07, w - h * 0.14, h - h * 0.14); }
  const L = text.split('\n'); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let s = h / L.length * (o.size || 0.72); g.font = `600 ${s}px "Grenze Gotisch", Georgia, serif`; const mw = Math.max(...L.map(l => g.measureText(l).width)); if (mw > w * 0.9) { s *= w * 0.9 / mw; g.font = `600 ${s}px "Grenze Gotisch", Georgia, serif`; }
  L.forEach((l, i) => g.fillText(l, w / 2, h * (i + 0.5) / L.length + s * 0.04));
};

/* ---------- houses ---------- */
/* glow: {dark, a, b} kits for unlit panes, panes lit above only, panes lit below only */
S.house = (K, glow, o) => {
  o = Object.assign({ w: 4, h: 6, d: 4, ry: 0, y: 0, wall: '#a58a76', trim: '#6c5a52', roof: '#6d4444', cols: 3, rows: 3, lit: 0.35, pitch: 1.6, win: [0.55, 0.95], first: 1.0, detail: 2, door: null, seed: 1, stain: true, chimney: 1 }, o);
  const r = S.rng(o.seed * 131 + 7), f = o.d / 2;
  const q = K.r; K.r = r;
  K.at(o.x, o.y, o.z, o.ry, k => {
    const lite = o.detail < 2, here = k.top.clone();
    k.box(0, 0, 0, o.w, o.h, o.d, o.wall, { c: 0.05, g: 0.6, v: 0.04 });
    if (o.stain) k.box(0, -0.2, 0, o.w + 0.05, 0.75, o.d + 0.05, '#3d4a3e', { c: 0.03, g: 0.6 });
    if (!lite) {
      for (let i = 0; i < o.w * o.h * 0.35; i++) { const w = k.rnd(0.25, 0.9), h = k.rnd(0.15, 0.5); k.box(k.rnd(-o.w / 2 + w / 2, o.w / 2 - w / 2), k.rnd(0.6, o.h - h - 0.2), f, w, h, 0.03, o.wall, { v: 0.16, c: 0.01, lite: true, g: 0.9 }); }
      for (const sx of [-1, 1]) for (let y = 0.5; y < o.h - 0.3; y += 0.42) k.box(sx * (o.w / 2 - 0.1), y, f, Math.round(y / 0.42) % 2 ? 0.34 : 0.24, 0.36, 0.1, o.trim, { v: 0.14, c: 0.025 });
      k.box(0, o.h - 0.22, 0, o.w + 0.24, 0.16, o.d + 0.24, o.trim, { c: 0.04 });
    }
    k.box(0, o.h - 0.08, 0, o.w + 0.36, 0.12, o.d + 0.36, o.trim, { c: 0.04 });
    const gx = o.w / (o.cols + 0.35), gy = (o.h - o.first - 0.35) / o.rows, [ww, wh] = o.win;
    for (let j = 0; j < o.rows; j++) for (let i = 0; i < o.cols; i++) {
      const x = (i - (o.cols - 1) / 2) * gx, y = o.first + j * gy + (gy - wh) * 0.45; if (o.skip && o.skip(i, j)) continue;
      const litA = r() < o.lit, litB = r() < 0.9, G = (kit, c, dz = 0) => { kit.st.push(here); kit.box(x, y, f - 0.01 + dz, ww, wh, 0.06, c, { c: 0, v: 0.2, g: 0.8, j: 0, lite: true }); kit.st.pop(); };
      glow.dark && G(glow.dark, '#2b3540'); if (litA) G(glow.a, ['#ffb45e', '#ff9a4a', '#ffc77a'], 0.012); if (litB) G(glow.b, ['#ffd98a', '#ffe6ac', '#ffc774'], 0.012);
      if (lite) { k.box(x, y - 0.08, f + 0.02, ww + 0.14, 0.08, 0.1, o.trim, { c: 0.01, lite: true }); continue; }
      k.box(x, y - 0.1, f + 0.05, ww + 0.26, 0.1, 0.2, o.trim); k.box(x, y + wh, f + 0.03, ww + 0.22, 0.14, 0.14, o.trim);
      k.box(x - ww / 2 - 0.04, y, f + 0.02, 0.08, wh, 0.1, o.trim); k.box(x + ww / 2 + 0.04, y, f + 0.02, 0.08, wh, 0.1, o.trim);
      k.box(x, y, f + 0.02, 0.035, wh, 0.05, '#2f2a2c', { lite: true }); k.box(x, y + wh * 0.55, f + 0.02, ww, 0.035, 0.05, '#2f2a2c', { lite: true });
      if (o.shutter && r() < 0.75) for (const s of [-1, 1]) if (r() < 0.85) k.box(x + s * (ww * 0.78 + 0.02), y - 0.02, f + 0.05, ww * 0.44, wh + 0.04, 0.05, o.shutter, { rz: r() < 0.15 ? s * 0.12 : 0, v: 0.15 });
      if (r() < 0.22) { k.box(x, y - 0.26, f + 0.16, ww + 0.1, 0.17, 0.22, '#7a4a35'); for (let n = 0; n < 7; n++) k.ball(x + k.rnd(-ww / 2, ww / 2), y - 0.06 + r() * 0.08, f + 0.16 + r() * 0.1, k.rnd(0.05, 0.1), ['#5b6f42', '#6d8248', '#a84a4e', '#c9764f'], { seg: 6, hs: 4 }); }
    }
    /* roof */
    if (o.pitch) {
      const W = o.w / 2 + 0.22, D = o.d / 2 + 0.25, P = o.pitch, L = Math.hypot(D, P), a = Math.atan2(P, D);
      if (o.gable) {
        k.shape(0, o.h, f - 0.16, [[-o.w / 2, 0], [o.w / 2, 0], [0, P * 0.96]], 0.14, o.wall, { g: 0.85 });
        const LL = Math.hypot(W, P), aa = Math.atan2(P, W);
        for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const t = (i + 0.5) / 7; k.box(s * W * (1 - t), o.h + P * t - 0.02, 0, LL / 7 * 1.35, 0.07, o.d + 0.4, o.roof, { rz: -s * aa, v: 0.14, c: 0.02, j: 0.02 }); }
      } else {
        const n = lite ? 5 : 8, m = lite ? 1 : Math.round(o.w * 2.6);
        for (const s of [1, -1]) for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; for (let c = 0; c < (s > 0 ? m : 1); c++) { const cw = 2 * W / (s > 0 ? m : 1); if (s > 0 && !lite && r() < (o.ruin || 0)) continue; k.box(-W + cw * (c + 0.5), o.h + P * t - 0.03, s * D * (1 - t), cw * 0.98, 0.07, L / n * 1.35, o.roof, { rx: s * a, v: 0.17, c: 0.018, j: 0.016, lite: m > 1 && lite }); } }
        for (const s of [-1, 1]) k.shape(s * o.w / 2 - (s > 0 ? 0.08 : -0.0), o.h, 0, [[-o.d / 2, 0], [o.d / 2, 0], [0, P * 0.94]], 0.08, o.wall, { ry: Math.PI / 2 });
        k.box(0, o.h + P - 0.04, 0, 2 * W, 0.13, 0.2, o.roof, { g: 0.9 });
      }
    }
    for (let i = 0; i < o.chimney; i++) { const x = k.rnd(-o.w * 0.35, o.w * 0.35); k.box(x, o.h + o.pitch * 0.35, -o.d * 0.12, 0.5, o.pitch * 0.65 + 0.7, 0.42, o.trim, { v: 0.1 }); k.box(x, o.h + o.pitch + 0.62, -o.d * 0.12, 0.6, 0.12, 0.52, o.trim); if (!lite) for (const d of [-0.12, 0.12]) k.cyl(x + d, o.h + o.pitch + 0.72, -o.d * 0.12, 0.08, 0.065, 0.28, '#9a5a42'); }
  });
  K.r = q;
};

/* a street lamp; returns the height of its flame */
S.lampPost = (K, x, y, z, h = 3) => {
  const iron = '#2d3a3a';
  K.lathe(x, y, z, [[0.2, 0], [0.2, 0.1], [0.13, 0.18], [0.11, 0.5], [0.14, 0.55], [0.07, 0.65], [0.05, h * 0.5], [0.075, h * 0.52], [0.05, h * 0.55], [0.045, h - 0.1], [0.12, h - 0.04], [0.02, h]], iron, { seg: 10 });
  K.tube([[x - 0.3, y + h * 0.82, z], [x, y + h * 0.86, z], [x + 0.3, y + h * 0.82, z]], 0.02, iron);
  K.lathe(x, y + h, z, [[0.1, 0], [0.17, 0.03], [0.17, 0.05]], iron, { seg: 6 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; K.tube([[x + Math.cos(a) * 0.16, y + h + 0.04, z + Math.sin(a) * 0.16], [x + Math.cos(a) * 0.23, y + h + 0.46, z + Math.sin(a) * 0.23]], 0.013, iron, { seg: 2, rs: 4 }); }
  K.lathe(x, y + h + 0.45, z, [[0.27, 0], [0.24, 0.05], [0.1, 0.22], [0.05, 0.24], [0.06, 0.3], [0, 0.36]], iron, { seg: 8 });
  return y + h + 0.08;
};
}
