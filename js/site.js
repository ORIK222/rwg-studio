(() => {
  const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const calm = !root.classList.contains('anim'), keep = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  let live = null;

  // Мова: вибір людини головніший за автоматичний (правило FOREIGN у tools/build.mjs)
  $$('.lang a').forEach(a => a.addEventListener('click', () => keep('rwg-lang', a.lang)));

  // Google Analytics вмикається лише після дозволу
  const ga = root.dataset.ga, prod = location.hostname === 'rwgstudio.com.ua', choice = () => { try { const [v, d] = (localStorage.getItem('rwg-stats') || '').split(' '); return v && Date.now() - d < 365 * 864e5 ? v : ''; } catch { return ''; } }; let on = false;
  const track = (name, data) => { if (on) gtag('event', name, data); if (!prod) (window.__ev ||= []).push([name, data, on]); };
  const count = () => {
    window['ga-disable-' + ga] = false; if (on) return; on = true; window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' }); gtag('js', new Date()); gtag('config', ga, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 395 * 86400, page_location: location.origin + location.pathname + location.search });
    if (prod) { const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ga; document.head.append(s); }
  };
  const decide = v => {
    keep('rwg-stats', v + ' ' + Date.now()); $('.okay')?.remove(); state(); if (v === 'yes') return count(); window['ga-disable-' + ga] = true; on = false;
    for (const c of document.cookie.split('; ')) if (/^_ga/.test(c)) for (const d of ['', '; domain=.' + location.hostname]) document.cookie = c.split('=')[0] + '=; max-age=0; path=/' + d;
  };
  const picker = $('.choice'), state = () => { if (!picker) return; const s = $('.state', picker), v = choice(); s.textContent = s.dataset[v || 'none']; $$('button', picker).forEach(b => b.setAttribute('aria-pressed', b.dataset.c === v)); };
  if (ga) {
    if (picker) { picker.hidden = false; state(); $$('button', picker).forEach(b => b.addEventListener('click', () => decide(b.dataset.c))); }
    if (choice() === 'yes') count(); else if (!choice() && !picker) (ask => {      // на телефоні питаємо після першого гортання, щоб не закривати містечко й кнопку гри
      if (!matchMedia('(max-width: 899px)').matches) return setTimeout(ask, 4000);
      const far = () => { const c = $('#contact').getBoundingClientRect(); if (scrollY > innerHeight * .7 && !root.classList.contains('locked') && (c.top > innerHeight || c.bottom < 0)) { removeEventListener('scroll', far); ask(); } }; addEventListener('scroll', far, { passive: true });
    })(() => {
      const en = root.lang === 'en', box = document.createElement('section'); box.className = 'okay'; box.setAttribute('aria-label', en ? 'Cookies' : 'Файли cookie');
      box.innerHTML = `<p>${en ? 'May we count your visit? This is Google Analytics with cookies.' : 'Дозволите порахувати ваш візит? Це Google Analytics із cookie.'} <a class="in" href="${root.dataset.privacy}">${en ? 'Details' : 'Докладніше'}</a></p><div><button type="button">${en ? 'Decline' : 'Відхилити'}</button><button type="button">${en ? 'Allow' : 'Дозволити'}</button></div>`;
      const [no, yes] = $$('button', box); no.addEventListener('click', () => decide('no')); yes.addEventListener('click', () => decide('yes')); document.body.append(box);
    });
  }
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="https://www.upwork.com/"]'); if (a) track('open_upwork', { place: a.closest('.send') ? 'button' : 'link' }); });

  // Заготовка повідомлення: послуга й робота підставляються самі, дописане людиною не чіпаємо
  const msg = $('#msg'), put = {}, draft = (kind, value) => {
    const name = msg.dataset[kind], line = new RegExp('^' + name + ':[ \\t]*(.*)$', 'm'), now = msg.value.match(line); if (!now || (now[1].trim() && now[1].trim() !== (put[kind] ?? msg.defaultValue.match(line)[1].trim()))) return;
    put[kind] = value; msg.value = msg.value.replace(line, () => name + ': ' + value);
  };
  document.addEventListener('click', e => { const a = e.target.closest('a[data-need]'); if (a) draft('need', a.dataset.need); });
  const copy = $('.copy'), label = copy?.textContent; copy?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(msg.value); } catch { msg.select(); if (!document.execCommand('copy')) return; }
    copy.textContent = copy.dataset.done; copy.setAttribute('aria-live', 'polite'); setTimeout(() => { copy.textContent = label; }, 2500);
  });

  // Меню на телефоні
  const burger = $('.burger'), top = $('.top'), menu = on => { top.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); };
  burger.addEventListener('click', () => menu(!top.classList.contains('open'))); $('#menu').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('open')) { menu(false); burger.focus(); } }); document.addEventListener('pointerdown', e => { if (!e.target.closest('.top')) menu(false); });

  // День і ніч: нова сторінка розкривається колом від кнопки
  const sky = $('.sky'), meta = $('meta[name="theme-color"]'), paint = () => { meta.content = getComputedStyle(root).getPropertyValue('--bg').trim(); }; paint();
  sky.addEventListener('click', async () => {
    const next = root.dataset.theme === 'night' ? 'day' : 'night', img = $('.t-' + next), r = sky.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, late = new Promise(f => setTimeout(f, 2500));
    if (live) { if (!live.w.has(next)) await Promise.race([live.w.theme(next).then(() => live.w.theme(root.dataset.theme)), late]); } else if (img) { img.loading = 'eager'; const p = new Image(); p.sizes = img.sizes; p.srcset = img.srcset; await Promise.race([p.decode().catch(() => {}), late]); }
    const set = () => { root.dataset.theme = next; keep('rwg-theme', next); paint(); live?.theme(next); };
    if (calm || !document.startViewTransition) return set();
    const vt = document.startViewTransition(set); await vt.ready.catch(() => {});
    root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px at ${x}px ${y}px)`] }, { duration: 900, easing: 'cubic-bezier(.5,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
  });

  // П'ять кроків: містечко переходить від креслення до ночі
  const proc = $('.proc'); if (proc) {
    const layers = $$('.layer', proc), keys = $$('.steps button', proc); let cur = 3, auto = 0;
    const show = n => {
      if (n === cur) return; const a = layers[cur], b = layers[n], back = n < cur; cur = n;
      layers.forEach(l => { l.getAnimations().forEach(k => k.cancel()); l.classList.remove('on', 'was'); }); a.classList.add('was'); b.classList.add('on'); proc.dataset.s = n; keys.forEach((k, i) => k.setAttribute('aria-pressed', i === n));
      if (calm) return a.classList.remove('was');
      const hid = back ? 'polygon(100% 0,140% 0,140% 100%,140% 100%)' : 'polygon(-40% 0,0 0,-40% 100%,-40% 100%)', all = back ? 'polygon(-40% 0,140% 0,140% 100%,0 100%)' : 'polygon(-40% 0,140% 0,100% 100%,-40% 100%)';
      b.animate({ clipPath: [hid, all] }, { duration: 900, easing: 'cubic-bezier(.6,0,.2,1)' }).finished.then(() => a.classList.remove('was'), () => {});
    };
    const ready = () => { proc.classList.add('near'); $$('img', proc).forEach(i => { i.loading = 'eager'; }); };
    keys.forEach((k, i) => k.addEventListener('click', () => { clearInterval(auto); ready(); show(i); }));
    if (!calm) {
      layers[3].classList.remove('on'); layers[0].classList.add('on'); cur = 0; proc.dataset.s = 0; keys.forEach((k, i) => k.setAttribute('aria-pressed', i === 0));
      new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { io.disconnect(); ready(); } }, { rootMargin: '900px' }).observe(proc);
      new IntersectionObserver((e, io) => { if (!e[0].isIntersecting) return; io.disconnect(); auto = setInterval(() => { if (cur === 4) return clearInterval(auto); show(cur + 1); }, 2200); }, { threshold: .4 }).observe(proc);
    }
  }

  // ---- далі лише головна: вікно проєкту, містечко, гра
  const viewer = $('.viewer'); if (!viewer) return;
  const hero = $('.hero'), city = $('.city'), panel = $('.panel'), cards = $$('.card[data-k]'), order = cards.map(c => c.dataset.k), byKey = Object.fromEntries(cards.map(c => [c.dataset.k, c])), body = $('.body', panel), name = $('#v-name'), rest = $$('body > header, body > main, body > footer, body > .skip');
  let cur = '', back = null, yPos = 0, pushed = false;
  const lock = on => { rest.forEach(e => { e.inert = on; }); root.classList.toggle('locked', on); };
  const pane = $('.scroll', panel), cut = () => pane.classList.toggle('cut', pane.scrollHeight - pane.clientHeight - pane.scrollTop > 12); pane.addEventListener('scroll', cut, { passive: true }); new ResizeObserver(cut).observe(pane);
  const fill = k => {
    const c = byKey[k], i = order.indexOf(k); name.textContent = $('h3', c).textContent; $('.kind', panel).textContent = $('.kind', c).textContent; $('.count', panel).textContent = `${i + 1} / ${order.length}`; body.replaceChildren(...[...$('.full', c).cloneNode(true).childNodes]); const go = $('.go', body); if (go) body.prepend(go); $$('img', body).forEach(m => { m.loading = 'eager'; m.addEventListener('load', cut); }); panel.classList.toggle('lean', !$('img', body));
    let pic = $('.still-pic', viewer); if (!live) { if (!pic) { pic = new Image(); pic.className = 'still-pic'; pic.alt = ''; viewer.prepend(pic); } pic.src = $('.lot', c).src.replace('-440', '-880'); } else pic?.remove();
    pane.scrollTop = 0; requestAnimationFrame(cut); if (!calm) $('.scroll', panel).animate({ opacity: [0, 1], transform: ['translateY(14px)', 'none'] }, { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' });
  };
  const open = (k, hist = true) => {
    if (k === 'plot') return toForm(); if (!byKey[k]) return; const first = viewer.hidden;
    if (first) { back = document.activeElement; yPos = scrollY; viewer.hidden = false; viewer.classList.remove('bye'); lock(true); } viewer.classList.remove('gaming'); cur = k; fill(k); track('open_project', { project: k }); live?.open(k); if (first) panel.focus({ preventScroll: true });
    if (hist) { if (first) { history.pushState({ v: k }, '', '#p-' + k); pushed = true; } else history.replaceState({ v: k }, '', '#p-' + k); }
  };
  const hide = (stay = false) => { if (viewer.hidden) return; cur = ''; lock(false); if (!stay) scrollTo({ top: yPos, behavior: 'instant' }); live?.close(); viewer.classList.remove('gaming'); viewer.hidden = true; if (!stay && back?.isConnected) back.focus({ preventScroll: true }); };
  // закрили вікно: крок назад в історії, щоб кнопка «Назад» потім не була порожньою
  const shut = () => { if (viewer.hidden) return; hide(); if (pushed) { pushed = false; history.back(); } else history.replaceState(null, '', location.pathname + location.search); };
  const toForm = () => { if (viewer.hidden) return location.assign('#contact'); hide(true); pushed = false; history.replaceState(null, '', '#contact'); $('#contact').scrollIntoView({ behavior: 'instant' }); $('.ask h2').focus({ preventScroll: true }); };
  const step = d => open(order[(order.indexOf(cur) + d + order.length) % order.length]);
  $('.back', panel).addEventListener('click', shut); $('.prev', panel).addEventListener('click', () => step(-1)); $('.next', panel).addEventListener('click', () => step(1));
  $('.want', panel).addEventListener('click', e => { e.preventDefault(); if (cur) { draft('like', name.textContent); draft('need', byKey[cur].dataset.need); } toForm(); });
  addEventListener('keydown', e => { if (viewer.hidden || viewer.classList.contains('gaming')) return; if (e.key === 'Escape') shut(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  addEventListener('popstate', () => { const k = location.hash.match(/^#p-(\w+)$/)?.[1]; if (k && byKey[k]) open(k, false); else { pushed = false; hide(); } });
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#p-"]'); if (a && !e.metaKey && !e.ctrlKey) { e.preventDefault(); open(a.getAttribute('href').slice(3)); return; } const c = e.target.closest('.card[data-k]'); if (c && !e.target.closest('a')) open(c.dataset.k); });
  const h0 = location.hash.match(/^#p-(\w+)$/)?.[1]; if (h0) { open(h0, false); addEventListener('load', () => { if (cur) panel.focus({ preventScroll: true }); }); }

  // Вибір напряму діє і на містечко, і на список робіт; друге натискання повертає все
  const chips = $$('.pick button'), kinds = x => (x?.dataset.c || '').split(' ');
  chips.forEach(b => b.addEventListener('click', () => {
    const c = b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.c; chips.forEach(x => x.setAttribute('aria-pressed', x.dataset.c === c)); live?.filter(c); city.dataset.pick = c;
    $$('.spot').forEach(s => s.classList.toggle('off', !!c && !kinds(byKey[s.dataset.k]).includes(c))); cards.forEach(x => { x.hidden = !!c && !kinds(x).includes(c); });
  }));

  // Живе 3D вантажимо після сторінки, щоб не гальмувати перший екран
  const net = navigator.connection, can = !net?.saveData && !/2g|3g/.test(net?.effectiveType || '') && 'DecompressionStream' in window && (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })(), play = $('.play'), still = $('.still[data-on]'), soon = $$('.soon'), none = () => soon.forEach(e => { e.hidden = true; });
  const boot = async () => {
    try {
      const { init } = await import(new URL(document.body.dataset.live, location.href)); const cats = Object.fromEntries(cards.map(c => [c.dataset.k, c.dataset.c]));
      live = await init({ hero, city, viewer, panel, spots: $$('.spot'), cats, calm, theme: root.dataset.theme, open }); if (live.w.S.wn !== +(root.dataset.theme === 'night')) live.theme(root.dataset.theme);
      soon.forEach(e => e.classList.remove('soon')); const say = on => { still.textContent = on ? still.dataset.off : still.dataset.on; still.setAttribute('aria-pressed', on); }; live.onstill = say; say(live.isStill); still.addEventListener('click', () => live.still(!live.isStill)); if (cur) { $('.still-pic', viewer)?.remove(); live.open(cur); }
      play.addEventListener('click', () => { back = play; yPos = scrollY; viewer.hidden = false; lock(true); viewer.classList.add('gaming'); history.pushState({ v: 'game' }, '', '#hra'); pushed = true; track('game_start'); live.play({ done: (sec, stars) => track('game_finish', { seconds: Math.round(sec), stars }), lang: root.lang, shut, names: Object.fromEntries($$('.spot').map(s => [s.dataset.k, s.textContent.trim()])), contact: toForm }); });
    } catch (e) { console.warn('3D:', e.message); none(); }
  };
  if (can) { const go = () => (window.requestIdleCallback || (f => setTimeout(f, 300)))(boot, { timeout: 1500 }); document.readyState === 'complete' ? go() : addEventListener('load', go); } else none();
})();
