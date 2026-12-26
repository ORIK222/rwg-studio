// Мінігра «Кур'єр»: розвезти 11 посилок кварталами-проєктами й приїхати на ділянку «Ваш проєкт»
const v = new URL(import.meta.url).search, { T, Rz, Rx, Sc, mul, clamp, mix, ease } = await import('./town.js' + v);
const { PI, abs, sin, min, max, hypot, exp, floor, random } = Math, SPEED = 3.9, FAST = 6.4, GOLD = 36, SILVER = 50, D = 62;

export function start(w, ui) {
  const en = ui.lang === 'en', t = (uk, e) => en ? e : uk, { S, H, cam } = w, P = H.P, { viewer, cv, calm } = ui, all = w.keys.filter(k => k !== 'plot'), num = s => en ? s.toFixed(1) : s.toFixed(1).replace('.', ',');
  const read = () => { try { return +localStorage.getItem('rwg-courier') || 0; } catch { return 0; } }, save = (k, x) => { try { localStorage.setItem(k, x); } catch {} };
  const hud = document.createElement('div'); hud.className = 'hud';
  hud.innerHTML = `<div class="gbar"><button class="back quit" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5l-7 7 7 7M4 12h16"/></svg>${t('До містечка', 'Back to town')}</button><p class="got"><b>0</b> / ${all.length + 1}</p><p class="clock">0${en ? '.' : ','}0</p><button class="snd" type="button"></button></div><div class="pins" aria-hidden="true"></div><p class="toast" role="status"></p><div class="card-box" role="dialog" aria-modal="true" tabindex="-1"></div>`;
  viewer.append(hud); const q = s => hud.querySelector(s), box = q('.card-box'), pins = q('.pins'), toast = q('.toast'), clock = q('.clock'), got = q('.got b'), snd = q('.snd');

  // --- звук: кілька коротких нот, без файлів
  let ac = null, mute = false; try { mute = localStorage.getItem('rwg-mute') === '1'; } catch {} const sayMute = () => { snd.textContent = mute ? t('Звук вимкнено', 'Sound off') : t('Звук', 'Sound on'); snd.setAttribute('aria-pressed', !mute); }; sayMute();
  const note = (f, at = 0, d = .12, type = 'triangle', g = .09) => { if (mute || !ac) return; const o = ac.createOscillator(), a = ac.createGain(), s = ac.currentTime + at; o.type = type; o.frequency.value = f; a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(g, s + .012); a.gain.exponentialRampToValueAtTime(.0008, s + d); o.connect(a).connect(ac.destination); o.start(s); o.stop(s + d + .03); };
  const tune = { drop: () => [523, 659, 784].forEach((f, i) => note(f, i * .07, .16)), turbo: () => [392, 587, 880].forEach((f, i) => note(f, i * .045, .1, 'square', .035)), crash: () => { note(150, 0, .22, 'sawtooth', .07); note(96, .06, .25, 'square', .05); }, win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, i * .12, .26)), turn: () => note(330, 0, .05, 'sine', .035) };

  // --- фургон
  const van = S.van = new w.Car(3, 3, 2, P / 2, 0, null, 'van'), cell = k => H.cell[k], spot = k => [cell(k)[0], cell(k)[1] - P / 2]; Object.assign(van, { v: 0, ln: .18, flip: 0, lean: 0, extra: [] });
  let state = 'ready', req = null, time = 0, turbo = 0, hurt = 0, stun = 0, shake = 0, left = [], open = [], done = 0, coins = [], fly = [], held = [], u = 0;
  van.steer = () => { const i = van.i + w.dirs[van.d][0], j = van.j + w.dirs[van.d][1], can = d => w.open(i, j, d); if (req !== null && req !== (van.d + 2) % 4 && can(req)) { const r = req; req = held.length ? held[held.length - 1] : null; if (r !== van.d) tune.turn(); return r; } if (can(van.d)) return van.d; const s = [(van.d + 3) % 4, (van.d + 1) % 4].filter(can); return s[s.length > 1 ? +(near(i, j, s[1]) < near(i, j, s[0])) : 0]; };
  const near = (i, j, d) => { const x = w.RX[i] + w.dirs[d][0] * P / 2, y = w.RY[j] + w.dirs[d][1] * P / 2; return min(...open.map(o => hypot(spot(o.k)[0] - x, spot(o.k)[1] - y))); };
  van.model = () => mul(T(van.x, van.y, .03 + .03 * abs(sin(u * 17)) * min(1, van.v / 3)), mul(Rz(van.a + van.flip), mul(Rx(van.lean), Sc(1.16 + turboK() * .1, 1.16, 1.16 - turboK() * .05)))); const turboK = () => clamp(turbo * 3);
  const want = d => { if (state === 'ready' || state === 'end') return; if (state === 'set') { state = 'run'; toast.classList.remove('on'); } req = d; };

  const pin = k => { const e = document.createElement('span'); e.className = 'pin' + (k === 'plot' ? ' yours' : ''); e.textContent = ui.names[k]; pins.append(e); return { k, e, r: 0 }; };
  const more = () => { while (open.length < 3 && left.length) { const far = left.filter(k => !open.some(o => o.k === k) && hypot(spot(k)[0] - van.x, spot(k)[1] - van.y) > 3), k = (far.length ? far : left)[floor(random() * (far.length || left.length))]; left.splice(left.indexOf(k), 1); open.push(pin(k)); } if (!open.length && !left.length && done === all.length) { open.push(pin('plot')); say(t('Усе розвезли! Тепер на ділянку «Ваш проєкт»', 'All delivered! Now drive to “Your project”'), 3200); } };
  const coin = () => { for (let n = 0; n < 40; n++) { const hz = random() < .5, i = floor(random() * (hz ? 3 : 4)), j = floor(random() * (hz ? 5 : 4)), x = hz ? w.RX[i] + P / 2 : w.RX[i], y = hz ? w.RY[j] : w.RY[j] + P / 2; if (hypot(x - van.x, y - van.y) > 3 && !coins.some(c => hypot(c.x - x, c.y - y) < 2)) return coins.push({ x, y, b: 0 }); } };
  let hush = 0; const say = (s, ms = 1900) => { toast.textContent = s; toast.classList.add('on'); clearTimeout(hush); hush = setTimeout(() => toast.classList.remove('on'), ms); };
  const reset = () => { pins.replaceChildren(); left = [...all]; open = []; coins = []; fly = []; done = 0; time = turbo = hurt = stun = 0; req = null; held = []; Object.assign(van, { i: 3, j: 3, d: 2, s: P / 2, nd: null, v: 0, flip: 0, ln: .18 }); van.place(); got.textContent = 0; clock.textContent = num(0); more(); for (let i = 0; i < 4; i++) coin(); };

  const shut = () => { box.classList.remove('on'); box.replaceChildren(); };
  const card = (html, act) => { box.innerHTML = html; box.classList.add('on'); for (const [s, f] of Object.entries(act)) box.querySelector(s)?.addEventListener('click', f); box.querySelector('.btn')?.focus({ preventScroll: true }); };
  const run = () => { ac ??= window.AudioContext ? new AudioContext() : null; ac?.resume?.().catch(() => {}); shut(); reset(); state = 'set'; say(matchMedia('(pointer: coarse)').matches ? t('Проведіть пальцем, куди їхати', 'Swipe where to go') : t('Стрілки або WASD, можна й мишею', 'Arrows or WASD, the mouse works too'), 6000); cv.focus?.(); };
  const intro = () => { state = 'ready'; const b = read(); card(`<h2>${t('Кур’єр містечка', 'Town courier')}</h2><p>${t('Розвезіть 11 посилок. Кожен квартал тут наша робота, а остання зупинка чекає на ваш проєкт.', 'Deliver 11 parcels. Every block here is our work, and the last stop is waiting for your project.')}</p><p class="how">${t('Заїжджайте в жовті кола в будь-якому порядку. Монети дають турбо.', 'Drive into the yellow circles in any order. Coins give you a turbo boost.')}</p>${b ? `<p class="how">${t('Ваш рекорд', 'Your best')}: <b>${num(b)} ${t('с', 's')}</b></p>` : ''}<button class="btn go" type="button">${t('Поїхали', 'Let’s go')}</button>`, { '.go': run }); };
  const finish = () => {
    state = 'end'; tune.win(); const old = read(), best = !old || time < old; if (best) save('rwg-courier', time.toFixed(2)); const m = time <= GOLD ? t('Золото! Швидше майже нікуди.', 'Gold! It hardly gets faster.') : time <= SILVER ? t('Срібло. До золота зовсім трохи.', 'Silver. Gold is very close.') : t('Усе на місці. Спробуєте швидше?', 'Everything arrived. Can you go faster?');
    if (!calm) for (let i = 0; i < 44; i++) { const c = document.createElement('i'); c.className = 'conf'; c.style.cssText = `left:${random() * 100}%;background:${['#2B39F0', '#FFC53D', '#FF6B4A', '#4FC3A1', '#fff'][i % 5]};animation-delay:${random() * .9}s;--r:${random() * 900 - 450}deg;--x:${random() * 160 - 80}px`; hud.append(c); setTimeout(() => c.remove(), 4200); }
    setTimeout(() => state === 'end' && card(`<p class="how">${best && old ? t('Новий рекорд', 'New record') : t('Усі посилки доставлено', 'All parcels delivered')}</p><p class="big">${num(time)} ${t('с', 's')}</p><p>${m}${!best ? ` ${t('Рекорд', 'Best')}: ${num(old)} ${t('с', 's')}.` : ''}</p><p>${t('Ви щойно об’їхали 11 наших робіт. Ця ділянка вільна для вашого проєкту.', 'You have just driven past 11 pieces of our work. This plot is free for your project.')}</p><button class="btn talk" type="button">${t('Обговорити проєкт', 'Discuss a project')}</button><button class="btn line again" type="button">${t('Ще раз', 'Play again')}</button>`, { '.talk': ui.contact, '.again': run }), 1100);
  };
  const deliver = o => {
    o.e.remove(); open.splice(open.indexOf(o), 1); done++; got.textContent = done; tune.drop(); fly.push({ k: o.k, t: 0, x: van.x, y: van.y }); if (o.k === 'plot') return finish(); say(`${ui.names[o.k]}: ${ui.kinds[o.k]}`); more();
  };

  // --- керування: клавіші, свайпи, клік у бік, куди їхати
  const KEY = { ArrowRight: 0, KeyD: 0, ArrowUp: 1, KeyW: 1, ArrowLeft: 2, KeyA: 2, ArrowDown: 3, KeyS: 3 };
  const kd = e => { if (e.key === 'Escape') { e.preventDefault(); return ui.shut(); } const d = KEY[e.code]; if (d === undefined || state === 'ready' || state === 'end') return; e.preventDefault(); if (!e.repeat) { held = held.filter(x => x !== d); held.push(d); want(d); } }, ku = e => { const d = KEY[e.code]; if (d !== undefined) held = held.filter(x => x !== d); };
  let p0 = null, swiped = false; const pd = e => { p0 = [e.clientX, e.clientY]; swiped = false; }, pm = e => { if (!p0) return; const dx = e.clientX - p0[0], dy = e.clientY - p0[1]; if (max(abs(dx), abs(dy)) < 20) return; swiped = true; want(abs(dx) > abs(dy) ? (dx > 0 ? 0 : 2) : (dy > 0 ? 3 : 1)); p0 = [e.clientX, e.clientY]; };
  const pu = e => { if (p0 && !swiped && e.type === 'pointerup') { const a = w.project(van.x, van.y, .3), dx = e.clientX - a[0], dy = e.clientY - a[1]; want(abs(dx) > abs(dy) ? (dx > 0 ? 0 : 2) : (dy > 0 ? 3 : 1)); } p0 = null; };
  addEventListener('keydown', kd); addEventListener('keyup', ku); cv.addEventListener('pointerdown', pd); cv.addEventListener('pointermove', pm); cv.addEventListener('pointerup', pu); cv.addEventListener('pointercancel', pu); cv.style.cursor = 'default';
  q('.quit').addEventListener('click', ui.shut); snd.addEventListener('click', () => { mute = !mute; save('rwg-mute', mute ? 1 : 0); sayMute(); });
  reset(); intro();

  const step = dt => {
    u += dt; shake = max(0, shake - dt * 2.5); van.flip *= exp(-dt * 9);
    if (state === 'run') { time += dt; clock.textContent = num(time); }
    if (state === 'run') {
      turbo = max(0, turbo - dt); hurt = max(0, hurt - dt); stun = max(0, stun - dt); const goal = stun ? .3 : turbo ? FAST : SPEED; van.v = mix(van.v, goal, 1 - exp(-dt * (stun ? 14 : 5)));
      if (req !== null && req === (van.d + 2) % 4 && van.nd === null && van.s > .55 && van.s < P - .55) { const [dx, dy] = w.dirs[van.d]; van.i += dx; van.j += dy; van.d = req; van.s = P - van.s; van.flip = PI * (random() < .5 ? 1 : -1); van.v *= .45; req = null; tune.turn(); }
      // об'їзд: якщо попереду повільна машинка, а зустрічна смуга вільна, фургон обганяє сам
      const c = Math.cos(van.a), s = sin(van.a); let block = false, coming = false; for (const o of S.cars) { const ax = o.x - van.x, ay = o.y - van.y, f = ax * c + ay * s, l = ax * s - ay * c, same = Math.cos(o.a - van.a); if (f > -.9 && f < 2.6 && abs(l) < 1 && same > .7) block = true; if (f > -.6 && f < 4.2 && abs(l) < 1 && same < -.7) coming = true; } van.ln = mix(van.ln, block && !coming ? -.3 : .18, 1 - exp(-dt * 9));
      const a0 = van.a, d0 = van.d; van.step(dt, []); let da = van.a - a0; if (van.d !== d0) da = 0; van.lean = mix(van.lean, clamp(-da / max(dt, .001) * .05, -.22, .22), .2);
      for (const o of S.cars) { const ax = o.x - van.x, ay = o.y - van.y, f = ax * c + ay * s, l = ax * s - ay * c; if (!hurt && !o.up && abs(f) < .95 && abs(l) < .36) { hurt = 1.4; stun = .55; turbo = 0; shake = 1; o.up = 1; tune.crash(); } }
      for (const k of [...coins]) if (hypot(k.x - van.x, k.y - van.y) < .7) { coins.splice(coins.indexOf(k), 1); turbo = 1.6; tune.turbo(); coin(); }
      for (const o of [...open]) { const [x, y] = spot(o.k); if (abs(van.x - x) < .8 && abs(van.y - y) < .7) deliver(o); }
    } else if (state === 'end') { van.v = mix(van.v, 0, .1); }
    for (const o of S.cars) if (o.up) { o.up = max(0, o.up - dt * 1.15); o.z = 1.5 * 4 * o.up * (1 - o.up); o.roll = o.up * 2 * PI; if (!o.up) o.z = o.roll = 0; }
    // що намалювати цього кадру
    S.props = coins.map(k => (k.b = min(1, k.b + dt * 3), { k: 'coin', m: mul(T(k.x, k.y, .5 + .07 * sin(u * 4 + k.x)), mul(Rz(u * 3), Sc(1.5 * ease(k.b)))) }));
    for (const f of [...fly]) { f.t += dt * 1.9; const [x, y] = f.k === 'plot' ? [cell(f.k)[0] + .4, cell(f.k)[1] + .2] : [cell(f.k)[0], cell(f.k)[1] - 1]; if (f.t >= 1) { fly.splice(fly.indexOf(f), 1); w.lift[f.k] = .75; continue; } S.props.push({ k: 'cargo', m: mul(T(mix(f.x, x, f.t), mix(f.y, y, f.t), .9 + 2.6 * 4 * f.t * (1 - f.t) * .6), mul(Rz(f.t * 5), mul(Rx(f.t * 4), Sc(1.25)))) }); }
    const m = van.model(), n = state === 'end' ? 0 : min(3, all.length + 1 - done); van.extra = Array.from({ length: n }, (_, i) => ({ k: 'cargo', m: mul(m, mul(T(-.46 + i * .24, (i % 2 ? .1 : -.08), .94), mul(Rz(i * .5), Sc(.72)))) }));
    S.ground = open.map(o => (o.r = min(1, o.r + dt * 3), { x: spot(o.k)[0], y: spot(o.k)[1], r: (.82 + .06 * sin(u * 5)) * ease(o.r), c: o.k === 'plot' ? [1, .42, .29] : [1, .77, .16] }));
  };
  const after = () => { const [W, Hh] = w.size(), small = W < 700; for (const o of open) { const [x, y] = spot(o.k), p = w.project(x, y, .1); let X = p[0], Y = p[1] - (small ? 20 : 26); const hw = o.e.offsetWidth / 2 + 8, x1 = clamp(X, hw, W - hw), y1 = clamp(Y, 108, Hh - 12); o.e.classList.toggle('edge', abs(x1 - X) > 24 || abs(y1 - Y) > 24); o.e.style.transform = `translate(${x1.toFixed(1)}px,${y1.toFixed(1)}px) translate(-50%,-100%)`; } };
  const goal = ([W, Hh]) => {
    const small = W < 700 && Hh > W, top = 64, fit = min(W / 18.6, (Hh - top) / 24.4), z = small ? max(fit, W / 10.6) : fit, f = D * z, hx = max(0, 9.1 - W / 2 / z), hy = max(0, 11.8 - (Hh - top) / 2 / z / .88), j = calm ? 0 : shake * .12;
    return { x: (small ? clamp(van.x, -hx, hx) : van.x * .05) + j * sin(u * 70), y: H.OY + (small ? clamp(van.y - H.OY, -hy, hy) : (van.y - H.OY) * .05) + j * sin(u * 57), z: .6, az: -90, el: 62, f, cx: W / 2, cy: top + (Hh - top) * .485 };
  };
  const stop = () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); for (const [n, f] of [['pointerdown', pd], ['pointermove', pm], ['pointerup', pu], ['pointercancel', pu]]) cv.removeEventListener(n, f); cv.style.cursor = ''; hud.remove(); clearTimeout(hush); S.van = null; S.props = []; S.ground = []; for (const o of S.cars) { o.up = o.z = o.roll = 0; } ac?.close?.().catch(() => {}); };
  const me = { goal, step, after, stop, van, want, get info() { return { state, time, done, open: open.map(o => o.k), spots: open.map(o => spot(o.k)), coins }; }, run }; if (location.hostname === 'localhost') window.__game = me; return me;
}
