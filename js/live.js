// Живе містечко на сторінці: лягає точно на картинку, крутиться, підлітає до кварталу, відкриває гру
const v = new URL(import.meta.url).search, { load, clamp, mix, ease } = await import('./town.js' + v);

export async function init({ hero, city, viewer, panel, spots, cats, calm, theme, open }) {
  const phone = matchMedia('(max-width: 899px)'), big = Math.max(innerWidth, innerHeight) * devicePixelRatio > 1500 && innerWidth > 700 && (navigator.deviceMemory ?? 8) >= 4;
  const w = await load(document.body.dataset.assets, big, theme, v), { cam, S, H, keys } = w, D = 62, cv = w.cv; w.dpr(Math.min(Math.max(devicePixelRatio, 1.5), 2));
  let mode = 'home', key = '', from = null, t0 = 0, dur = 1, lost = false, still = calm, dirty = 0, off = { x: 0, y: 0 }, left = 0, hot = '', filter = '', wh = [1, 1], area = null, game = null, turn = 0;
  const drag = { az: 0, el: 0, zoom: 1 }, aim = { ...drag }, bgOf = () => { const m = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); S.bg = [1, 3, 5].map(i => parseInt(m.slice(i, i + 2), 16) / 255); };
  const wake = (ms = 1200) => { dirty = Math.max(dirty, performance.now() + ms); };

  const base = {};

  // --- куди дивиться камера в кожному режимі
  const measure = () => { const r = w.fit(), c = city.getBoundingClientRect(); wh = w.size(); if (mode === 'home') { for (const s of spots) { const e = s.firstElementChild; base[s.dataset.k] = [s.offsetLeft + e.offsetLeft + e.offsetWidth / 2, s.offsetTop + e.offsetTop + e.offsetHeight, e.offsetWidth / 2 + 6]; } left = r.left; off = { x: r.left - c.left, y: r.top - c.top }; area = { x: c.left - r.left, y: c.top - r.top, w: c.width }; } wake(); };
  const goals = {
    home() { const k = area.w / 2332; return { x: -.1, y: H.OY + .1, z: .55, az: -45 + drag.az + (still ? 0 : 1.6 * Math.sin(S.t * .35)), el: 33 + drag.el, f: 5266.67 * k, cx: area.x + 1196 * k, cy: area.y + 694 * k }; },
    view() {
      const p = panel.getBoundingClientRect(), a = p.top > 40 ? { x: 0, y: 0, w: wh[0], h: p.top } : { x: p.right, y: 0, w: wh[0] - p.right, h: wh[1] }, c = H.cell[key], top = H.top[key];
      return { x: c[0], y: c[1], z: top * .36, az: -45 + drag.az + (still ? 0 : 3 * Math.sin(S.t * .4)), el: 30 + drag.el, f: D * Math.min(a.w / 7.1, a.h / (4.4 + top)) * drag.zoom, cx: a.x + a.w / 2, cy: a.y + a.h * .54 };
    },
    dive() { const k = Math.max(wh[0] / 1440, wh[1] / 900); return { x: 2.4, y: -5, z: 1, az: -88, el: 21, f: 6200 * k, cx: wh[0] / 2, cy: wh[1] * .55 }; }      // поки вантажиться політ, містечко наближається з боку зльоту
  };
  const go = (m, ms = 1000) => { from = { ...cam }; t0 = performance.now(); dur = calm ? 1 : ms; mode = m; };
  const move = now => {
    const q = 1 - Math.exp(-.016 * 11); for (const k in drag) drag[k] = mix(drag[k], aim[k], calm ? 1 : q); const g = goals[mode]();
    if (!from) return Object.assign(cam, g); const u = clamp((now - t0) / dur), e = ease(u); for (const k in g) cam[k] = k === 'f' ? Math.exp(mix(Math.log(from.f), Math.log(g.f), e)) : mix(from[k], g[k], e);
    if (mode === 'view' && from.f > g.f * .6) cam.f *= 1 - .3 * Math.sin(Math.PI * e); if (u >= 1) from = null;
  };

  // --- підписи над кварталами
  const tag = Object.fromEntries(spots.map(s => [s.dataset.k, s]));
  const AT = { giant: [1.4, 2.2], mechat: [1.6, -1.6] };      // вперед і вбік від середини кварталу; решта стоїть на передньому куті
  const nudge = {};      // куди зсунуто табличку після повороту містечка
  const labels = () => {      // табличка стоїть біля переднього кута кварталу, як назва вулиці, і не затуляє будинок
    w.view(); const a = cam.az * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), far = clamp((Math.max(Math.abs(cam.az + 45), Math.abs(cam.el - 33) * 1.6) - 5) / 9), edge = H.C / 2 / Math.max(Math.abs(ux), Math.abs(uy));
    for (const k of keys) {
      const s = tag[k], c = H.cell[k], [f, q] = AT[k] || [2.95, 0], p = w.project(c[0] + ux * f - uy * q, c[1] + uy * f + ux * q, w.lift[k]), b = base[k], g = nudge[k] ||= [0, 0]; let to = [0, 0];
      if (far) for (let i = 0; i <= 12; i++) {      // повернули: шукаємо найнижче місце, де табличка лежить на своєму кварталі, а не на сусідньому будинку
        const d = i < 6 ? edge * (1 - i / 6) : 0, z = i < 6 ? 0 : H.top[k] * .72 * (i - 6) / 6, m = w.project(c[0] + ux * d, c[1] + uy * d, z + w.lift[k]);
        if (w.pick(m[0], m[1] - 6) === k && w.pick(m[0], m[1] - 24) === k) { to = [m[0] - p[0], m[1] - p[1]]; break; }
      }
      for (const i of [0, 1]) g[i] = calm ? to[i] * far : mix(g[i], to[i] * far, .2);
      const x = clamp(p[0] + g[0] + left, b[2], Math.max(b[2], innerWidth - b[2])) - left;      // табличка не виходить за край екрана
      s.firstElementChild.style.transform = `translate(${(x + off.x - b[0]).toFixed(1)}px,${(p[1] + g[1] + off.y - b[1]).toFixed(1)}px)`;
    }
  };
  const heat = k => { if (k === hot) return; hot = k; paintAll(); };
  const paintAll = () => { for (const k of keys) { const yes = !filter || cats[k]?.split(' ').includes(filter), on = mode === 'view' ? k === key : k === hot; w.want[k] = on && mode === 'home' ? .42 : filter && yes && mode === 'home' ? .26 : 0; w.wdim[k] = mode === 'view' ? (k === key ? 0 : .72) : mode === 'home' && !yes ? .92 : 0; tag[k].classList.toggle('hot', k === hot); tag[k].classList.toggle('off', !yes); tag[k].classList.toggle('yes', !!filter && yes); } S.wbase = mode === 'view' ? .5 : mode === 'home' && filter ? .35 : 0; wake(); };

  // --- кадр
  let last = performance.now(), seen = true, n = 0, sum = 0, raf = 0;
  const frame = now => {
    raf = requestAnimationFrame(frame); const gap = now - last; if (lost || document.hidden || mode === 'game' || (mode === 'home' && !seen)) { last = now; return; } if (still && now > dirty && !from) { last = now; return; }
    const dt = Math.min(.05, gap / 1000); last = now; move(now); w.draw(dt, still ? 0 : dt); if (mode === 'home') labels();
    if (mode === 'home' && ++n > 20 && n <= 100) { sum += gap; if (n === 100) { const ms = sum / 80; if (ms > 27) { w.dpr(1); measure(); if (ms > 45) api.still(true); } } }      // повільний пристрій: менше пікселів, а то й зовсім без руху
  };

  // --- пальці й миша
  let down = null, zoomed = new Map();
  const xy = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { if (mode === 'dive') return; zoomed.set(e.pointerId, e); down = { x: e.clientX, y: e.clientY, az: aim.az, el: aim.el, moved: false, id: e.pointerId }; api.touched = true; });
  cv.addEventListener('pointermove', e => {
    if (mode === 'dive') return; if (down && down.id === e.pointerId) { const dx = e.clientX - down.x, dy = e.clientY - down.y; if (!down.moved && Math.hypot(dx, dy) > 7) { down.moved = true; try { cv.setPointerCapture(e.pointerId); } catch {} cv.classList.add('grab'); hero.classList.add('turned'); heat(''); } if (down.moved) { aim.az = clamp(down.az - dx * .22, -50, 52); if (e.pointerType === 'mouse' || mode === 'view') aim.el = clamp(down.el + dy * .14, -9, 26); wake(); } return; }
    if (e.pointerType === 'mouse') { const k = w.pick(...xy(e)); cv.style.cursor = k ? 'pointer' : 'grab'; if (mode === 'home') heat(k || ''); }
  });
  const up = e => { zoomed.delete(e.pointerId); if (!down || down.id !== e.pointerId) return; const d = down; down = null; cv.classList.remove('grab'); if (d.moved || e.type === 'pointercancel' || mode === 'dive') return; const k = w.pick(...xy(e)); if (k && !(mode === 'view' && k === key)) open(k); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { if (mode === 'home' && !down) heat(''); });
  cv.addEventListener('wheel', e => { if (mode !== 'view') return; e.preventDefault(); aim.zoom = clamp(aim.zoom * Math.exp(-e.deltaY * .0015), .7, 1.7); wake(); }, { passive: false });
  spots.forEach(s => { const k = s.dataset.k; s.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') heat(k); }); s.addEventListener('focus', () => { if (s.matches(':focus-visible')) heat(k); }); s.addEventListener('blur', () => heat('')); });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; hero.classList.remove('live'); cv.remove(); });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(hero); addEventListener('resize', measure); new ResizeObserver(measure).observe(city);

  // --- на телефоні підписи по черзі, щоб не затуляти будинки
  let tour = 0; const order = ['trish', 'tatko', 'mechat', 'olivia', 'rug', 'giant', 'plot']; const guide = () => { if (!phone.matches || calm) return; let i = 0; tour = setInterval(() => { if (mode !== 'home' || filter || still || !seen) return; if (api.touched || i >= order.length) { clearInterval(tour); heat(''); return; } heat(order[i++]); }, 2400); };

  const swap = full => { const a = cv.getBoundingClientRect(); (full ? viewer : hero).prepend(cv); const b = w.fit() && cv.getBoundingClientRect(); wh = w.size(); cam.cx += a.left - b.left; cam.cy += a.top - b.top; };
  const quit = () => { turn++; viewer.querySelector('.wait')?.remove(); game?.stop(); game = null; cv.style.visibility = ''; };
  const api = {
    touched: false,
    open(k) { const first = mode === 'home'; if (first) { const r = city.getBoundingClientRect(), near = r.bottom > 0 && r.top < innerHeight; swap(true); if (!near) { cam.cx = innerWidth / 2; cam.cy = innerHeight / 2; } } else quit(); key = k; aim.az = aim.el = 0; aim.zoom = 1; hot = ''; go('view', first ? 1150 : 900); paintAll(); wake(2600); },
    close() { if (mode === 'home') return; quit(); aim.az = aim.el = 0; aim.zoom = 1; swap(false); measure(); hot = ''; go('home', 900); paintAll(); wake(2600); },
    async play(ui) {      // гра має своє полотно й свою модель, запечену для польоту вулицями; містечко сторінки тим часом стоїть
      const my = ++turn; if (mode === 'home') swap(true); go('dive', 2600); paintAll(); wake(4000); const wait = document.createElement('p'); wait.className = 'wait'; wait.setAttribute('role', 'status'); wait.textContent = ui.lang === 'en' ? 'Starting the engine…' : 'Заводимо мотор…'; viewer.append(wait);
      try { const { start } = await import('./game.js' + v), g = await start({ base: document.body.dataset.assets, big, theme: document.documentElement.dataset.theme, viewer, calm, ...ui, dead: () => my !== turn }); if (!g) return; game = g; mode = 'game'; from = null; wait.remove(); setTimeout(() => { if (game === g) cv.style.visibility = 'hidden'; }, 700); }
      catch (e) { console.warn('політ:', e.message); if (my === turn) ui.shut(); }
    },
    filter(c) { filter = c; hot = ''; api.touched = true; paintAll(); },
    async theme(n) { await w.theme(n); bgOf(); wake(2500); },
    still(on) { still = on; api.onstill?.(on); wake(); }, get isStill() { return still; }, w
  };
  bgOf(); hero.prepend(cv); measure(); paintAll(); move(performance.now()); w.draw(0, 0); labels(); raf = requestAnimationFrame(frame); hero.classList.add('live'); setTimeout(guide, 2500); return api;
}
