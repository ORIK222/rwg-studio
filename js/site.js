(() => {
  const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const calm = !root.classList.contains('anim'), keep = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  $$('.lang a').forEach(a => a.addEventListener('click', () => keep('rwg-lang', a.lang)));

  // День і ніч: нова сторінка розкривається колом від кнопки
  const sky = $('.sky'), meta = $('meta[name="theme-color"]'), paint = () => { meta.content = getComputedStyle(root).getPropertyValue('--bg').trim(); }; paint();
  sky.addEventListener('click', async () => {
    const next = root.dataset.theme === 'night' ? 'day' : 'night', img = $('.t-' + next), r = sky.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    img.loading = 'eager'; const probe = new Image(); probe.sizes = img.sizes; probe.srcset = img.srcset; await Promise.race([probe.decode().catch(() => {}), new Promise(f => setTimeout(f, 1500))]);
    const set = () => { root.classList.add('built'); root.dataset.theme = next; keep('rwg-theme', next); paint(); };
    if (calm || !document.startViewTransition) return set();
    const vt = document.startViewTransition(set); await vt.ready.catch(() => {});
    root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px at ${x}px ${y}px)`] }, { duration: 900, easing: 'cubic-bezier(.5,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
  });

  // Лінза над містечком: під нею видно креслення кварталу
  const city = $('.city'), label = $('.ring b'), spots = $$('.spot');
  const at = (x, y) => { city.style.setProperty('--x', x + 'px'); city.style.setProperty('--y', y + 'px'); }, name = s => { label.textContent = s ? s.dataset.name : ''; };
  const onto = s => { at(s.offsetLeft + s.offsetWidth / 2, s.offsetTop + s.offsetHeight * .56); name(s); city.classList.add('look'); };
  const off = () => city.classList.remove('look');
  let timer = 0; const stop = () => { clearInterval(timer); timer = 0; city.classList.remove('tour'); };
  city.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; stop(); const r = city.getBoundingClientRect(), s = e.target.closest('.spot'); at(e.clientX - r.left, e.clientY - r.top); name(s); city.classList.toggle('look', !!s || city.classList.contains('look')); });
  city.addEventListener('pointerleave', () => { if (!timer) off(); });
  city.addEventListener('pointerdown', stop);
  spots.forEach(s => { s.addEventListener('focus', () => { if (s.matches(':focus-visible')) { stop(); onto(s); } }); s.addEventListener('blur', off); });
  // Поки мишу не чіпали, лінза один раз обходить усі квартали
  if (!calm) setTimeout(() => {
    if (city.classList.contains('look')) return; let i = 0; const seen = () => { const r = city.getBoundingClientRect(); return r.bottom > 120 && r.top < innerHeight - 120 && !document.hidden; };
    const go = () => { if (!seen()) return; if (i === spots.length) { stop(); off(); return; } onto(spots[i++]); if (i === 1) { getComputedStyle(city).getPropertyValue('--x'); city.classList.add('tour'); } }; timer = setInterval(go, 2300); go();
  }, 2900);

  // П'ять кроків: містечко переходить від креслення до ночі
  const proc = $('.proc'), layers = $$('.layer', proc), keys = $$('.steps button', proc); let cur = 3, auto = 0;
  const show = n => {
    if (n === cur) return; const a = layers[cur], b = layers[n], back = n < cur; cur = n;
    layers.forEach(l => { l.getAnimations().forEach(k => k.cancel()); l.classList.remove('on', 'was'); }); a.classList.add('was'); b.classList.add('on'); proc.dataset.s = n; keys.forEach((k, i) => k.setAttribute('aria-pressed', i === n));
    if (calm) return a.classList.remove('was');
    const hid = back ? 'polygon(100% 0,140% 0,140% 100%,140% 100%)' : 'polygon(-40% 0,0 0,-40% 100%,-40% 100%)', all = back ? 'polygon(-40% 0,140% 0,140% 100%,0 100%)' : 'polygon(-40% 0,140% 0,100% 100%,-40% 100%)';
    b.animate({ clipPath: [hid, all] }, { duration: 1000, easing: 'cubic-bezier(.6,0,.2,1)' }).finished.then(() => a.classList.remove('was'), () => {});
  };
  const ready = () => $$('img', proc).forEach(i => { i.loading = 'eager'; });
  keys.forEach((k, i) => k.addEventListener('click', () => { clearInterval(auto); ready(); show(i); }));
  if (!calm) {
    layers[3].classList.remove('on'); layers[0].classList.add('on'); cur = 0; proc.dataset.s = 0; keys.forEach((k, i) => k.setAttribute('aria-pressed', i === 0));
    new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { io.disconnect(); ready(); } }, { rootMargin: '900px' }).observe(proc);
    new IntersectionObserver((e, io) => { if (!e[0].isIntersecting) return; io.disconnect(); auto = setInterval(() => { if (cur === 4) return clearInterval(auto); show(cur + 1); }, 2600); }, { threshold: .45 }).observe(proc);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('wait'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    $$('.proj .lot, .contact .lot').forEach(l => { l.classList.add('wait'); io.observe(l); });
  }

  // Заявка: складаємо лист або текст для Telegram, на сайті нічого не зберігаємо
  const form = $('form'), text = () => { const m = form.m.value.trim(); return form.k.value + (m ? '\n\n' + m : ''); };
  form.addEventListener('submit', e => { e.preventDefault(); location.href = `mailto:rwgstudiogames@gmail.com?subject=${encodeURIComponent(form.dataset.subject + ': ' + form.k.value)}&body=${encodeURIComponent(form.m.value.trim())}`; });
  $('.tg').addEventListener('click', () => { if (form.m.value.trim() && navigator.clipboard) navigator.clipboard.writeText(text()).then(() => { $('.note', form).textContent = form.dataset.done; }, () => {}); });
})();
