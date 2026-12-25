'use strict';
/* The painterly renderer.
   Every frame is drawn twice: once for the world in the water (the mirror pass) and once for the world above it.
   Layers decide which world an object belongs to:
     0 both worlds   1 above only   2 below only   3 seen only through the saltglass
   Finally a "brush" pass turns the picture into flat dabs of paint and adds glow, rain and grading. */
{
const S = window.SG, T = THREE;
const C = h => new T.Color(h);

/* ---------- brush texture: r fine strokes, g big blotches, b cross strokes, a speckle ---------- */
function makeBrush() {
  const N = 512, out = new Uint8Array(N * N * 4), r = S.rng(77);
  const layer = (count, len, wid, ang, spread, base, amp) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = N;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.fillStyle = `rgb(${base},${base},${base})`; g.fillRect(0, 0, N, N); g.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const x = r() * N, y = r() * N, a = ang + (r() - 0.5) * spread, l = len * (0.5 + r()), w = wid * (0.4 + r());
      const v = Math.round(base + (r() - 0.5) * amp * 2);
      g.strokeStyle = `rgba(${v},${v},${v},${0.25 + r() * 0.5})`; g.lineWidth = w;
      for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) {
        const px = x + ox, py = y + oy;
        if (px < -l || px > N + l || py < -l || py > N + l) continue;
        g.beginPath(); g.moveTo(px - Math.cos(a) * l / 2, py - Math.sin(a) * l / 2);
        g.quadraticCurveTo(px + (r() - 0.5) * 6, py + (r() - 0.5) * 6, px + Math.cos(a) * l / 2, py + Math.sin(a) * l / 2); g.stroke();
      }
    }
    return g.getImageData(0, 0, N, N).data;
  };
  const a = layer(2600, 46, 7, 0.35, 1.1, 128, 95), b = layer(420, 130, 62, 0.9, 3.1, 128, 90),
    c = layer(2200, 40, 8, 1.9, 1.2, 128, 95), d = layer(3000, 5, 4, 0, 6, 128, 110);
  for (let i = 0; i < N * N; i++) { out[i * 4] = a[i * 4]; out[i * 4 + 1] = b[i * 4]; out[i * 4 + 2] = c[i * 4]; out[i * 4 + 3] = d[i * 4]; }
  const t = new T.DataTexture(out, N, N, T.RGBAFormat);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter;
  t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

/* ---------- uniforms shared by every painted surface ---------- */
const U = S.U = {
  uBrush: { value: null }, uTime: { value: 0 },
  uFogA: { value: C('#5d7a84') }, uFogB: { value: C('#5d7a84') }, uFogD: { value: 0.02 }, uFogMax: { value: 1 },
  uRimC: { value: C('#ffffff') }
};
const FOG = `
  float fd = length(vViewPosition);
  float ff = (1. - exp(-pow(fd * uFogD, 1.6))) * uFogMax;
  vec3 fdir = normalize(vWPos - cameraPosition);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(uFogA, uFogB, smoothstep(-.02, .34, fdir.y)), ff);`;

/* ---------- the painted material ---------- */
const cache = new Map();
S.mat = (o = {}) => {
  o = Object.assign({ soft: 1, paint: 1, scale: 0.42, rim: 0.25, emit: 0, side: T.FrontSide, map: null, fade: false, alpha: 1, own: false, wob: 0.5 }, o);
  const key = o.map || o.own ? null : JSON.stringify(o);
  if (key && cache.has(key)) return cache.get(key);
  const m = new T.MeshLambertMaterial({ vertexColors: !o.map, map: o.map, side: o.side, transparent: o.alpha < 1, opacity: o.alpha });
  const own = m.userData.u = {
    uSoft: { value: o.soft }, uPaint: { value: o.paint }, uBS: { value: o.scale }, uRim: { value: o.rim },
    uEmit: { value: o.emit }, uFade: { value: 1 }, uWobN: { value: o.wob }, uTint: { value: C('#ffffff') }, uSalt: { value: 0 }
  };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, own);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos, vBPos, vBNor;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.)).xyz; vBPos = position; vBNor = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWPos, vBPos, vBNor;
        uniform sampler2D uBrush; uniform vec3 uFogA, uFogB, uRimC, uTint; uniform float uSalt;
        uniform float uTime, uFogD, uFogMax, uSoft, uPaint, uBS, uRim, uEmit, uFade, uWobN;
        float b2x2(vec2 a){ a = floor(a); return fract(a.x / 2. + a.y * a.y * .75); }
        float bayer(vec2 a){ return b2x2(.5 * a) * .25 + b2x2(a) + .03; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${o.fade ? 'if (bayer(gl_FragCoord.xy) > uFade) discard;' : ''}
        vec3 an = pow(abs(vBNor), vec3(4.)); an /= max(dot(an, vec3(1.)), 1e-4);
        vec3 bp = vBPos * uBS;
        vec4 br = texture2D(uBrush, bp.zy) * an.x + texture2D(uBrush, bp.xz) * an.y + texture2D(uBrush, bp.xy) * an.z;
        vec4 bl = texture2D(uBrush, bp.xy * .23 + bp.z * .17);
        float b1 = br.r - .5, b2 = bl.g - .5;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80, .83, .84) * (.78 + .5 * dot(diffuseColor.rgb, vec3(.33))), uSalt); diffuseColor.rgb *= uTint * (1. + uPaint * (b1 * .75 + b2 * .55));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.16, 1.01, .82), clamp(b2 * 2.2 + b1, -1., 1.) * .3 * uPaint);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize(normal + (vec3(br.b, br.r, br.g) - .5) * uWobN * uPaint);`)
      .replace('#include <opaque_fragment>', `
        float rimv = pow(1. - max(dot(normal, normalize(vViewPosition)), 0.), 2.5);
        outgoingLight += uRimC * rimv * uRim * (diffuseColor.rgb + .06);
        outgoingLight += diffuseColor.rgb * uEmit;
        #include <opaque_fragment>`)
      .replace('#include <fog_fragment>', FOG + (o.alpha < 1 ? '' : '\n gl_FragColor.a = uSoft;'));
  };
  m.customProgramCacheKey = () => 'paint' + (o.fade ? 'F' : '') + (o.alpha < 1 ? 'A' : '');
  if (key) cache.set(key, m); else m.userData.own = true;
  return m;
};

/* ---------- sky ---------- */
function makeSky() {
  const u = { uBrush: U.uBrush, uTime: U.uTime, zen: { value: C('#000') }, mid: { value: C('#000') }, hor: { value: C('#000') }, glow: { value: C('#000') },
    gdir: { value: new T.Vector3(0, 0, -1) }, cloudA: { value: C('#000') }, cloudB: { value: C('#000') }, cover: { value: 0.5 } };
  const m = new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, depthTest: true,
    vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 d; uniform sampler2D uBrush; uniform float uTime, cover; uniform vec3 zen, mid, hor, glow, gdir, cloudA, cloudB;
      void main(){
        vec3 n = normalize(d); float y = max(n.y, 0.);
        vec2 st = vec2(atan(n.x, -n.z) * 1.1, n.y * 2.2);
        float w = (texture2D(uBrush, st * vec2(.5, 1.4)).r - .5) * .09;
        vec3 c = mix(hor, mid, smoothstep(0., .22, y + w)); c = mix(c, zen, smoothstep(.16, .75, y + w));
        float g = max(dot(n, normalize(gdir)), 0.); c += glow * (pow(g, 6.) * .55 + pow(g, 60.) * .8);
        vec2 q = vec2(st.x * .34 + uTime * .0016, st.y * .75);
        float f = texture2D(uBrush, q).g * .55 + texture2D(uBrush, q * 2.3 + .37).g * .3 + texture2D(uBrush, q * vec2(3.2, 5.1) + .1).r * .22;
        float band = smoothstep(.02, .3, y) * (1. - smoothstep(.75, 1., y) * .5);
        float k = smoothstep(1. - cover, 1.16 - cover, f * .94) * band;
        float lit = texture2D(uBrush, q * 2.3 + vec2(.37, .40)).g;
        c = mix(c, mix(cloudA, cloudB, clamp((f - lit * .7) * 1.8 + pow(g, 3.) * .7, 0., 1.)), k * .85);
        gl_FragColor = vec4(c, 1.);
      }` });
  const s = new T.Mesh(new T.SphereGeometry(200, 32, 20), m); s.frustumCulled = false; s.renderOrder = -10; s.layers.enableAll();
  return s;
}

/* ---------- water ---------- */
S.makeWater = o => {
  o = Object.assign({ x: 0, z: 0, w: 120, d: 120, deep: '#12303a', tint: '#dfeef0', amp: 1, rain: 1, mirror: 1 }, o);
  const rip = []; for (let i = 0; i < 4; i++) rip.push(new T.Vector4(0, 0, 0, 0));
  const u = Object.assign({}, U, { uRefl: { value: null }, uTM: { value: new T.Matrix4() }, uDeep: { value: C(o.deep) }, uTintW: { value: C(o.tint) },
    uAmp: { value: o.amp }, uRainW: { value: o.rain }, uMir: { value: o.mirror }, uRip: { value: rip }, uSoft: { value: 0.8 } });
  const m = new T.ShaderMaterial({ uniforms: u,
    vertexShader: `varying vec4 vP; varying vec3 vWPos, vViewPosition; uniform mat4 uTM;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.); vWPos = w.xyz; vP = uTM * w; vec4 v = viewMatrix * w; vViewPosition = -v.xyz; gl_Position = projectionMatrix * v; }`,
    fragmentShader: `varying vec4 vP; varying vec3 vWPos, vViewPosition;
      uniform sampler2D uRefl, uBrush; uniform vec3 uDeep, uTintW, uFogA, uFogB; uniform float uTime, uAmp, uRainW, uMir, uFogD, uFogMax, uSoft; uniform vec4 uRip[4];
      float h1(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      vec2 rings(vec2 p, float sc, float sp){
        p *= sc; vec2 id = floor(p), f = fract(p) - .5; float r = h1(id), t = fract(uTime * sp + r); vec2 c = (vec2(h1(id + 3.1), h1(id + 7.7)) - .5) * .5;
        vec2 dv = f - c; float dd = length(dv) + 1e-4, w = dd - t * .42;
        return dv / dd * sin(w * 48.) * exp(-abs(w) * 26.) * (1. - t) * (1. - t); }
      void main(){
        float dist = length(vViewPosition);
        vec2 n = (texture2D(uBrush, vWPos.xz * vec2(.05, .11) + uTime * vec2(.004, .007)).gb - .5)
               + (texture2D(uBrush, vWPos.zx * vec2(.21, .13) - uTime * vec2(.009, .005)).rg - .5) * .6;
        n *= uAmp;
        if (uRainW > 0.) n += (rings(vWPos.xz, 1.1, .7) + rings(vWPos.xz + 13.7, 1.9, .9) * .7) * uRainW * 1.1;
        for (int i = 0; i < 4; i++) { vec2 dv = vWPos.xz - uRip[i].xy; float l = length(dv) + 1e-3; n += dv / l * sin(l * 9. - uTime * 7.) * uRip[i].z * exp(-l * uRip[i].w); }
        vec2 uv = vP.xy / vP.w; float k = .035 * min(1., 9. / dist);
        vec2 o = vec2(n.x * .55, n.y) * k;
        vec3 r = texture2D(uRefl, uv + o).rgb * .46 + texture2D(uRefl, uv + o * 1.5 + vec2(0., .006)).rgb * .3 + texture2D(uRefl, uv + o * .5 - vec2(0., .008)).rgb * .24;
        vec3 V = normalize(vViewPosition); float up = abs(normalize(cameraPosition - vWPos).y);
        float fr = mix(.62, 1., pow(1. - up, 3.)) * uMir;
        vec3 c = mix(uDeep, r * uTintW, fr);
        c += max(n.x * n.y, 0.) * .05;
        gl_FragColor = vec4(c, uSoft); ${FOG}
        gl_FragColor.a = uSoft;
      }` });
  const g = new T.PlaneGeometry(o.w, o.d, 1, 1); g.rotateX(-Math.PI / 2);
  const mesh = new T.Mesh(g, m); mesh.position.set(o.x, 0, o.z); mesh.layers.enableAll(); mesh.userData.water = u;
  return mesh;
};

/* ---------- renderer and passes ---------- */
const R = S.R = { w: 2, h: 2, look: null, fx: null, q: 2 };
const quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)), quadScene = new T.Scene();
quad.frustumCulled = false; quadScene.add(quad);
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

R.init = canvas => {
  const gl = R.gl = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false });
  gl.outputColorSpace = T.LinearSRGBColorSpace; gl.toneMapping = T.NoToneMapping;
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
  gl.autoClear = true; gl.info.autoReset = false;
  U.uBrush.value = makeBrush();
  const x = gl.extensions; R.half = x.has('EXT_color_buffer_float') || x.has('EXT_color_buffer_half_float');
  R.cam = new T.PerspectiveCamera(38, 16 / 9, 0.1, 400);
  R.mir = new T.PerspectiveCamera();
  R.sky = makeSky();
  const mk = (fs, u) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
  R.mBright = mk(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c = vec3(0.);
    for (int i = 0; i < 4; i++) { vec2 o = vec2(i == 0 || i == 2 ? -1. : 1., i < 2 ? -1. : 1.); c += min(texture2D(t, vUv + o * px).rgb, vec3(6.)); }
    c *= .25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(.75, 1.6, l), 1.); }`, { t: { value: null }, px: { value: new T.Vector2() } });
  R.mBlur = mk(`varying vec2 vUv; uniform sampler2D t; uniform vec2 d; void main(){
    vec3 c = texture2D(t, vUv).rgb * .227; c += (texture2D(t, vUv + d * 1.385).rgb + texture2D(t, vUv - d * 1.385).rgb) * .316;
    c += (texture2D(t, vUv + d * 3.231).rgb + texture2D(t, vUv - d * 3.231).rgb) * .0703; gl_FragColor = vec4(c, 1.); }`, { t: { value: null }, d: { value: new T.Vector2() } });
  R.fx = { t: { value: null }, b1: { value: null }, b2: { value: null }, uBrush: U.uBrush, uTime: U.uTime, res: { value: new T.Vector2() },
    fade: { value: 1 }, fadeC: { value: C('#0b1014') }, warp: { value: 0 }, lens: { value: 0 }, rain: { value: 0 }, expo: { value: 1 }, sat: { value: 1 },
    lo: { value: C('#ffffff') }, hi: { value: C('#ffffff') }, vig: { value: 0.5 }, white: { value: 0 }, whiteC: { value: C('#fff3d4') }, brush: { value: 1 } };
  R.mPost = mk(`varying vec2 vUv; uniform sampler2D t, b1, b2, uBrush; uniform vec2 res; uniform float uTime, fade, warp, lens, rain, expo, sat, vig, white, brush; uniform vec3 fadeC, lo, hi, whiteC;
    float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
    vec3 paint(vec2 uv, float a, float rad){
      vec2 px = rad / res; float c = cos(a), s = sin(a); mat2 R = mat2(c, s, -s, c); vec3 sum = vec3(0.); float ws = 0.;
      for (int q = 0; q < 4; q++) {
        vec2 d = vec2(q == 0 || q == 3 ? 1. : -1., q < 2 ? 1. : -1.); vec3 m = vec3(0.); vec3 v = vec3(0.);
        for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++) { vec3 k = min(texture2D(t, uv + R * (d * vec2(float(i), float(j))) * px).rgb, vec3(5.)); m += k; k = k / (1. + k); v += k * k; }
        m /= 9.; vec3 mc = m / (1. + m); float s2 = max(dot(abs(v / 9. - mc * mc), vec3(1.)), 0.);
        float w = 1. / (1e-7 + s2 * s2 * 40. + 1e-6); sum += m * w; ws += w; }
      return sum / ws; }
    float streak(vec2 p, float sc, float sp, float sl){ p.x += p.y * sl; p *= vec2(sc, sc * .06); float col = floor(p.x); p.y += uTime * sp + h1(vec2(col, 3.)) * 17.;
      float r = h1(vec2(col, floor(p.y))), r2 = h1(vec2(floor(p.y), col)); vec2 f = fract(p); return step(.72, r) * smoothstep(.09, .02, abs(f.x - .2 - r2 * .6)) * smoothstep(r2 * .5, r2 * .5 + .2, f.y) * smoothstep(r2 * .5 + .5, r2 * .5 + .3, f.y); }
    void main(){
      vec2 uv = vUv; float asp = res.x / res.y; vec2 c = (uv - .5) * vec2(asp, 1.); float rr = length(c);
      if (warp > 0.) uv += c / (rr + 1e-3) * sin(rr * 34. - uTime * 8.) * exp(-rr * 1.6) * .035 * warp * vec2(1. / asp, 1.);
      float le = 0.;
      if (lens > 0.) { le = smoothstep(.36, .66, rr / (.55 + .45 * asp * .55)) * lens; uv -= c * le * .1 * vec2(1. / asp, 1.); }
      vec2 bu = vec2(uv.x * asp, uv.y); vec4 bt = texture2D(uBrush, bu * 1.15);
      float soft = texture2D(t, uv).a * brush;
      vec2 wv = uv + (bt.rb - .5) * 5.5 / 720. * vec2(1. / asp, 1.) * soft;
      float ang = texture2D(uBrush, bu * .5).g * 9.;
      vec3 raw = texture2D(t, uv).rgb;
      vec3 col = brush > 0. ? mix(raw, paint(wv, ang, res.y / 720. * (1. + soft * .75)), clamp(.35 + soft, 0., 1.)) : raw;
      vec3 bl = texture2D(b1, uv).rgb * .55 + texture2D(b2, uv).rgb * .75;
      col += bl * .5;
      if (rain > 0.) { vec2 q = vec2(vUv.x * asp, vUv.y); float s = streak(q, 46., 2.6, .10) * .6 + streak(q + 3.3, 30., 2.1, .12) * .8 + streak(q + 7.9, 17., 1.6, .13) * .8;
        col += s * rain * (vec3(.03, .036, .042) + bl * .5 + col * .28); }
      col *= expo;
      if (lens > 0.) { float g = dot(col, vec3(.3, .55, .15)); col = mix(col, mix(vec3(g), col, .45) * vec3(.86, 1.06, 1.02) + vec3(0., .012, .016), lens); col *= 1. - le * .82; col += vec3(.55, .8, .78) * exp(-abs(le - .5) * 16.) * .22 * lens; }
      col = (col * (2.51 * col + .03)) / (col * (2.43 * col + .59) + .14);
      col = pow(clamp(col, 0., 1.), vec3(1. / 2.2));
      float l = dot(col, vec3(.3, .59, .11)); col = mix(vec3(l), col, sat);
      col *= mix(lo, vec3(1.), smoothstep(0., .5, l)) * mix(vec3(1.), hi, smoothstep(.45, 1., l));
      col *= 1. + (bt.r - .5) * .11 + (bt.a - .5) * .035;
      col *= 1. - vig * smoothstep(.35, 1.15, length((vUv - .5) * vec2(1.5, 1.25)));
      if (white > 0.) col = mix(col, whiteC, clamp(white * 1.6 - (bt.g) * .6 * (1. - white), 0., 1.));
      if (fade > 0.) { float e = texture2D(uBrush, bu * .42).g * .55 + texture2D(uBrush, bu * vec2(.35, 1.3)).r * .45; col = mix(col, fadeC, smoothstep(e - .12, e + .12, fade * 1.5 - .25)); }
      gl_FragColor = vec4(col, 1.);
    }`, R.fx);
};

R.resize = (cssW, cssH) => {
  R.cssW = cssW; R.cssH = cssH;
  const H = [420, 560, 720][R.q], dpr = Math.min(window.devicePixelRatio || 1, 3);
  const h = Math.max(200, Math.round(Math.min(H, cssH * dpr))), w = Math.round(h * cssW / cssH);
  if (w === R.w && h === R.h && R.main) return;
  R.w = w; R.h = h;
  R.gl.setPixelRatio(1); R.gl.setSize(w, h, false);
  const ty = R.half ? T.HalfFloatType : T.UnsignedByteType;
  for (const k of ['main', 'refl', 'a1', 'a2', 'c1', 'c2']) if (R[k]) R[k].dispose();
  const rt = (x, y, o) => new T.WebGLRenderTarget(Math.max(2, x | 0), Math.max(2, y | 0), Object.assign({ type: ty, depthBuffer: false, generateMipmaps: false }, o));
  R.main = rt(w, h, { depthBuffer: true, samples: R.q > 0 ? 4 : 0 });
  const k = [0.5, 0.6, 0.7][R.q]; R.refl = rt(w * k, h * k, { depthBuffer: true });
  R.a1 = rt(w / 4, h / 4); R.a2 = rt(w / 4, h / 4); R.c1 = rt(w / 12, h / 12); R.c2 = rt(w / 12, h / 12);
  R.fx.res.value.set(w, h);
};

const pass = (mat, target) => { quad.material = mat; R.gl.setRenderTarget(target); R.gl.render(quadScene, quadCam); };

/* set sky, fog and lights to one world's "look" */
R.applyLook = (w, L, below) => {
  const u = R.sky.material.uniforms;
  u.zen.value.copy(L.zen); u.mid.value.copy(L.mid); u.hor.value.copy(L.hor); u.glow.value.copy(L.glow); u.gdir.value.copy(w.sunDir).setY(Math.max(0.03, w.sunDir.y * 0.4));
  u.cloudA.value.copy(L.cloudA); u.cloudB.value.copy(L.cloudB); u.cover.value = L.cover;
  U.uFogA.value.copy(L.fogA); U.uFogB.value.copy(L.fogB); U.uFogD.value = L.fogD; U.uFogMax.value = L.fogMax; U.uRimC.value.copy(L.rim);
  w.hemi.color.copy(L.hemiS); w.hemi.groundColor.copy(L.hemiG); w.hemi.intensity = L.hemiI; w.sun.color.copy(L.sunC); w.sun.intensity = L.sunI;
  for (const p of w.points) p.l.intensity = below ? p.b : p.a;
};

const _p = new T.Plane(), _n = new T.Vector3(), _v = new T.Vector3(), _r = new T.Matrix4(), _t = new T.Vector3(), _lp = new T.Vector3(), _q = new T.Vector4(), _cp = new T.Vector4();
function mirror(w) {
  const cam = R.cam, m = R.mir, water = w.water;
  _n.set(0, 1, 0); const wp = water.position; cam.getWorldPosition(_v); if (_v.y < 0.02) return;
  m.position.set(_v.x, 2 * wp.y - _v.y, _v.z);
  _r.extractRotation(cam.matrixWorld); _lp.set(0, 0, -1).applyMatrix4(_r); _t.set(_v.x + _lp.x, 2 * wp.y - (_v.y + _lp.y), _v.z + _lp.z);
  m.up.set(0, 1, 0).applyMatrix4(_r).reflect(_n).multiplyScalar(1); m.lookAt(_t);
  m.near = cam.near; m.far = cam.far; m.updateMatrixWorld(); m.projectionMatrix.copy(cam.projectionMatrix);
  const tm = water.userData.water.uTM.value; tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); tm.multiply(m.projectionMatrix); tm.multiply(m.matrixWorldInverse);
  _p.setFromNormalAndCoplanarPoint(_n, wp).applyMatrix4(m.matrixWorldInverse); _cp.set(_p.normal.x, _p.normal.y, _p.normal.z, _p.constant);
  const P = m.projectionMatrix, e = P.elements;
  _q.x = (Math.sign(_cp.x) + e[8]) / e[0]; _q.y = (Math.sign(_cp.y) + e[9]) / e[5]; _q.z = -1; _q.w = (1 + e[10]) / e[14];
  _cp.multiplyScalar(2 / _cp.dot(_q)); e[2] = _cp.x; e[6] = _cp.y; e[10] = _cp.z + 1 - 0.003; e[14] = _cp.w;
  m.projectionMatrixInverse.copy(P).invert();
  m.layers.mask = 1 | (w.still ? 2 : 4);
  R.applyLook(w, w.still ? w.lookA : w.lookB, !w.still);
  water.visible = false; if (w.beforeMirror) w.beforeMirror();
  R.gl.setRenderTarget(R.refl); R.gl.render(w.scene, m);
  water.visible = true; if (w.afterMirror) w.afterMirror();
  water.userData.water.uRefl.value = R.refl.texture;
}

R.render = w => {
  U.uTime.value = S.time; R.gl.info.reset();
  R.gl.shadowMap.autoUpdate = false;
  if (w.sky && R.sky.parent !== w.scene) w.scene.add(R.sky);
  if (w.water && w.water.visible) mirror(w);
  R.applyLook(w, w.still ? w.lookB : w.lookA, w.still);
  R.cam.layers.mask = 1 | (w.still ? 4 : 2) | (S.lensOn ? 8 : 0);
  R.gl.shadowMap.autoUpdate = true;
  R.gl.setRenderTarget(R.main); R.gl.render(w.scene, R.cam);
  R.mBright.uniforms.t.value = R.main.texture; R.mBright.uniforms.px.value.set(1 / R.w, 1 / R.h); pass(R.mBright, R.a1);
  const b = R.mBlur.uniforms, bl = (src, dst, x, y) => { b.t.value = src.texture; b.d.value.set(x / src.width, y / src.height); pass(R.mBlur, dst); };
  bl(R.a1, R.a2, 1, 0); bl(R.a2, R.a1, 0, 1); bl(R.a1, R.c1, 1, 0); bl(R.c1, R.c2, 0, 1.3); bl(R.c2, R.c1, 1.6, 0); bl(R.c1, R.c2, 0, 1.6);
  const f = R.fx; f.t.value = R.main.texture; f.b1.value = R.a1.texture; f.b2.value = R.c2.texture;
  pass(R.mPost, null);
};

/* ---------- looks: colour scripts for a world ---------- */
S.look = o => {
  const d = { zen: '#2b2745', mid: '#4a6078', hor: '#c98a72', glow: '#d8744a', cloudA: '#3a3f58', cloudB: '#b98d86', cover: 0.55, fogA: '#6f7f86', fogB: '#566b80', fogD: 0.018, fogMax: 0.94,
    hemiS: '#8fa9c0', hemiG: '#4a3f48', hemiI: 1.5, sunC: '#ffb184', sunI: 1.1, rim: '#9fc3d8' };
  const L = Object.assign(d, o);
  for (const k in L) if (typeof L[k] === 'string') L[k] = C(L[k]);
  return L;
};

/* ---------- a world: scene, lights, both looks ---------- */
S.makeWorld = o => {
  const w = { scene: new T.Scene(), points: [], people: {}, ticks: [], still: !!o.still, lookA: o.lookA, lookB: o.lookB, sky: o.sky !== false, sunDir: new T.Vector3(...(o.sun || [-0.6, 0.55, 0.6])).normalize() };
  w.root = new T.Group(); w.scene.add(w.root); if (o.flip) w.root.scale.x = -1;
  w.hemi = new T.HemisphereLight(0xffffff, 0x444444, 1); w.hemi.layers.enableAll(); w.scene.add(w.hemi);
  const s = w.sun = new T.DirectionalLight(0xffffff, 1); s.layers.enableAll(); s.position.copy(w.sunDir).multiplyScalar(30); if (o.sunAt) { s.target.position.set(...o.sunAt); s.position.add(s.target.position); }
  s.castShadow = true; s.shadow.mapSize.set(1024, 1024); const c = s.shadow.camera, e = o.shadow || 11; c.left = -e; c.right = e; c.top = e; c.bottom = -e; c.near = 1; c.far = 70; s.shadow.bias = -0.0012; s.shadow.normalBias = 0.04; s.shadow.radius = 4;
  w.scene.add(s, s.target);
  /* a lamp with one strength above the water (a) and another below it (b) */
  w.lamp = (x, y, z, col, a, b, dist = 9) => { const l = new T.PointLight(col, a, dist, 1.6); l.position.set(x, y, z); l.layers.enableAll(); w.root.add(l); const p = { l, a, b }; w.points.push(p); return p; };
  w.add = (obj, layer = 0) => { obj.traverse(q => { q.layers.set(layer); }); w.root.add(obj); return obj; };
  w.tick = fn => w.ticks.push(fn);
  return w;
};
S.freeWorld = w => {
  if (R.sky.parent) R.sky.parent.remove(R.sky);
  w.scene.traverse(q => { if (q.geometry) q.geometry.dispose(); const m = q.material; if (m && !cache.has(m) && (m.userData.own || m.isShaderMaterial)) { if (m.map) m.map.dispose(); m.dispose(); } if (q.isSkinnedMesh) q.skeleton.dispose(); if (q.isLight && q.shadow && q.shadow.map) q.shadow.map.dispose(); });
};

/* ---------- little lights and particles ---------- */
let dot;
const dotTex = () => { if (dot) return dot; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), a = g.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, 'rgba(255,255,255,1)'); a.addColorStop(0.25, 'rgba(255,255,255,.55)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, 64, 64); return dot = new T.CanvasTexture(c); };
S.glow = (x, y, z, size, col, k = 1) => { const s = new T.Sprite(new T.SpriteMaterial({ map: dotTex(), color: C(col).multiplyScalar(k), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); s.material.userData.keep = 1; s.position.set(x, y, z); s.scale.setScalar(size); return s; };
/* drifting specks: {n, box:[x,y,z,w,h,d], size, col, vel:[x,y,z], sway, k, add} */
S.specks = o => {
  o = Object.assign({ n: 60, size: 0.05, col: '#ffffff', vel: [0, 0.2, 0], sway: 0.3, k: 1, add: true, soft: 1 }, o);
  const g = new T.BufferGeometry(), p = new Float32Array(o.n * 3), r = new Float32Array(o.n), rnd = S.rng(o.n + 5);
  for (let i = 0; i < o.n; i++) { p[i * 3] = rnd(); p[i * 3 + 1] = rnd(); p[i * 3 + 2] = rnd(); r[i] = rnd(); }
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('r', new T.BufferAttribute(r, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: o.add ? T.AdditiveBlending : T.NormalBlending,
    uniforms: { uTime: U.uTime, o: { value: new T.Vector3(o.box[0], o.box[1], o.box[2]) }, s: { value: new T.Vector3(o.box[3], o.box[4], o.box[5]) }, v: { value: new T.Vector3(...o.vel) }, c: { value: C(o.col).multiplyScalar(o.k) }, sz: { value: o.size }, sw: { value: o.sway }, h: { value: 720 }, al: { value: o.soft }, t: { value: dotTex() } },
    vertexShader: 'attribute float r; uniform vec3 o, s, v; uniform float uTime, sz, sw, h; varying float a; void main(){ vec3 q = fract(position + v / s * uTime * (.6 + r * .8)); a = smoothstep(0., .2, q.y) * smoothstep(1., .6, q.y) * (.5 + .5 * sin(uTime * (1. + r * 2.) + r * 40.)); vec3 w = o + (q - vec3(.5, 0., .5)) * s; w.x += sin(uTime * .7 + r * 20.) * sw; w.z += cos(uTime * .5 + r * 30.) * sw; vec4 e = modelViewMatrix * vec4(w, 1.); gl_Position = projectionMatrix * e; gl_PointSize = sz * (.6 + r * .8) * h * projectionMatrix[1][1] * .5 / -e.z; }',
    fragmentShader: 'uniform sampler2D t; uniform vec3 c; uniform float al; varying float a; void main(){ gl_FragColor = vec4(c, texture2D(t, gl_PointCoord).a * a * al); }' });
  const q = new T.Points(g, m); q.frustumCulled = false; q.onBeforeRender = () => { m.uniforms.h.value = R.h; }; return q;
};
/* a soft shaft of light */
S.shaft = (x, y, z, w, h, col, k, rz = 0, ry = 0) => {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: C(col).multiplyScalar(k) }, uTime: U.uTime, uBrush: U.uBrush },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 v; uniform vec3 c; uniform float uTime; uniform sampler2D uBrush; void main(){ float a = smoothstep(0., .35, v.x) * smoothstep(1., .65, v.x) * smoothstep(0., .5, v.y) * smoothstep(1., .9, v.y); a *= .6 + .8 * texture2D(uBrush, vec2(v.x * .5 + uTime * .004, .3)).g; gl_FragColor = vec4(c, a); }' });
  const q = new T.Mesh(new T.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.set(0, ry, rz); return q;
};
/* a painted flame */
S.flame = (x, y, z, w, h, k = 1, cA = '#ffb347', cB = '#ff5a1f') => {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uTime: U.uTime, uBrush: U.uBrush, k: { value: k }, a: { value: C(cA) }, b: { value: C(cB) }, s: { value: x * 7 + z } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; vec4 c = modelViewMatrix * vec4(0., 0., 0., 1.); vec3 sc = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), 1.); c.xy += position.xy * sc.xy; gl_Position = projectionMatrix * c; }',
    fragmentShader: 'varying vec2 v; uniform float uTime, k, s; uniform vec3 a, b; uniform sampler2D uBrush; void main(){ float n = texture2D(uBrush, vec2(v.x * .4 + s, v.y * .35 - uTime * .55)).r - .5; float x = (v.x - .5) * 2. + n * 1.3 * v.y; float w = (1. - v.y) * sqrt(max(v.y, 0.) * 3. + .12); float d = 1. - smoothstep(w * .35, w * .95, abs(x)); d *= smoothstep(0., .06, v.y); vec3 c = mix(b, a, smoothstep(.0, .8, d - v.y * .55)) * 2.4 + vec3(1., .85, .5) * smoothstep(.75, 1., d) * (1. - v.y) * 1.5; gl_FragColor = vec4(c * k, d); }' });
  const g = new T.PlaneGeometry(1, 1); g.translate(0, 0.5, 0); const q = new T.Mesh(g, m); q.position.set(x, y, z); q.scale.set(w, h, 1); return q;
};
/* the silver ties, seen only through the saltglass. pts: array of [x,y,z] */
S.tie = (pts, o = {}) => {
  const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), g = new T.TubeGeometry(c, o.seg || 28, o.r || 0.018, 5);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uTime: U.uTime, c: { value: C(o.col || '#bff4e6') }, k: { value: o.k || 1 }, sway: { value: o.sway || 0 }, s: { value: (pts[0][0] * 3.7) % 6 } },
    vertexShader: 'varying vec2 v; uniform float uTime, sway, s; void main(){ v = uv; vec3 p = position; p.x += sin(uTime * 1.1 + uv.x * 5. + s) * sway * uv.x; p.z += cos(uTime * .9 + uv.x * 4. + s) * sway * uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
    fragmentShader: 'varying vec2 v; uniform float uTime, k, s; uniform vec3 c; void main(){ float p = pow(.5 + .5 * sin(v.x * 22. - uTime * 3. + s), 6.); gl_FragColor = vec4(c * (.8 + p * 2.6) * k, .85); }' });
  return new T.Mesh(g, m);
};
}
