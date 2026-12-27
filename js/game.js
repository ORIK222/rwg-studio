// Мінігра «Політ містечком»: літачок сам летить вулицями між проєктами, гравець веде його мишею, пальцем або клавішами і збирає зірки
const v = new URL(import.meta.url).search, { load, T, Rz, Ry, Rx, Sc, mul, clamp, mix, ease } = await import('./town.js' + v);
const { PI, abs, sin, cos, min, max, hypot, exp, floor, random, sqrt, atan2 } = Math, V = 1.9, TURBO = 1.45, SIZE = .44, ST = 1.9, rnd = (a, b) => a + (b - a) * random();
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), nrm = a => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lrp = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

// зірки: [де на маршруті, скільки, крок, (частка 0…1) => вбік і вгору від −1 до 1]
const ROWS = [
  [5, 5, .5, () => [0, 0]], [8.9, 8, .46, u => [.95, u - .5]], [13.4, 9, .44, u => [.95 * cos(PI * u), .8 * sin(PI * u)]], [19.2, 8, .46, u => [-.95, .6 - 1.2 * u]], [25, 8, .44, u => [-.95 * cos(PI * u), -.8 * sin(PI * u)]],
  [30.6, 10, .42, u => [.92 * cos(2 * PI * u), .85 * sin(2 * PI * u)]], [36.6, 7, .48, u => [.95, .9 * u - .7]], [41.4, 10, .4, u => [-.92 * sin(2 * PI * u), .85 * cos(2 * PI * u)]], [46.8, 7, .46, u => [-.95, .8 - 1.2 * u]], [51.8, 7, .46, u => [-.95 * cos(PI * u), .85 * sin(PI * u)]], [56.6, 5, .5, u => [.95 - .7 * u, -.4 * (1 - u)]]
], RINGS = [[7.9, .6, -.2], [18.2, -.95, .4], [24.4, -.95, -.45], [29.4, .9, .3], [35, .95, -.45], [40.4, .5, .6], [45.9, -.5, .8], [50.8, -.95, 0], [55.7, .95, -.2]], BALLS = [[12.7, .2, .9], [17.6, -.2, -.9], [23.2, -.1, -.9], [28.9, .1, .95], [36.4, 0, -.95], [40, -.2, 0], [50.2, 0, .5], [55.2, 0, -.9]];
const HUE = [[1, .35, .24], [.2, .27, .98], [1, .77, .2], [.28, .77, .62], [1, .52, .72]];

export async function start(ui) {
  const w = await load(ui.base + '../fly/', ui.big, ui.theme, v), { S, H, cv } = w; if (ui.dead()) { w.free(); return null; }
  const en = ui.lang === 'en', t = (uk, e) => en ? e : uk, { viewer, calm } = ui, touch = matchMedia('(pointer: coarse)').matches, night = ui.theme === 'night'; w.dpr(min(max(devicePixelRatio, 1.25), 2)); viewer.append(cv);
  S.fog = night ? [.24, .25, .56, .026] : [.87, .93, 1, .026];
  const read = k => { try { return +localStorage.getItem(k) || 0; } catch { return 0; } }, save = (k, x) => { try { localStorage.setItem(k, x); } catch {} };

  // --- маршрут: гладка крива й вільне місце навколо неї
  const way = H.way, PT = way.pts, STEP = way.step, LEN = (PT.length - 1) * STEP, END = LEN - .5, at = (a, s) => { const x = clamp(s / STEP, 0, a.length - 1.001), i = floor(x); return mix(a[i], a[i + 1], x - i); };
  const pt = s => { const x = clamp(s / STEP, 0, PT.length - 1.001), i = floor(x), u = x - i, a = PT[max(i - 1, 0)], b = PT[i], c = PT[i + 1], d = PT[min(i + 2, PT.length - 1)]; return [0, 1, 2].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3)); };
  const fwd = s => nrm(sub(pt(min(LEN, s + .3)), pt(max(0, s - .3)))), rgt = f => nrm([f[1], -f[0], 0]);
  const room = [0, 1, 2, 3].map(k => { const a = way.room.map(r => r[k]), b = a.map((_, i) => min(a[max(0, i - 1)], a[i], a[min(a.length - 1, i + 1)])); return b.map((_, i) => ((b[max(0, i - 1)] + 2 * b[i] + b[min(b.length - 1, i + 1)]) / 4)); }), land = s => 1 - ease(clamp((s - (END - 7)) / 3.5));
  const box4 = s => { const k = land(s); return [min(at(room[0], s), .85) * k, min(at(room[1], s), .85) * k, min(at(room[2], s), .55) * k, min(at(room[3], s), .55) * k]; };
  const fit = (s, x, y) => { const [l, r, u, d] = box4(s); return [clamp(x, -l, r), clamp(y, -d, u)]; }, spot = (s, x, y) => { const [l, r, u, d] = box4(s); return [x < 0 ? x * l * .9 : x * r * .9, y < 0 ? y * d * .9 : y * u * .9]; }, place = (s, x, y) => { const f = fwd(s), r = rgt(f), p = pt(s); return [p[0] + r[0] * x, p[1] + r[1] * x, p[2] + y]; };

  // --- екран
  const hud = document.createElement('div'); hud.className = 'hud fly'; const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.4l-6.1 3.4 1.4-6.8L2.2 9.3l6.9-.8z"/></svg>';
  hud.innerHTML = `<div class="gbar"><button class="back quit" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5l-7 7 7 7M4 12h16"/></svg><span>${t('До містечка', 'Back to town')}</span></button><p class="got">${STAR}<b>0</b><i class="trk"><i></i></i></p><button class="snd" type="button"></button></div><div class="pins" aria-hidden="true"></div><span class="me" aria-hidden="true">${t('Це ви', 'This is you')}</span><p class="toast" role="status"></p><div class="card-box side" role="dialog" aria-modal="true" tabindex="-1"></div>`;
  viewer.append(hud); const q = s => hud.querySelector(s), box = q('.card-box'), pins = q('.pins'), toast = q('.toast'), got = q('.got'), num = q('.got b'), trk = q('.trk i'), snd = q('.snd'), tag = q('.me'); let hush = 0;
  const say = (s, ms = 2200) => { toast.textContent = s; toast.classList.add('on'); clearTimeout(hush); hush = setTimeout(() => toast.classList.remove('on'), ms); };

  // --- звук без файлів: мотор, зірки, що складаються в мелодію, тиха музика
  let ac = null, out = null, eng = null, mute = false, beat = 0, bar = 0; try { mute = localStorage.getItem('rwg-mute') === '1'; } catch {}
  const sayMute = () => { snd.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.500V5.500L7.500 9.500z"/>${mute ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : '<path d="M15.500 9a4 4 0 010 6M18 6.500a7.500 7.500 0 010 11"/>'}</svg>`; snd.setAttribute('aria-label', mute ? t('Увімкнути звук', 'Turn sound on') : t('Вимкнути звук', 'Turn sound off')); if (out) out.gain.setTargetAtTime(mute ? 0 : 1, ac.currentTime, .03); }; sayMute();
  const note = (f, when = 0, d = .14, type = 'triangle', g = .08) => { if (!ac) return; const o = ac.createOscillator(), a = ac.createGain(), s = ac.currentTime + when; o.type = type; o.frequency.value = f; a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(g, s + .01); a.gain.exponentialRampToValueAtTime(.0006, s + d); o.connect(a).connect(out); o.start(s); o.stop(s + d + .03); };
  const wind = (d, f0, f1, g) => { if (!ac) return; const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), c = b.getChannelData(0); for (let i = 0; i < n; i++) c[i] = random() * 2 - 1; const s = ac.createBufferSource(), l = ac.createBiquadFilter(), a = ac.createGain(), z = ac.currentTime; s.buffer = b; l.type = 'bandpass'; l.Q.value = .8; l.frequency.setValueAtTime(f0, z); l.frequency.exponentialRampToValueAtTime(f1, z + d); a.gain.setValueAtTime(.0006, z); a.gain.linearRampToValueAtTime(g, z + d * .25); a.gain.exponentialRampToValueAtTime(.0006, z + d); s.connect(l).connect(a).connect(out); s.start(); };
  const PENT = [0, 2, 4, 7, 9], tone = n => 523.25 * 2 ** ((PENT[n % 5] + 12 * floor(n / 5)) / 12), wake = () => {
    if (!ac && window.AudioContext) { ac = new AudioContext(); out = ac.createGain(); out.gain.value = mute ? 0 : 1; out.connect(ac.destination); eng = [ac.createOscillator(), ac.createOscillator(), ac.createBiquadFilter(), ac.createGain()]; eng[0].type = eng[1].type = 'sawtooth'; eng[2].type = 'lowpass'; eng[2].frequency.value = 260; eng[3].gain.value = 0; eng[0].connect(eng[2]); eng[1].connect(eng[2]); eng[2].connect(eng[3]).connect(out); eng[0].start(); eng[1].start(); } ac?.resume?.().catch(() => {});
  };
  const music = () => { if (!ac) return; const BT = .27; if (beat < ac.currentTime) beat = ac.currentTime + .05; while (beat < ac.currentTime + .25) { const c = [[0, 4, 7, 12], [-3, 0, 4, 9], [-7, -3, 0, 5], [-5, -1, 2, 7]][floor(bar / 8) % 4], k = bar % 8, d = beat - ac.currentTime; note(261.6 * 2 ** (c[[0, 2, 3, 2, 1, 2, 3, 2][k]] / 12), d, .3, 'triangle', .02); if (k % 4 === 0) note(65.4 * 2 ** (((c[0] + 12) % 12) / 12), d, .5, 'sine', .055); bar++; beat += BT; } };

  // --- стан польоту
  let state = 'ready', s = ST, sp = 0, time = 0, ox = 0, oy = 0, vx = 0, vy = 0, tx = 0, ty = 0, turbo = 0, combo = 0, count = 0, moved = 0, u = 0, roll = 0, yaw = 0, pitch = 0, near1 = 1, fin = 0, kick = 0, blade = 0, items = [], sparks = [], trail = [[], []], scarf = [], big = 1; const keys = new Set();
  const total = ROWS.reduce((a, r) => a + r[1], 0) + BALLS.length * 3;
  const reset = () => {
    items = []; for (const [s0, n, ds, f] of ROWS) for (let i = 0; i < n; i++) { const S0 = s0 + i * ds, [x, y] = spot(S0, ...f(n > 1 ? i / (n - 1) : 0)); items.push({ k: 'star', s: S0, x, y }); }
    for (const [S0, a, b] of RINGS) { const [x, y] = spot(S0, a, b); items.push({ k: 'ring', s: S0, x, y }); } BALLS.forEach(([S0, a, b], i) => { const [x, y] = spot(S0, a, b); items.push({ k: 'ball', s: S0, x, y, c: HUE[i % 5] }); }); items.sort((a, b) => a.s - b.s);
    s = ST; sp = V * .55; time = ox = oy = vx = vy = tx = ty = turbo = combo = count = moved = fin = kick = 0; sparks = []; trail = [[], []]; num.textContent = 0; trk.style.transform = 'scaleX(0)'; keys.clear();
  };
  S.shut = (i, j, d) => j === 3 && ((i === 2 && d === 0) || (i === 3 && d === 2));      // дорога посадки для машинок закрита
  const CT = night ? [.55, .6, .95] : [1.55, 1.55, 1.5], CL = [[-3.5, -13, 2.2, 1.3], [8.5, -12, 1.6, 1.7], [-13, -6, .4, 2.6], [14, -4, 3.6, 2.4], [-15, 5, 4.6, 2.8], [15, 8, 1.2, 3], [-11, 17, 2.6, 2.6], [2, 21, 4.4, 3.4], [12, 18, 5.4, 2.6], [-22, -14, 6, 4], [22, -16, 7, 4.2], [24, 24, 8, 4.6], [-22, 24, 7.5, 4.4], [6, -19, -.6, 1.8], [-6, -20, .2, 2.2]].map(([x, y, z, k], i) => ({ x, y, z, k, a: i * 2.4 }));
  const dust = Array.from({ length: calm ? 0 : 46 }, () => ({ s: rnd(0, 9), x: rnd(-1.6, 1.6), y: rnd(-1.2, 1.4) }));

  const shut = () => { box.classList.remove('on'); box.replaceChildren(); };
  const card = (html, act) => { box.innerHTML = html; box.classList.add('on'); for (const [k, f] of Object.entries(act)) box.querySelector(k)?.addEventListener('click', f); box.querySelector('.btn')?.focus({ preventScroll: true }); };
  const HOW = touch ? t('Ведіть пальцем по екрану', 'Slide your finger across the screen') : t('Ведіть мишею або стрілками', 'Steer with the mouse or arrow keys');
  const run = () => { wake(); shut(); reset(); state = 'run'; if (near1 < .5) near1 = 0; tag.textContent = t('Ви', 'You'); wind(1.4, 220, 900, .05); say(HOW, 4200); cv.focus?.(); };
  const intro = () => { const b = read('rwg-flight'); card(`<h2>${t('Ви пілот', 'You’re the pilot')}</h2><p>${t('Літачок сам летить вулицями містечка. Ведіть його вбік, угору та вниз і збирайте зірки.', 'The plane follows the streets by itself. Move it sideways, up and down, and collect the stars.')}</p><p class="how">${HOW}. ${t('Кільця розганяють, кульки дають по три зірки.', 'Rings speed you up, balloons give three stars.')}</p>${b ? `<p class="how">${t('Ваш рекорд', 'Your best')}: <b>${b} ${t('із', 'of')} ${total}</b></p>` : ''}<button class="btn go" type="button">${t('Полетіли', 'Take off')}</button>`, { '.go': run }); };
  const finish = () => {
    state = 'end'; ui.done?.(time, count); [0, 2, 4, 5, 7, 9].forEach((n, i) => note(tone(n), i * .11, .32, 'triangle', .07)); const old = read('rwg-flight'), best = count > old; if (best) save('rwg-flight', count); const k = count / total;
    if (!calm) for (let i = 0; i < 44; i++) { const c = document.createElement('i'); c.className = 'conf'; c.style.cssText = `left:${random() * 100}%;background:${['#2B39F0', '#FFC53D', '#FF6B4A', '#4FC3A1', '#fff'][i % 5]};animation-delay:${random() * .9}s;--r:${random() * 900 - 450}deg;--x:${random() * 160 - 80}px`; hud.append(c); setTimeout(() => c.remove(), 4200); }
    setTimeout(() => state === 'end' && card(`<p class="how">${best && old ? t('Новий рекорд', 'New record') : t('Посадка!', 'Landed!')}</p><p class="big">${STAR}${count}<small>${t('із', 'of')} ${total}</small></p><p>${k > .9 ? t('Політ майстра!', 'A master’s flight!') : k > .6 ? t('Чудовий політ!', 'Great flight!') : t('Гарний початок.', 'A good start.')}${!best && old ? ` ${t('Рекорд', 'Best')}: ${old}.` : ''}</p><p>${t('Ви пролетіли повз 11 наших робіт і сіли біля вільної ділянки. Вона чекає на ваш проєкт.', 'You flew past 11 pieces of our work and landed by an empty plot. It’s waiting for your project.')}</p><button class="btn talk" type="button">${t('Обговорити проєкт', 'Discuss a project')}</button><button class="btn line again" type="button">${t('Летіти ще раз', 'Fly again')}</button>`, { '.talk': ui.contact, '.again': run }), 900);
  };

  // --- керування: миша веде без натискання, палець веде відносно місця дотику, клавіші зсувають
  const KEY = { ArrowRight: 'r', KeyD: 'r', ArrowLeft: 'l', KeyA: 'l', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' }, R = .85, U = .55;
  const kd = e => { if (e.key === 'Escape') { e.preventDefault(); return ui.shut(); } const k = KEY[e.code]; if (!k || state !== 'run') return; e.preventDefault(); keys.add(k); }, ku = e => { const k = KEY[e.code]; if (k) keys.delete(k); };
  let hold = null; const pd = e => { if (e.pointerType === 'mouse' || state !== 'run') return; hold = { id: e.pointerId, x: e.clientX, y: e.clientY, tx, ty }; try { cv.setPointerCapture(e.pointerId); } catch {} };
  const pm = e => { if (state !== 'run') return; const [W, Hh] = w.size(); if (e.pointerType === 'mouse') { tx = clamp((e.clientX - W / 2) / (W * .3), -1, 1) * R; ty = clamp((Hh * .52 - e.clientY) / (Hh * .3), -1, 1) * U; moved++; } else if (hold?.id === e.pointerId) { const m = min(W, Hh); tx = clamp(hold.tx + (e.clientX - hold.x) / (m * .4) * R, -R, R); ty = clamp(hold.ty - (e.clientY - hold.y) / (m * .4) * U, -U, U); if (abs(tx) === R || abs(ty) === U) { hold.x = e.clientX; hold.y = e.clientY; hold.tx = tx; hold.ty = ty; } moved++; } };
  const pu = e => { if (hold?.id === e.pointerId) hold = null; }, sz = () => { w.fit(); big = w.size()[0] > 760 ? 1 : 0; };
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('resize', sz); cv.addEventListener('pointerdown', pd); addEventListener('pointermove', pm); cv.addEventListener('pointerup', pu); cv.addEventListener('pointercancel', pu); cv.style.cursor = 'default'; cv.style.touchAction = 'none';
  q('.quit').addEventListener('click', ui.shut); snd.addEventListener('click', () => { mute = !mute; save('rwg-mute', mute ? 1 : 0); sayMute(); });

  const burst = (p, c, n, k = 1) => { for (let i = 0; i < (calm ? n / 3 : n); i++) { const a = random() * 2 * PI, b = rnd(-1, 1), z = sqrt(1 - b * b), m = rnd(.4, 1.3) * k; sparks.push({ p: [...p], v: [cos(a) * z * m, sin(a) * z * m, b * m + .3], l: 1, d: rnd(1.4, 2.6), z: rnd(.05, .12), c }); } };
  const pips = new Map(); let mat = null, pos = [0, 0, 0], F = [1, 0, 0], RR = [0, -1, 0];

  const step = dt => {
    u += dt; const f0 = fwd(s); if (state === 'run' || state === 'end') near1 = max(0, near1 - dt / (calm ? .4 : 1.5));
    if (state === 'run') {
      time += dt; turbo = max(0, turbo - dt); const left = END - s, goal = min(V * (1 + .62 * ease(clamp(turbo * 1.6))) * (calm ? .85 : 1), max(.12, left * .95)); sp = mix(sp, goal, 1 - exp(-dt * 3.2)); s = min(END, s + sp * dt); trk.style.transform = `scaleX(${clamp((s - ST) / (END - ST)).toFixed(3)})`;
      if (keys.size) { const m = 2.9 * dt; tx = clamp(tx + (keys.has('r') - keys.has('l')) * m, -R, R); ty = clamp(ty + (keys.has('u') - keys.has('d')) * m * .7, -U, U); moved++; } if (left < .16) finish();
    } else if (state === 'end') { sp = mix(sp, 0, .1); fin = min(1, fin + dt / 1.8); } else { s = ST + .12 * sin(u * .7); sp = V * .3; }
    const [gx, gy] = fit(s, tx, ty); for (let i = 0; i < 2; i++) { const h = dt / 2; vx += ((gx - ox) * 95 - vx * 18) * h; vy += ((gy - oy) * 95 - vy * 18) * h; ox += vx * h; oy += vy * h; } if (state === 'ready') { ox = .03 * sin(u * 1.1); oy = .05 * sin(u * 1.6); vx = vy = 0; }
    F = fwd(s); RR = rgt(F); pos = place(s, ox, oy); let turn = atan2(f0[0] * F[1] - f0[1] * F[0], f0[0] * F[0] + f0[1] * F[1]) / max(dt, .004); const g = land(s), a1 = fwd(s + .5), bend = atan2(F[0] * a1[1] - F[1] * a1[0], F[0] * a1[0] + F[1] * a1[1]);
    const q1 = 1 - exp(-dt * 9); roll = mix(roll, clamp(vx * .42 - bend * 1.1, -.95, .95) * g + (state === 'ready' ? .08 * sin(u * 1.1) : 0), q1); yaw = mix(yaw, clamp(-vx * .22, -.4, .4) * g, q1); pitch = mix(pitch, clamp(vy * .35, -.4, .4) * g, q1); blade += dt * (6 + sp * 16) * (state === 'end' ? max(0, 1 - fin * 1.1) : 1); kick = max(0, kick - dt * 1.7);
    const head = atan2(F[1], F[0]) + yaw, climb = atan2(F[2], hypot(F[0], F[1])) * g + pitch; mat = mul(T(...pos), mul(Rz(head), mul(Ry(-climb), mul(Rx(roll), Sc(SIZE)))));
    const on = (x, y, z) => [0, 1, 2].map(k => mat[k] * x + mat[4 + k] * y + mat[8 + k] * z + mat[12 + k]);

    // --- що назбирали
    if (state === 'run') for (const o of items) {
      if (o.off) continue; const d = o.s - s; if (d > 1.7) break; const e = hypot(o.x - ox, o.y - oy);
      if (o.k === 'star' && d > 0 && e < .32) { const m = 1 - exp(-dt * 9); o.x = mix(o.x, ox, m); o.y = mix(o.y, oy + .03, m); }
      if (d < .1) { const p = place(o.s, o.x, o.y); o.off = 1; if (o.k === 'star') { if (e < .25) { count++; combo++; note(tone(min(combo - 1, 14)), 0, .2, 'triangle', .085); note(tone(min(combo - 1, 14)) * 2, .02, .12, 'sine', .03); burst(p, [1, .8, .25], 9); bump(); } else combo = 0; }
        if (o.k === 'ring' && e < .34) { turbo = TURBO; kick = 1; wind(.9, 300, 2400, .16); [7, 9, 12].forEach((n, i) => note(tone(n), i * .05, .18, 'sine', .05)); for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI, c = add(add(p, RR, cos(a) * .43), [0, 0, 1], sin(a) * .43); sparks.push({ p: c, v: add(add([0, 0, 0], RR, cos(a) * 1.1), [0, 0, 1], sin(a) * 1.1), l: 1, d: 1.9, z: .09, c: [.55, .85, 1] }); } if (navigator.vibrate) navigator.vibrate(18); }
        if (o.k === 'ball') { if (e < .3) { count += 3; bump('+3'); note(190, 0, .09, 'square', .06); wind(.16, 1800, 500, .22); [4, 6, 8].forEach((n, i) => note(tone(n), .04 + i * .05, .16, 'triangle', .06)); burst(p, o.c, 26, 1.5); } else o.off = 0; if (o.off === 0) o.off = d < -1.2 ? 1 : 0; } }
    }
    if (state === 'run' && moved > 12 && time > 1.6 && toast.textContent === HOW) toast.classList.remove('on');

    // --- малюємо: зірки, кільця, кульки, хмари, літачок
    const P = S.props = [], D = S.dots = []; S.strips = []; const faceZ = p => atan2(p[1] - eye[1], p[0] - eye[0]);
    for (const o of items) { const d = o.s - s; if (o.off || d < -1 || d > 17) continue; const p = place(o.s, o.x, o.y), k = ease(clamp((17 - d) / 4)); if (o.k === 'star') { P.push({ k: 'star', m: mul(T(p[0], p[1], p[2] + .025 * sin(u * 3 + o.s * 2)), mul(Rz(faceZ(p) + .55 * sin(u * 2.2 + o.s * 1.4)), Sc(1.12 * k))) }); D.push([...p, .42, 1, .78, .25, .3 * k]); } else if (o.k === 'ring') { const f = fwd(o.s), b = 1 + .04 * sin(u * 6); P.push({ k: 'ring', m: mul(T(...p), mul(Rz(atan2(f[1], f[0])), Sc(k * b))), tint: [.45, .8, 1] }); for (let i = 0; i < 6; i++) { const a = u * 2.4 + i * PI / 3, c = add(add(p, rgt(f), cos(a) * .43 * k), [0, 0, 1], sin(a) * .43 * k); D.push([...c, .2, .6, .88, 1, .9]); } } else P.push({ k: 'ball', m: mul(T(p[0], p[1], p[2] + .04 * sin(u * 1.7 + o.s)), mul(Rx(.12 * sin(u * 1.3 + o.s)), Sc(1.15 * k))), tint: night ? [o.c[0] * 2.7, o.c[1] * 2.3, o.c[2] * 1.4] : o.c }); }
    const L = night ? [3.3, 2.7, 1.5] : [1.06, 1.06, 1.06]; for (const c of CL) P.push({ k: 'cloud', m: mul(T(c.x + sin(u * .05 + c.a) * .8, c.y, c.z), mul(Rz(c.a), Sc(c.k * 4))), tint: CT });
    const look = near1 > 0 ? ease(near1) : 0, hd = mix(sin(u * .9) * .12 + clamp(vx * -.3, -.5, .5), state === 'end' ? 0 : -1.75 + .1 * sin(u * 1.4), state === 'ready' ? 1 : look) - (state === 'end' ? 1.2 * ease(fin) : 0);
    P.push({ k: 'plane', m: mat, tint: L }, { k: 'head', m: mul(mat, mul(T(-.05, 0, .29), mul(Rz(hd), Ry(.05 * sin(u * 2.1))))), tint: L }, { k: 'blade', m: mul(mat, Rx(blade)), tint: L });
    if (pos[1] > -8.3) S.shade = [{ m: mul(T(pos[0], pos[1], .036), mul(Rz(head), Sc(.24, .34, 1))), a: .5 * clamp(1.3 - pos[2] * .35) }]; else S.shade = [];

    // шарф розвівається за пілотом, від крил тягнуться сліди
    const strip = (pts, half, c, side) => { const a = new Float32Array(pts.length * 14); pts.forEach((p, i) => { const n = side ? side(i) : [0, 0, 1], h = typeof half === 'function' ? half(i / (pts.length - 1)) : half, al = c[3] * (c[4] ? 1 - i / (pts.length - 1) : 1); for (const z of [0, 1]) { const o = (i * 2 + z) * 7, k = z ? h : -h; a[o] = p[0] + n[0] * k; a[o + 1] = p[1] + n[1] * k; a[o + 2] = p[2] + n[2] * k; a[o + 3] = c[0]; a[o + 4] = c[1]; a[o + 5] = c[2]; a[o + 6] = al; } }); S.strips.push(a); };
    const up = [mat[8] / SIZE, mat[9] / SIZE, mat[10] / SIZE], flap = clamp(sp / V, .25, 1.4); scarf = Array.from({ length: 15 }, (_, i) => on(-.12 - i * .05 * min(1, flap), .05 + .011 * i * sin(u * 11 - i * .5), .27 - .008 * i * (2 - flap) + .008 * i * sin(u * 9 - i * .55))); const sc = night ? 1 : .96; strip(scarf, k => .02 * (1 + k * .5), [1 * sc, .36 * sc, .24 * sc, 1], () => add(up, RR, .5));
    if (state === 'run' && !calm) { const tip = [on(.0, .74, .01), on(.0, -.74, .01)]; tip.forEach((p, i) => { trail[i].unshift(p); if (trail[i].length > 34) trail[i].pop(); if (trail[i].length > 3) strip(trail[i], .011, [1, 1, 1, clamp(.22 + abs(roll) * .7 + turbo * .5, 0, .9), 1]); }); }
    for (const k of sparks) { k.l -= dt * k.d; k.p = add(k.p, k.v, dt); k.v[2] -= dt * 1.2; } sparks = sparks.filter(k => k.l > 0); for (const k of sparks) D.push([...k.p, k.z * (.5 + k.l * .5) * 1.6, ...k.c, k.l]);
    for (const k of dust) { k.s -= dt * sp * 1.15; if (k.s < -1.4) { k.s += 10; k.x = rnd(-1.6, 1.6); k.y = rnd(-1.2, 1.4); } const p = place(min(LEN, max(0, s + k.s)), k.x, k.y), a = clamp((8 - k.s) / 3) * clamp((k.s + 1.4) / .6); D.push([...p, .035, 1, 1, 1, a * (night ? .5 : .75)]); }
    if (eng) { eng[0].frequency.setTargetAtTime(52 + sp * 17 + abs(vx) * 5, ac.currentTime, .06); eng[1].frequency.setTargetAtTime(53.500 + sp * 17.300, ac.currentTime, .06); eng[2].frequency.setTargetAtTime(210 + sp * 90, ac.currentTime, .1); eng[3].gain.setTargetAtTime(state === 'run' ? .035 : state === 'end' ? .035 * max(0, 1 - fin * 1.300) : .012, ac.currentTime, .15); } if (state === 'run') music();
    camera(dt);
  };
  let pop = 0; const bump = x => { num.textContent = count; got.classList.remove('hit'); void got.offsetWidth; got.classList.add('hit'); if (x) { const e = document.createElement('i'); e.className = 'plus'; e.textContent = x; got.append(e); setTimeout(() => e.remove(), 900); } };

  // --- камера: спершу збоку, щоб побачити пілота, потім за хвостом, на посадці біля щита
  let eye = [0, 0, 0], cr = 0; const camera = dt => {
    const [W, Hh] = w.size(), tall = Hh > W * 1.1, back = (tall ? 1.95 : 1.5) + .22 * kick, k = ease(near1), e = ease(fin); let f = max(W / 2 / .8, Hh / 2 / (tall ? .84 : .8)) * (1 - (calm ? 0 : .15 * ease(clamp(turbo * 1.6))));
    let p = add(place(s - back, ox * .62, oy * .6 + (tall ? .55 : .46)), [0, 0, 0]), l = place(min(LEN, s + 1.9), ox * .5, oy * .45 + (tall ? .02 : .1)), sx = 0, sy = 0; if (tall) l = lrp(l, add(pos, [0, 0, .12]), .7); if (s - back < 0) p = add(p, fwd(0), s - back);
    if (k > 0) { p = lrp(p, add(add(add(pos, F, big ? -.55 : -.62), RR, big ? .92 : 1.02), [0, 0, .2]), k); l = lrp(l, add(pos, [0, 0, .06]), k); sx = (big ? W * .17 : 0) * k; sy = (big ? 0 : -Hh * .17) * k; }
    if (e > 0) { p = lrp(p, tall ? [5.2, 6.55, 1.2] : [5.2, 6.62, 1.02], e); l = lrp(l, tall ? [5.55, 8.4, .5] : [5.62, 8.45, .42], e); sx = (big ? W * .21 : 0) * e; sy = (big ? 0 : -Hh * .2) * e; f *= 1 - (tall ? .24 : .04) * e; }
    const sh = calm ? 0 : kick * .012; p = add(p, [sin(u * 61) * sh, sin(u * 53) * sh, sin(u * 71) * sh]); cr = mix(cr, calm ? 0 : roll * .22 * (1 - k) * (1 - e), 1 - exp(-dt * 7));
    const d = nrm(sub(p, l)); let r = nrm(crs([0, 0, 1], d)), up = crs(d, r); const c = cos(cr), n = sin(cr); [r, up] = [add([r[0] * c, r[1] * c, r[2] * c], up, -n), add([up[0] * c, up[1] * c, up[2] * c], r, n)]; eye = p; S.free = { p, r, u: up, d, f, ox: sx, oy: sy, near: .06, far: 95 };
  };
  const hid = (k, c, z) => w.keys.some(o => { if (o === k) return false; const b = H.cell[o], lo = [b[0] - 1.5, b[1] - 1.4, 0], hi = [b[0] + 1.5, b[1] + 1.4, H.top[o] * .62], g = [c[0] - eye[0], c[1] - eye[1], z - eye[2]]; let a = 0, e = .9; for (let i = 0; i < 3; i++) { let m = (lo[i] - eye[i]) / g[i], n = (hi[i] - eye[i]) / g[i]; if (m > n) [m, n] = [n, m]; a = max(a, m); e = min(e, n); } return a < e; });
  const HI = { giant: 3.05, doc: H.top.doc * .98 };      // назва над мордою, а не на ній
  const labels = () => {      // біля будинків, повз які летимо, коротко назва
    const [W, Hh] = w.size(), top = [], put = (e, x, y) => { e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; };
    if (state === 'run' && near1 < .3) for (const k of w.keys) { const c = H.cell[k], z = HI[k] || min(2.15, H.top[k] * .72), d = hypot(c[0] - eye[0], c[1] - eye[1]); if (d > 8.5 || d < 2.4) continue; const p = w.project(c[0], c[1], z); if (p[2] < 1.500 || p[0] < 60 || p[0] > W - 60 || p[1] < 90 || p[1] > Hh * .7) continue; if (!hid(k, c, z)) top.push([d, k, p]); }
    top.sort((a, b) => a[0] - b[0]); const now = new Set(); for (const [d, k, p] of top.slice(0, big ? 2 : 1)) { now.add(k); let e = pips.get(k); if (!e) { e = document.createElement('span'); e.className = 'pin' + (k === 'plot' ? ' yours' : ''); e.textContent = ui.names[k]; pins.append(e); pips.set(k, e); } e.classList.add('on'); put(e, p[0], p[1]); } for (const [k, e] of pips) if (!now.has(k)) e.classList.remove('on');
    const m = w.project(pos[0], pos[1], pos[2] + .34); tag.hidden = !(state === 'ready' || time < 3.5) || state === 'end'; put(tag, m[0], m[1] - 4);
  };

  // --- кадр: власний цикл; повільному пристрою малюємо менше пікселів
  let raf = 0, last = performance.now(), n = 0, sum = 0, slow = 0; const frame = now => { raf = requestAnimationFrame(frame); const gap = now - last; last = now; if (document.hidden) return; const dt = min(.05, gap / 1000); step(dt); w.draw(dt, calm ? dt * .5 : dt); labels(); if (gap < 200 && slow < 2 && ++n > 15) { sum += gap; if (n === 75) { if (sum / 60 > 21) { w.dpr(slow ? 1 : 1.25); w.fit(); slow++; } n = sum = 0; } } };
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (raf) ui.shut(); }); const vis = () => { if (document.hidden) ac?.suspend?.(); else if (state === 'run') ac?.resume?.(); }; document.addEventListener('visibilitychange', vis);
  sz(); reset(); step(.016); w.draw(0, 0); intro(); labels(); raf = requestAnimationFrame(frame);
  const stop = () => { cancelAnimationFrame(raf); raf = 0; removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('resize', sz); removeEventListener('pointermove', pm); document.removeEventListener('visibilitychange', vis); clearTimeout(hush); hud.remove(); w.free(); ac?.close?.().catch(() => {}); };
  const me = { stop, run, get info() { return { state, s, time, count, total, combo, ox, oy, sp, end: END, next: items.find(o => !o.off && o.s > s + .12) }; }, step, aim(x, y) { tx = x; ty = y; moved++; }, jump(x) { s = x; items.forEach(o => { if (o.s < x) o.off = 1; }); }, w }; if (location.hostname === 'localhost') window.__game = me; return me;
}
