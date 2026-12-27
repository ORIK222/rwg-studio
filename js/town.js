// Живе 3D-містечко на чистому WebGL2, без бібліотек. Модель і світло готує ~/Documents/rwg-studio/misto (web.py, pack.py, tex.mjs)
const { PI, sin, cos, abs, min, max, hypot, exp, floor, sqrt, atan2 } = Math, RAD = PI / 180;
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), wave = (t, a, b) => ease(clamp((t - a) / (b - a)));

// --- матриці 4×4, стовпчиками
const I = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
export const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
export const T = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], Sc = (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
export const Rz = a => [cos(a), sin(a), 0, 0, -sin(a), cos(a), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], Rx = a => [1, 0, 0, 0, 0, cos(a), sin(a), 0, 0, -sin(a), cos(a), 0, 0, 0, 0, 1], Ry = a => [cos(a), 0, -sin(a), 0, 0, 1, 0, 0, sin(a), 0, cos(a), 0, 0, 0, 0, 1];
const inv = m => { const s = m[0] * m[0] + m[1] * m[1] + m[2] * m[2], o = I(); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[c * 4 + r] = m[r * 4 + c] / s; for (let r = 0; r < 3; r++) o[12 + r] = -(o[r] * m[12] + o[4 + r] * m[13] + o[8 + r] * m[14]); return o; };   // обертання + зсув + рівний масштаб

const VS = n => `#version 300 es
precision highp float; layout(location=0) in vec3 p; layout(location=1) in vec2 u; layout(location=2) in float g; uniform mat4 vp; uniform vec3 lo, sz; uniform vec4 m[${n * 3}]; uniform vec4 fx[${n}]; out vec2 uv; flat out vec4 f;
void main() { int i = int(g + .5); vec4 q = vec4(lo + p * sz, 1.); uv = u; f = fx[i]; gl_Position = vp * vec4(dot(m[i*3], q), dot(m[i*3+1], q), dot(m[i*3+2], q), 1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 uv; flat in vec4 f; uniform sampler2D a, b; uniform float k; uniform vec3 bg; uniform vec4 fog; out vec4 o;
void main() { vec3 c = k <= 0. ? texture(a, uv).rgb : k >= 1. ? texture(b, uv).rgb : mix(texture(a, uv).rgb, texture(b, uv).rgb, k); c = mix(c, mix(vec3(dot(c, vec3(.3, .59, .11))), bg, .62), f.x); c = c * (1. + f.y) + f.y * .05; float z = fog.a / gl_FragCoord.w; o = vec4(mix(fog.rgb, c, exp(-z * z)), 1.); }`;
const VP = `#version 300 es
precision highp float; layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 c; uniform mat4 vp, m; uniform vec3 tint; uniform float only; out vec3 N; out vec4 C;
void main() { N = mat3(m) * n; bool body = c.r == c.g && c.g == c.b && c.r > .45; C = vec4(only > .5 && !body ? c.rgb : c.rgb * tint, c.a); gl_Position = vp * m * vec4(p * 32.767, 1.); }`;
const FP = `#version 300 es
precision highp float; in vec3 N; in vec4 C; uniform float k; uniform vec4 fog; out vec4 o;
void main() { vec3 n = normalize(N); float d = max(dot(n, vec3(.689, -.278, .669)), 0.), s = n.z * .5 + .5; vec3 day = C.rgb * (vec3(.42, .47, .6) * (.55 + .45 * s) + vec3(.74, .66, .54) * d), nt = C.rgb * (vec3(.13, .16, .38) * (.6 + .6 * s) + vec3(.1, .12, .2) * d); nt = mix(nt, C.rgb * 1.15, C.a); day = mix(day, C.rgb, C.a * .6); float z = fog.a / gl_FragCoord.w; o = vec4(mix(fog.rgb, mix(day, nt, k), exp(-z * z)), 1.); }`;
// пласкі ефекти на дорозі: тінь і світло фар
const VQ = `#version 300 es
precision highp float; layout(location=0) in vec2 p; uniform mat4 vp, m; out vec2 u; void main() { u = p; gl_Position = vp * m * vec4(p, 0., 1.); }`;
const FQ = `#version 300 es
precision highp float; in vec2 u; uniform vec4 c; uniform float md; out vec4 o;
void main() { float r = length(u), a = md < .5 ? smoothstep(1., .35, max(abs(u.x), abs(u.y)) * .55 + r * .45) : smoothstep(1., -.8, u.x) * smoothstep(1., .1, abs(u.y) / (.35 + .32 * (u.x + 1.))) * smoothstep(-1., -.8, u.x); a = clamp(a, 0., 1.) * c.a; o = vec4(c.rgb * a, md > .5 ? 0. : a); }`;

// небо для польоту: світанковий обрій, сонце або місяць із зорями, унизу море хмар
const VK = `#version 300 es
precision highp float; layout(location=0) in vec2 p; uniform vec3 r, u, d; uniform vec2 a, b; out vec3 v; void main() { gl_Position = vec4(p, 1., 1.); vec2 q = p * a + b; v = r * q.x + u * q.y - d; }`;
const FK = `#version 300 es
precision highp float; in vec3 v; uniform float k; uniform vec4 fog; out vec4 o;
float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
void main() { vec3 d = normalize(v); float z = d.z, s = max(dot(d, normalize(vec3(.84, -.34, .42))), 0.);
  vec3 day = mix(vec3(.87, .93, 1.), vec3(.25, .52, .96), pow(clamp(z * 1.5, 0., 1.), .62)); day = mix(day, vec3(1., .86, .72), exp(-abs(z) * 9.) * .42); day += vec3(1., .82, .5) * (pow(s, 260.) * 1.2 + pow(s, 12.) * .22);
  vec3 nt = mix(vec3(.24, .25, .56), vec3(.035, .045, .17), pow(clamp(z * 1.7, 0., 1.), .6)); nt += vec3(.8, .86, 1.) * (smoothstep(.9975, .9982, s) + pow(s, 60.) * .28); vec2 g = vec2(atan(d.y, d.x) * 34., z * 40.), c = floor(g); float st = h(c); nt += vec3(.9, .94, 1.) * step(.93, st) * smoothstep(.16, .0, length(fract(g) - .5)) * clamp(z * 5., 0., 1.) * (st - .9) * 11.;
  vec3 c0 = mix(day, nt, k); if (z < .02) { vec2 q = d.xy / max(-z, .02); float m = n(q * 1.7) * .6 + n(q * 4.3) * .4; vec3 sea = mix(mix(vec3(.72, .82, .98), vec3(1.), m), mix(vec3(.09, .1, .3), vec3(.27, .29, .6), m), k); c0 = mix(c0, mix(fog.rgb, sea, clamp(-z * 3.2, 0., 1.)), smoothstep(.02, -.06, z)); } o = vec4(c0, 1.); }`;
// стрічки (сліди крил, шарф) та іскри
const VL = `#version 300 es
precision highp float; layout(location=0) in vec3 p; layout(location=1) in vec4 c; uniform mat4 vp; out vec4 C; void main() { C = c; gl_Position = vp * vec4(p, 1.); }`;
const FL = `#version 300 es
precision highp float; in vec4 C; out vec4 o; void main() { o = vec4(C.rgb * C.a, C.a); }`;
const VD = `#version 300 es
precision highp float; layout(location=0) in vec4 p; layout(location=1) in vec4 c; uniform mat4 vp; uniform float s; out vec4 C; void main() { C = c; gl_Position = vp * vec4(p.xyz, 1.); gl_PointSize = clamp(p.w * s / gl_Position.w, 1., 220.); }`;
const FD = `#version 300 es
precision highp float; in vec4 C; out vec4 o; void main() { float r = length(gl_PointCoord - .5) * 2., a = (smoothstep(1., 0., r) * .55 + smoothstep(.42, .3, r)) * C.a; o = vec4(C.rgb * a, a * .35); }`;

export async function load(base, big, theme, ver = '') {
  const cv = document.createElement('canvas'); cv.className = 'gl'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'default', failIfMajorPerformanceCaveat: true }); if (!gl) throw Error('no webgl2');
  const texture = async n => {
    const b = await (await fetch(`${base}light-${n}-${big ? 4096 : 2048}.webp${ver}`)).blob(), im = await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, im); im.close?.(); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 3); const ex = gl.getExtension('EXT_texture_filter_anisotropic'); if (ex) gl.texParameterf(gl.TEXTURE_2D, ex.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t;
  };
  const tex = {}, [bin, first] = await Promise.all([fetch(base + 'town.bin' + ver).then(r => { if (!r.ok) throw Error(r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }), texture(theme)]); tex[theme] = first;

  // --- розпаковуємо сітку
  const hl = new DataView(bin).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 4, hl))), n = H.verts; let at = 4 + hl; const by = l => { const a = new Uint8Array(bin, at, l); at += l; return a; };
  const vb = new Uint8Array(n * 12), v16 = new Uint16Array(vb.buffer); for (let c = 0; c < 5; c++) { const a = by(n), b = by(n), q = c < 3 ? 8 : 4; let v = 0; for (let i = 0; i < n; i++) { v = (v + (a[i] + (b[i] << 8)) * q) & 65535; v16[i * 6 + c] = v; } } const gr = by(n); for (let i = 0; i < n; i++) vb[i * 12 + 10] = gr[i];
  const ni = H.tris * 3, ix = new Uint32Array(ni); { const a = by(ni), b = by(ni), c = by(ni); let h = 0; for (let i = 0; i < ni; i++) { ix[i] = h - (a[i] | b[i] << 8 | c[i] << 16); if (ix[i] === h) h++; } }
  const buf = (d, t = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; }, attr = (i, s, t, nm, st, o) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, t, nm, st, o); };
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); buf(vb); attr(0, 3, gl.UNSIGNED_SHORT, true, 12, 0); attr(1, 2, gl.UNSIGNED_SHORT, true, 12, 6); attr(2, 1, gl.UNSIGNED_BYTE, false, 12, 10); buf(ix, gl.ELEMENT_ARRAY_BUFFER);
  const props = {}; for (const k in H.props) { const c = H.props[k], P = by(c * 6), Nn = by(c * 3), Cc = by(c * 4), d = new Uint8Array(c * 16); for (let i = 0; i < c; i++) { for (let a = 0; a < 3; a++) { d[i * 16 + a * 2] = P[(a * c + i) * 2]; d[i * 16 + a * 2 + 1] = P[(a * c + i) * 2 + 1]; d[i * 16 + 8 + a] = Nn[a * c + i]; } for (let a = 0; a < 4; a++) d[i * 16 + 12 + a] = Cc[a * c + i]; } const o = gl.createVertexArray(); gl.bindVertexArray(o); buf(d); attr(0, 3, gl.SHORT, true, 16, 0); attr(1, 3, gl.BYTE, true, 16, 8); attr(2, 4, gl.UNSIGNED_BYTE, true, 16, 12); props[k] = { o, c }; }
  const quad = gl.createVertexArray(); gl.bindVertexArray(quad); buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); attr(0, 2, gl.FLOAT, false, 0, 0);
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, k = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < k; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
  const A = prog(VS(H.blocks.length + H.parts.length), FS), B = prog(VP, FP), Q = prog(VQ, FQ); let K = null, Lp = null, Dp = null, dyn = null, sv = null, dv = null;      // небо, стрічки й іскри створюємо, лише коли починається політ

  const GN = [...H.blocks, ...H.parts], id = Object.fromEntries(GN.map((k, i) => [k, i])), mats = new Float32Array(GN.length * 12), fx = new Float32Array(GN.length * 4), keys = H.blocks.slice(1), own = H.own;
  const piv = {}, ipv = {}; for (const k of H.parts) { piv[k] = H.piv[k]; ipv[k] = inv(piv[k]); }
  const lift = Object.fromEntries(keys.map(k => [k, 0])), want = { ...lift }, dim = { ...lift }, wdim = { ...lift }, glow = { ...lift };

  // --- камера: масштаб і центр задаємо в пікселях сторінки, тому 3D точно лягає на картинку-заставку
  const cam = { x: -.1, y: H.OY + .1, z: .55, az: -45, el: 33, f: 5000, cx: 0, cy: 0 }, D = 62; let vp = I(), W = 1, Hh = 1, dpr = 1;
  const free = c => { const dt = v => -(v[0] * c.p[0] + v[1] * c.p[1] + v[2] * c.p[2]), { r, u, d, f, near: nr, far: fr } = c; vp = mul([2 * f / W, 0, 0, 0, 0, 2 * f / Hh, 0, 0, -(c.ox || 0) * 2 / W, (c.oy || 0) * 2 / Hh, -(fr + nr) / (fr - nr), -1, 0, 0, -2 * fr * nr / (fr - nr), 0], [r[0], u[0], d[0], 0, r[1], u[1], d[1], 0, r[2], u[2], d[2], 0, dt(r), dt(u), dt(d), 1]); };
  const view = () => {
    if (S.free) return free(S.free);
    const a = cam.az * RAD, e = cam.el * RAD, d = [cos(e) * cos(a), cos(e) * sin(a), sin(e)], r = [-sin(a), cos(a), 0], u = [-sin(e) * cos(a), -sin(e) * sin(a), cos(e)], p = [cam.x + d[0] * D, cam.y + d[1] * D, cam.z + d[2] * D], dt = v => -(v[0] * p[0] + v[1] * p[1] + v[2] * p[2]);
    const V = [r[0], u[0], d[0], 0, r[1], u[1], d[1], 0, r[2], u[2], d[2], 0, dt(r), dt(u), dt(d), 1], nr = 25, fr = 110; vp = mul([2 * cam.f / W, 0, 0, 0, 0, 2 * cam.f / Hh, 0, 0, 1 - 2 * cam.cx / W, 2 * cam.cy / Hh - 1, -(fr + nr) / (fr - nr), -1, 0, 0, -2 * fr * nr / (fr - nr), 0], V);
  };
  const project = (x, y, z) => { const w = vp[3] * x + vp[7] * y + vp[11] * z + vp[15]; return [((vp[0] * x + vp[4] * y + vp[8] * z + vp[12]) / w * .5 + .5) * W, (.5 - (vp[1] * x + vp[5] * y + vp[9] * z + vp[13]) / w * .5) * Hh, w]; };
  const pick = (px, py) => {      // промінь від камери в коробки кварталів
    const a = cam.az * RAD, e = cam.el * RAD, d = [cos(e) * cos(a), cos(e) * sin(a), sin(e)], r = [-sin(a), cos(a), 0], u = [-sin(e) * cos(a), -sin(e) * sin(a), cos(e)], X = (px - cam.cx) / cam.f, Y = -(py - cam.cy) / cam.f, v = [0, 1, 2].map(i => r[i] * X + u[i] * Y - d[i]), o = [cam.x, cam.y, cam.z].map((c, i) => c + d[i] * D); let best = null, bt = 1e9;
    for (const k of keys) { const [x, y] = H.cell[k], h = H.C / 2, lo = [x - h, y - h, -.3], hi = [x + h, y + h, max(.5, H.top[k] * .72)]; let t0 = 0, t1 = 1e9; for (let i = 0; i < 3; i++) { let p = (lo[i] - o[i]) / v[i], q = (hi[i] - o[i]) / v[i]; if (p > q) [p, q] = [q, p]; t0 = max(t0, p); t1 = min(t1, q); } if (t0 < t1 && t0 < bt) { bt = t0; best = k; } } return best;
  };

  // --- рухомі частини кварталів
  const anim = t => {
    const o = {}, c = (p, s = 0) => ((t + s) % p) / p, pulse = (x, a, b, d, e) => wave(x, a, b) - wave(x, d, e), hop = (x, a, b) => x > a && x < b ? sin((x - a) / (b - a) * PI) : 0;
    o.frame = mul(T(0, 0, .07 * sin(t * 1.4)), Sc(1 + .03 * sin(t * 2.3))); const l = pulse(c(6.5), .1, .3, .62, .86); o.lid = mul(T(0, 0, .5 * l), mul(Rz(.5 * l), Rx(-.13 * l))); o.pole = Rz(t * 2.2);
    const f = c(2.4), h = pulse(f, .0, .18, .3, .52); o.f1 = mul(T(0, -.1 * h + .05, 0), Rx(.16 * h)); const h2 = pulse(c(2.4, 1.2), .0, .18, .3, .52); o.f2 = mul(T(0, -.1 * h2 + .05, 0), Rx(.16 * h2)); o.spark = Sc(.75 + .4 * sin(t * 1.3));
    const b = c(1.15), bt = 1 + .13 * hop(b, 0, .22) + .09 * hop(b, .26, .5); o.heart = Sc(bt); o.msg1 = mul(T(0, 0, .06 * sin(t * 1.8)), Sc(1 + .05 * sin(t * 2.7)));
    // мердж: два паростки сходяться, і розквітає квітка; мозок піднімає штангу; картка збільшується на місці (під нею в запеченому світлі темно); годинник сповільнюється
    const q = c(4.4), go = wave(q, .12, .36), sm = Sc(1 - wave(q, .36, .42) + wave(q, .88, .97)), up = T(0, 0, .2 * hop(q, .12, .38)); o.mrg1 = mul(up, mul(T(.25 * go, 0, 0), sm)); o.mrg2 = mul(up, mul(T(-.25 * go, 0, 0), sm)); o.bloom = Sc(max(.02, wave(q, .38, .5) - wave(q, .88, .97) + .22 * hop(q, .46, .6))); o.lens = T(.05 * sin(t * 1.1), 0, .05 * sin(t * 1.7));
    const lf = pulse(c(2.8), .05, .34, .62, .9); o.lift = T(0, 0, -.2 * (1 - lf)); o.brain = mul(T(0, 0, -.05 * (1 - lf)), Rz(.05 * sin(t * 1.4))); const cd = c(3.6); const ch = hop(cd, .2, .6); o.card = mul(T(0, 0, .05 * ch), mul(Rz(.1 * sin(t * 9) * ch), Sc(1 + .26 * ch))); o.hand = Ry(t * 1.05); o.slow = Ry(t * .7 + .62 * sin(t * .7));
    o.dhead = mul(Rz(.2 * sin(t * .9)), Ry(.13 * sin(t * 1.3 + 1))); o.dtail = Rz(.42 * sin(t * 9)); o.bubble = mul(T(0, 0, .05 * sin(t * 2)), Sc(1 + .05 * sin(t * 3.1)));
    o.ride = mul(T(0, .16 * sin(t * 1.7), 0), Rx(.1 * sin(t * 1.7 + 1.2))); o.kid1 = T(0, 0, .2 * abs(sin(t * 4.2))); o.kid2 = T(0, 0, .2 * abs(sin(t * 4.8 + 1)));
    // велетень: замах, камінь летить у пащу, щелепа клацає
    const g = c(4.6), fly = clamp((g - .2) / .24), hit = pulse(g, .43, .47, .52, .8); o.skull = Rx(-.1 * pulse(g, .08, .3, .42, .47) + .05 * hit * sin(t * 40) * (1 - wave(g, .5, .6))); o.thrower = mul(Rx(0), mul(T(0, 0, .1 * hop(g, .1, .26)), Rz(.12 * hop(g, .05, .26)))); o.rock = [g, fly];
    o.mop = T(.13 * sin(t * 6), .05 * cos(t * 6), 0); o.scrub = mul(T(.07 * sin(t * 6), 0, 0), Rz(.07 * sin(t * 6))); const j = c(3.4); o.tiger = mul(T(0, 0, .3 * hop(j, .1, .42) + .12 * hop(j, .42, .6)), Rx(-.16 * hop(j, .1, .42))); o.crane = Rz(.42 * sin(t * .42)); o.load = mul(Rx(.09 * sin(t * 1.9)), Ry(.08 * sin(t * 1.6))); return o;
  };
  const thr = piv.thrower, rk = piv.rock, setM = (i, m) => { const a = i * 12; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) mats[a + r * 4 + c] = m[c * 4 + r]; };
  const pose = t => {
    setM(0, I()); fx[0] = S.base; for (const k of keys) { const i = id[k]; setM(i, T(0, 0, lift[k])); fx[i * 4] = dim[k]; fx[i * 4 + 1] = glow[k]; }
    const a = anim(t); for (const k of H.parts) {
      const i = id[k], b = own[k], L = T(0, 0, lift[b]); let m; fx[i * 4] = dim[b]; fx[i * 4 + 1] = glow[b];
      if (k === 'rock') { const [g, q] = a.rock, e = [rk[12] - .82, rk[13] + .2, rk[14] - .45], s = [thr[12] - .1, thr[13] + .1, thr[14] + 1.5]; const p = [0, 1, 2].map(j => mix(s[j], e[j], q)); p[2] += 1.1 * 4 * q * (1 - q) * .45; m = mul(T(...p), mul(Rx(-t * 7), mul(Sc(g < .46 ? wave(g, .02, .12) : 0), T(-rk[12], -rk[13], -rk[14])))); }
      else if (k === 'load') m = mul(piv.crane, mul(a.crane, mul(ipv.crane, mul(piv.load, mul(a.load, ipv.load))))); else m = mul(piv[k], mul(a[k] || I(), ipv[k]));
      setM(i, mul(L, m));
    }
  };

  // --- вулиці: сітка перехресть, машинки їздять своєю смугою
  const RX = [-1, 0, 1, 2].map(i => (i - .5) * H.P), RY = [-1, 0, 1, 2, 3].map(j => (j - .5) * H.P), dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]], open = (i, j, d) => { const a = i + dirs[d][0], b = j + dirs[d][1]; return a >= 0 && a < 4 && b >= 0 && b < 5; }, LANE = .25, CUT = .62, HALF = .62;
  // рух: від вузла (i,j) у напрямку d; s = пройдений шлях; поворот по дузі, коли обрано nd
  class Car {
    constructor(i, j, d, s, v, tint, k) { Object.assign(this, { i, j, d, s, v, tint, k, nd: null, a: d * PI / 2 }); this.place(); }
    choose() { const o = [0, 1, 3].map(k => (this.d + k) % 4).filter(d => open(this.i + dirs[this.d][0], this.j + dirs[this.d][1], d) && !S.shut?.(this.i + dirs[this.d][0], this.j + dirs[this.d][1], d)); return o[floor(Math.random() * o.length)]; }
    place() {
      const [dx, dy] = dirs[this.d], L = H.P, x0 = RX[this.i], y0 = RY[this.j], ln = LANE, on = s => [x0 + dx * s + dy * ln, y0 + dy * s - dx * ln]; let p, a = this.d * PI / 2; const e = L - CUT;
      if (this.s <= e) p = on(this.s); else {      // дуга на перехресті
        const nd = this.nd ?? this.d, [ex, ey] = dirs[nd], X = x0 + dx * L, Y = y0 + dy * L, q = clamp((this.s - e) / (2 * CUT)), A0 = on(e), B0 = [X + ex * CUT + ey * ln, Y + ey * CUT - ex * ln];
        if (nd === this.d) p = [mix(A0[0], B0[0], q), mix(A0[1], B0[1], q)]; else { const C0 = dx ? [B0[0], A0[1]] : [A0[0], B0[1]]; p = [0, 1].map(k => (1 - q) ** 2 * A0[k] + 2 * q * (1 - q) * C0[k] + q * q * B0[k]); let da = (nd - this.d) * PI / 2; if (da > PI) da -= 2 * PI; if (da < -PI) da += 2 * PI; a += da * ease(q); }
      } this.x = p[0]; this.y = p[1]; this.a = a;
    }
    step(dt, all) {
      // перехрестя пропускає одну машину за раз, у своїй смузі тримаємо відстань
      const [ux, uy] = dirs[this.d], ni = this.i + ux, nj = this.j + uy, line = H.P - CUT - HALF - .7; if (this.nd === null && this.s > line - 1) this.nd = this.choose(); if (this.hold && this.s > CUT + HALF + .4 && this.s < line) this.hold = null; let v = this.v, gap = 9;
      for (const o of all) if (o !== this) { if (o.i === this.i && o.j === this.j && o.d === this.d && o.s > this.s) gap = min(gap, o.s - this.s); if (o.i === ni && o.j === nj && o.d === this.nd) gap = min(gap, o.s + H.P - this.s); }
      if (this.s > line && this.hold !== ni + ',' + nj) { if (all.some(o => o !== this && o.hold === ni + ',' + nj)) v = 0; else this.hold = ni + ',' + nj; } if (gap < 2.2) v = min(v, max(0, (gap - 1.6) / .6) * this.v); this.cv = mix(this.cv ?? v, v, min(1, dt * 7));
      this.s += this.cv * dt; if (this.s >= H.P + CUT) { const [dx, dy] = dirs[this.d]; this.i += dx; this.j += dy; this.d = this.nd; this.s -= H.P; this.nd = null; } this.place();
    }
  }
  const paint = ['#FF6B4A', '#FFC53D', '#F4F4F8', '#4FC3A1', '#FF8FB1', '#7C8CFF'].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)), cars = [[0, 0, 0, 1], [3, 1, 1, 2], [1, 4, 2, 1.4], [0, 3, 3, 2.2], [2, 2, 0, .8], [1, 1, 1, 3]].map(([i, j, d, s], k) => new Car(i, j, d, s, 1.25 + .16 * (k % 3), paint[k], ['car', 'pickup', 'bus'][k % 3]));

  // --- кадр
  const S = { free: null, fog: [0, 0, 0, 0], strips: [], dots: [], shade: [], t: 0, night: theme === 'night' ? 1 : 0, wn: theme === 'night' ? 1 : 0, base: 0, wbase: 0, bg: [.9, .93, 1], cars, props: [] };
  const prop = (k, m, tint = [1, 1, 1], only = 0) => { const p = props[k]; gl.uniformMatrix4fv(B.u.m, false, m); gl.uniform3fv(B.u.tint, tint); gl.uniform1f(B.u.only, only); gl.bindVertexArray(p.o); gl.drawArrays(gl.TRIANGLES, 0, p.c); };
  const flatq = (m, md, c) => { gl.uniformMatrix4fv(Q.u.m, false, m); gl.uniform1f(Q.u.md, md); gl.uniform4fv(Q.u.c, c); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  const sky = night => {      // після містечка: небо лише там, де порожньо, далі прозорі сліди та іскри
    if (!K) { K = prog(VK, FK); Lp = prog(VL, FL); Dp = prog(VD, FD); dyn = gl.createBuffer(); sv = gl.createVertexArray(); gl.bindVertexArray(sv); gl.bindBuffer(gl.ARRAY_BUFFER, dyn); attr(0, 3, gl.FLOAT, false, 28, 0); attr(1, 4, gl.FLOAT, false, 28, 12); dv = gl.createVertexArray(); gl.bindVertexArray(dv); gl.bindBuffer(gl.ARRAY_BUFFER, dyn); attr(0, 4, gl.FLOAT, false, 32, 0); attr(1, 4, gl.FLOAT, false, 32, 16); }
    const c = S.free; gl.useProgram(K.p); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.uniform3fv(K.u.r, c.r); gl.uniform3fv(K.u.u, c.u); gl.uniform3fv(K.u.d, c.d); gl.uniform2f(K.u.a, W / 2 / c.f, Hh / 2 / c.f); gl.uniform2f(K.u.b, -(c.ox || 0) / c.f, (c.oy || 0) / c.f); gl.uniform1f(K.u.k, night); gl.uniform4fv(K.u.fog, S.fog); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthFunc(gl.LESS);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindBuffer(gl.ARRAY_BUFFER, dyn);
    if (S.strips.length) { gl.useProgram(Lp.p); gl.uniformMatrix4fv(Lp.u.vp, false, vp); gl.bindVertexArray(sv); for (const a of S.strips) { gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, a.length / 7); } }
    if (S.dots.length) { gl.useProgram(Dp.p); gl.uniformMatrix4fv(Dp.u.vp, false, vp); gl.uniform1f(Dp.u.s, c.f * dpr); gl.bindVertexArray(dv); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(S.dots.flat()), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, S.dots.length); }
    gl.depthMask(true); gl.disable(gl.BLEND);
  };
  const fit = () => { const r = cv.getBoundingClientRect(); W = max(1, r.width); Hh = max(1, r.height); const w = Math.round(W * dpr), h = Math.round(Hh * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } return r; };
  const draw = (dt, go = dt) => {      // dt для плавності, go для життя містечка: 0, коли рух зупинено
    S.t += go; const q = 1 - exp(-dt * 9); for (const k of keys) { lift[k] = mix(lift[k], want[k], q); dim[k] = mix(dim[k], wdim[k], q); glow[k] = mix(glow[k], want[k] > .1 ? .07 : 0, q); } S.base = mix(S.base, S.wbase, q); S.night += clamp(S.wn - S.night, -dt * 1.3, dt * 1.3); if (go) for (const c of cars) c.step(go, cars);
    view(); pose(S.t); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    const d = tex.day || tex.night, nn = tex.night || tex.day, night = ease(S.night); gl.useProgram(A.p); gl.uniformMatrix4fv(A.u.vp, false, vp); gl.uniform3fv(A.u.lo, H.lo); gl.uniform3fv(A.u.sz, H.hi.map((v, i) => v - H.lo[i])); gl.uniform4fv(A.u.m, mats); gl.uniform4fv(A.u.fx, fx); gl.uniform1f(A.u.k, tex.day && tex.night ? night : 0); gl.uniform3fv(A.u.bg, S.bg); gl.uniform4fv(A.u.fog, S.fog); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, nn); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, d); gl.uniform1i(A.u.a, 0); gl.uniform1i(A.u.b, 1); gl.bindVertexArray(vao); gl.drawElements(gl.TRIANGLES, ni, gl.UNSIGNED_INT, 0);
    // тіні, фари
    gl.useProgram(Q.p); gl.uniformMatrix4fv(Q.u.vp, false, vp); gl.bindVertexArray(quad); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    for (const c of cars) flatq(mul(T(c.x - .05, c.y + .02, .032), mul(Rz(c.a), Sc(.6, .35, 1))), 0, [.05, .07, .2, .42]); for (const g of S.shade) flatq(g.m, 0, [.05, .07, .2, g.a]);
    if (night > .02) for (const c of cars) flatq(mul(T(c.x + cos(c.a) * 1.08, c.y + sin(c.a) * 1.08, .04), mul(Rz(c.a), Sc(.8, .62, 1))), 1, [1, .87, .55, .55 * night]); gl.depthMask(true); gl.disable(gl.BLEND);
    gl.useProgram(B.p); gl.uniformMatrix4fv(B.u.vp, false, vp); gl.uniform1f(B.u.k, night); gl.uniform4fv(B.u.fog, S.fog); for (const c of cars) prop(props[c.k] ? c.k : 'car', mul(T(c.x, c.y, .03), mul(Rz(c.a), Sc(1.05))), c.tint, 1); for (const p of S.props) prop(p.k, p.m, p.tint);
    if (S.free) sky(night);
    gl.bindVertexArray(null);
  };
  return { cv, cam, S, H, keys, want, wdim, lift, project, pick, draw, fit, view, size: () => [W, Hh], dpr: v => { dpr = v; }, free() { cv.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext(); }, async theme(n) { if (!tex[n]) tex[n] = await texture(n); S.wn = n === 'night' ? 1 : 0; }, has: n => !!tex[n] };
}
