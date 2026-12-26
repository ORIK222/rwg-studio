// node tools/build.mjs: збирає index.html (українська) і en/index.html (англійська) з одного шаблону.
// Тексти правте тут: t('українською', 'англійською'). Самі сторінки руками не чіпайте, їх перезапише.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const root = path.resolve(import.meta.dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8'), ver = f => crypto.createHash('md5').update(rd(f)).digest('hex').slice(0, 8);
const town = JSON.parse(rd('tools/town.json')), svg = rd('assets/rwg-logo.svg'), logoPath = svg.match(/<path[^>]*\sd=['"]([^'"]+)['"]/)[1];
const V = { css: ver('css/site.css'), js: ver('js/site.js') };

const page = en => {
  const t = (uk, e) => en ? e : uk, A = en ? '../assets/' : 'assets/', R = en ? '../' : '', self = 'https://rwgstudio.com.ua/' + (en ? 'en/' : '');
  const [TW, TH] = town.ratio;
  const pic = (n, cls, alt, sizes, extra = 'loading="lazy"') => `<img class="${cls}" src="${A}town/${n}-1100.webp" srcset="${A}town/${n}-1100.webp 1100w, ${A}town/${n}-2000.webp 2000w" sizes="${sizes}" width="${TW}" height="${TH}" alt="${alt}" decoding="async" ${extra}>`;
  const lot = (n, alt = '') => `<img class="lot" src="${A}town/lot-${n}-440.webp" srcset="${A}town/lot-${n}-440.webp 440w, ${A}town/lot-${n}-880.webp 880w" sizes="(max-width: 760px) 92vw, ${['tatko', 'yae', 'trish'].includes(n) || ['rug', 'giant'].includes(n) || n.startsWith('plot') ? '46vw' : '30vw'}" width="880" height="940" alt="${alt}" loading="lazy" decoding="async">`;
  const work = (n, w, h, cls, alt) => `<img class="${cls}" src="${A}work/${n}.webp" width="${w}" height="${h}" alt="${alt}" loading="lazy" decoding="async">`;
  const out = (href, s) => `<a class="more" href="${href}" target="_blank" rel="noopener">${s}</a>`;

  const street = (n, alt) => `<img class="street" src="${A}town/street-${n}-720.webp" srcset="${A}town/street-${n}-720.webp 720w, ${A}town/street-${n}-1400.webp 1400w" sizes="(max-width: 760px) 92vw, 44vw" width="1400" height="790" alt="${alt}" loading="lazy" decoding="async">`;
  const names = { tatko: 'Tatko Barbershop', yae: t('Студія «Яє»', 'Yae Psychology Studio'), trish: 'Trish Wood', surgery: t('Симулятор хірургії', 'Surgery simulator'), battle: 'Battle Clash Arena', furniture: 'AR Furniture Studio', travel: 'AR Travel Guide', doc: 'Talk to Doc', bear: 'Wheel Bear Done', rug: '+1 Scrub a Rug!', giant: '+1 Throw A Rock Into A Giant!', plot: t('Тут може бути ваш проєкт', 'Your project goes here') };
  const spots = ['giant', 'doc', 'travel', 'trish', 'surgery', 'yae', 'battle', 'furniture', 'bear', 'tatko', 'rug', 'plot'].map(k => { const [x, y, w, h] = town.boxes[k]; return `<a class="spot" href="#${k === 'plot' ? 'contact' : 'p-' + k}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" aria-label="${names[k]}" data-name="${names[k]}"></a>`; }).join('\n          ');

  const big = [
    ['tatko', t('Застосунок для бізнесу, iOS', 'Business app, iOS'), [t('Запис у барбершоп без дзвінків: вибір майстра й вільного часу, послуги з цінами, нагадування, історія візитів, перенесення й скасування в один дотик.', 'Barbershop booking without phone calls: pick a barber and a free slot, see services and prices, get reminders, view visit history, reschedule or cancel in one tap.')],
      out('https://apps.apple.com/us/app/tatko-barbershop/id6760706074', t('Відкрити в App Store', 'View on the App Store')),
      `<div class="dev phones">${work('tatko-barbers', ...S['tatko-barbers'], 'ph', t('Tatko: список барберів з рейтингами', 'Tatko: barbers with ratings'))}${work('tatko-booking', ...S['tatko-booking'], 'ph', t('Tatko: вибір дати й часу запису', 'Tatko: picking a date and time'))}${work('tatko-profile', ...S['tatko-profile'], 'ph', t('Tatko: профіль клієнта із запланованими візитами', 'Tatko: client profile with upcoming visits'))}</div>`],
    ['trish', t('Інтернет-магазин із 3D', 'Online store with 3D'), [t('Магазин меблевої майстерні з Рівного. Покупець заходить у кімнати 3D-будинку, розставляє меблі у своїй кімнаті та бачить виріб у вибраному кольорі дерева.', 'Store for a furniture workshop in Rivne, Ukraine. Shoppers walk through the rooms of a 3D house, arrange furniture in a room of their own and see each piece in the wood colour they pick.'), t('Товари й ціни приходять із KeyCRM, туди ж одразу потрапляють замовлення.', 'Products and prices come from KeyCRM, and orders go straight back into it.')],
      out('https://trish-wood.com/', t('Відкрити сайт', 'Visit the site')),
      `<div class="dev duo">${work('trish-desktop', ...S['trish-desktop'], 'dk', t('Магазин меблів Trish Wood на комп’ютері: 3D-будинок із кімнатами', 'Trish Wood furniture store on desktop: a 3D house with rooms'))}${work('trish-mobile', ...S['trish-mobile'], 'ph', t('Картка крісла Pulse на телефоні з вибором кольору дерева', 'Pulse chair page on mobile with a wood colour picker'))}</div>`],
    ['yae', t('Сайт для бізнесу', 'Business website'), [t('Сайт психологічної студії: послуги й ціни, команда з прямим записом, подарункові сертифікати, анонімна форма та нагадування в Telegram і Viber.', 'Website for a psychology studio: services and prices, therapists with direct booking, gift cards, an anonymous contact form and reminders via Telegram and Viber.')],
      out('https://orik222.github.io/studio-yae/index.html', t('Відкрити сайт', 'Visit the site')),
      `<div class="dev duo">${work('yae-desktop', ...S['yae-desktop'], 'dk', t('Сайт студії «Яє» на комп’ютері', 'Yae studio website on desktop'))}${work('yae-mobile', ...S['yae-mobile'], 'ph', t('Сайт студії «Яє» на телефоні', 'Yae studio website on mobile'))}</div>`]
  ].map(([k, kind, ps, link, dev]) => `
      <article class="proj" id="p-${k}">
        ${lot(k)}
        <div class="txt">
          <h3>${names[k]}</h3>
          <p class="kind">${kind}</p>
          ${ps.map(p => `<p>${p}</p>`).join('\n          ')}
          ${link}
        </div>
        ${dev}
      </article>`).join('');

  const six = [
    ['surgery', 'Quest, Vive, Vision Pro', t('3D-анатомія, інструменти з фізикою, hand tracking і AI-аналітика дій. Стабільні 90+ FPS.', '3D anatomy, physics-based instruments, hand tracking and AI analysis of every action. Steady 90+ FPS.')],
    ['battle', 'iOS, Android', t('PvP-арена на Photon і Firebase, покупки в грі, 60 FPS. Опублікована в сторах.', 'PvP arena on Photon and Firebase with in-app purchases at 60 FPS. Live in the stores.')],
    ['furniture', 'iOS, Android', t('Сканування кімнати через LiDAR, меблі в реальному масштабі, адаптивне світло й зміна кольорів.', 'LiDAR room scanning, furniture at real scale, adaptive lighting and color changes.')],
    ['travel', 'iOS, Android', t('Розпізнавання пам’яток через OpenCV, 3D-моделі, аудіогід і маршрути.', 'Landmark recognition with OpenCV, 3D models, an audio guide and routes.')],
    ['doc', 'Oculus, Vive', t('Віртуальний пес на базі ChatGPT, який слухає підлітків і підтримує їх у реальному часі.', 'A ChatGPT-powered virtual dog that listens to teenagers and supports them in real time.')],
    ['bear', 'iOS, Android', t('Аркада: ведмідь на моноколесі, прогресія навичок і кастомізація.', 'Arcade game: a bear on a unicycle, skill progression and customization.')]
  ].map(([k, pl, d]) => `
        <article class="mini" id="p-${k}">${lot(k)}<h3>${names[k]}</h3><p class="kind">${pl}</p><p>${d}</p></article>`).join('');

  const rbx = [
    ['rug', 'https://www.roblox.com/games/92355176800911', t('Чистиш брудні килими, і з них вистрибують тварини: 96 видів у 12 світах. Вони живуть у твоєму загоні й заробляють щосекунди.', 'Clean dirty rugs and animals jump out of them: 96 kinds in 12 worlds. They live in your pen and earn cash every second.')],
    ['giant', 'https://www.roblox.com/games/117929592764885', t('Качаєш силу, кидаєш камінь велетню в пащу й дивишся, як глибоко він проб’ється. 11 велетнів в 11 світах і 64 улюбленці.', 'Train your strength, throw a rock into a giant’s mouth and see how deep it goes. 11 giants in 11 worlds and 64 pets.')]
  ].map(([k, href, d]) => `
      <article id="p-${k}">${lot(k)}<h3>${names[k]}</h3><p class="kind">${t('Наша гра в Roblox', 'Our game on Roblox')}</p><p>${d}</p>${out(href, t('Грати в Roblox', 'Play on Roblox'))}</article>`).join('');

  const row = (n, d, e, href) => `<li><b>${n}</b><span>${d}</span>${href ? `<a href="${href}" target="_blank" rel="noopener">Google Play</a>` : `<i>${e}</i>`}</li>`, gp = 'https://play.google.com/store/apps/details?id=';
  const steps = [
    [t('Концепт і дизайн', 'Concept & design'), t('Бриф, специфікація, прототип ключової механіки або екрана', 'Brief, spec and a prototype of the core mechanic or screen')],
    [t('Спринти', 'Sprints'), t('Розробка короткими ітераціями, щоденні апдейти й білди', 'Short iterations with daily updates and builds')],
    [t('Оптимізація й тести', 'Optimization & QA'), t('FPS, пам’ять, краші, перевірка на слабких пристроях', 'FPS, memory, crashes, testing on low-end devices')],
    [t('Публікація', 'Release'), t('App Store, Google Play або стори гарнітур, разом з модерацією', 'App Store, Google Play or headset stores, review included')],
    [t('Підтримка', 'Support'), t('Аналітика, оновлення, нові фічі після запуску', 'Analytics, updates and new features after launch')]
  ].map(([a, b], i) => `<li><button type="button" data-i="${i}" aria-pressed="${i === 3}"><b><i>${i + 1}</i>${a.replace('&', '&amp;')}</b><span><span>${b}</span></span></button></li>`).join('\n          ');
  const li = a => a.map(([x, y]) => `<li><b>${x}</b><span>${y}</span></li>`).join('\n            ');
  const org = { '@context': 'https://schema.org', '@type': 'Organization', name: 'RWG Studio', url: 'https://rwgstudio.com.ua/', logo: 'https://rwgstudio.com.ua/assets/rwg-logo.svg', email: 'rwgstudiogames@gmail.com', address: { '@type': 'PostalAddress', addressLocality: t('Рівне', 'Rivne'), addressCountry: 'UA' }, sameAs: ['https://www.linkedin.com/company/98106364/', 'https://www.upwork.com/freelancers/~01f68cb6720bb9057c'] };

  return `<!doctype html>
<html lang="${t('uk', 'en')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${t('RWG Studio: ігри, AR/VR і застосунки для бізнесу', 'RWG Studio: games, AR/VR and business apps')}</title>
<meta name="description" content="${t('RWG Studio, Unity-студія з Рівного. Мобільні й VR-ігри, AR-рішення та застосунки для бізнесу під ключ: від ідеї до релізу в App Store і Google Play.', 'RWG Studio is a Unity studio from Rivne, Ukraine. Mobile and VR games, AR solutions and business apps, turnkey: from idea to release on the App Store and Google Play.')}">
<link rel="canonical" href="${self}">
<meta property="og:type" content="website">
<meta property="og:title" content="RWG Studio">
<meta property="og:description" content="${t('Ігри, AR/VR і застосунки для бізнесу під ключ. 50+ проєктів, 100K+ завантажень.', 'Games, AR/VR and business apps, turnkey. 50+ projects, 100K+ downloads.')}">
<meta property="og:image" content="https://rwgstudio.com.ua/assets/og-town${en ? '-en' : ''}.jpg">
<meta property="og:url" content="${self}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#E4EBFB">
<link rel="alternate" hreflang="uk" href="https://rwgstudio.com.ua/">
<link rel="alternate" hreflang="en" href="https://rwgstudio.com.ua/en/">
<link rel="alternate" hreflang="x-default" href="https://rwgstudio.com.ua/en/">
<link rel="icon" href="${A}favicon.svg" type="image/svg+xml">
<script>${en ? '' : `try{var l=localStorage.getItem('rwg-lang');if(!l&&!(navigator.languages||[navigator.language]).some(function(x){return /^(uk|ru)/i.test(x)}))location.replace('en/')}catch(e){}
`}(function(d){var s;try{s=localStorage.getItem('rwg-theme')}catch(e){}var n=s?s==='night':matchMedia('(prefers-color-scheme: dark)').matches;d.dataset.theme=n?'night':'day';d.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('anim')})(document.documentElement)</script>
${[["day", "light"], ["night", "dark"]].map(([n, m]) => `<link rel="preload" as="image" type="image/webp" imagesrcset="${A}town/${n}-1100.webp 1100w, ${A}town/${n}-2000.webp 2000w" imagesizes="(max-width: 699px) 124vw, (max-width: 1199px) 100vw, 78vw" media="(prefers-color-scheme: ${m})">`).join("\n")}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geologica:wght@300..800&display=swap">
<link rel="stylesheet" href="${R}css/site.css?v=${V.css}">
<style>:root{--ar:${(TW / TH).toFixed(4)}}</style>
<script src="${R}js/site.js?v=${V.js}" defer></script>
<script type="application/ld+json">${JSON.stringify(org)}</script>
</head>
<body>
<a class="skip" href="#work">${t('До проєктів', 'Skip to projects')}</a>
<header class="top">
  <a class="brand" href="#top" aria-label="RWG Studio"><svg viewBox="-1 -1 193.6 193.6" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${logoPath}"/></svg></a>
  <nav aria-label="${t('Розділи', 'Sections')}">
    <a href="#work">${t('Проєкти', 'Work')}</a>
    <a href="#process">${t('Процес', 'Process')}</a>
    <a href="#services">${t('Послуги й ціни', 'Services and prices')}</a>
  </nav>
  <div class="lang"><a href="${t('./', '../')}" lang="uk"${en ? '' : ' aria-current="page"'}>UA</a><a href="${t('en/', './')}" lang="en"${en ? ' aria-current="page"' : ''}>EN</a></div>
  <button class="sky" type="button" aria-label="${t('Увімкнути ніч або день', 'Switch between night and day')}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle class="sun" cx="12" cy="12" r="5"/><g class="rays"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></g><path class="moon" d="M20 14.2A8.3 8.3 0 1 1 9.8 4a6.6 6.6 0 0 0 10.2 10.2Z"/></svg></button>
  <a class="btn" href="#contact">${t('Обговорити проєкт', 'Discuss a project')}</a>
</header>

<main id="top">
  <section class="hero">
    <h1>${t('Ігри та застосунки для бізнесу. Під&nbsp;ключ.', 'Games and business apps. Turnkey.')}</h1>
    <div class="city" style="aspect-ratio:var(--ar)">
      <i class="draft" aria-hidden="true"></i>
      ${pic('day', 'town t-day', t('Іграшкове 3D-містечко: кожен квартал показує один із проєктів студії', 'A toy 3D town where every block shows one of the studio’s projects'), '(max-width: 699px) 124vw, (max-width: 1199px) 100vw, 78vw', 'fetchpriority="high" loading="lazy"')}
      ${pic('night', 'town t-night', '', '(max-width: 699px) 124vw, (max-width: 1199px) 100vw, 78vw')}
      <div class="lens" aria-hidden="true"><i></i></div>
      <nav class="spots" aria-label="${t('Проєкти на мапі містечка', 'Projects on the town map')}">
          ${spots}
      </nav>
      <div class="ring" aria-hidden="true"><b></b></div>
    </div>
    <div class="intro">
      <p>${t('Робимо мобільні й VR-ігри, AR-рішення та застосунки для вашого бізнесу. Ведемо проєкт від ідеї до релізу в App Store, Google Play і сторах гарнітур, а після запуску підтримуємо.', 'We build mobile and VR games, AR solutions and apps for your business. We take a project from idea to release on the App Store, Google Play and headset stores, and keep supporting it after launch.')}</p>
      <div class="cta"><a class="btn" href="#contact">${t('Обговорити проєкт', 'Discuss a project')}</a><a class="more" href="#work">${t('Дивитись проєкти', 'See projects')}</a></div>
    </div>
    <p class="hint">${t('Усі квартали тут наші проєкти. Натисніть, щоб відкрити.', 'Every block here is a project of ours. Click one to open it.')}</p>
    <dl class="nums">
      <div><dt>50+</dt><dd>${t('запущених проєктів', 'projects launched')}</dd></div>
      <div><dt>100K+</dt><dd>${t('завантажень застосунків клієнтів', 'downloads of client apps')}</dd></div>
    </dl>
  </section>

  <section class="wrap" id="work">
    <div class="head"><h2>${t('Що ми вже запустили', 'What we have shipped')}</h2><p>${t('Від запису до барбера до хірургічного симулятора в Vision Pro.', 'From barbershop booking to a surgical simulator on Vision Pro.')}</p></div>
    <div class="projs">${big}
    </div>
    <div class="rbx">${rbx}
    </div>
    <div class="six">${six}
    </div>
    <div class="lists">
      <div><h3>${t('Ще наші проєкти', 'More of our projects')}</h3>
        <ul>${row(t('ChatGPT 3D-аватар', 'ChatGPT 3D avatar'), t('Аватар, що розмовляє голосом: розпізнавання мови, TTS і ChatGPT', 'An avatar that talks back: speech recognition, TTS and ChatGPT'), 'WebGL, iOS, Android')}${row('Fighting with Breath VR', t('Дихання гравця сповільнює час, AI-суперник підлаштовується', 'The player’s breathing slows down time while an AI opponent adapts'), 'Oculus, Vive')}${row(t('Оповідання Бабеля про Одесу', 'Babel’s Odessa Stories'), t('VR-адаптація одеських оповідань Ісаака Бабеля', 'A VR adaptation of Isaac Babel’s Odessa stories'), 'Oculus, Vive')}${row('VR Gallery', t('Віртуальна галерея з реальними картинами, моделі в Blender', 'A virtual gallery with real paintings, models built in Blender'), 'VR')}${row('Freaky Dude', t('Гумористична пазл-пригода на десятки рівнів', 'A humorous puzzle adventure with dozens of levels'), 'iOS, Android')}</ul></div>
      <div><h3>${t('Ігри, над якими працювала наша команда', 'Games our team has worked on')}</h3>
        <ul>${row('Olivia’s Mysteries', t('Мердж-гра з детективним сюжетом, 8K Games', 'Merge game with a detective story, 8K Games'), '', gp + 'com.eightkgames.travelmerge')}${row('MeChat', t('Інтерактивні історії, лайв F2P: сейви, ремоут-конфіги, A/B. PlayMe Studio', 'Interactive stories, live F2P: saves, remote config, A/B. PlayMe Studio'), '', gp + 'world.playme.mechat')}${row('Thinky: Brain Training', t('Тренування мозку, PlayMe Studio', 'Brain training, PlayMe Studio'), '', gp + 'world.playme.brainapp')}</ul>
        <p class="note">${t('Ігри студій, у яких працювала наша команда. Це наш досвід, а не клієнти RWG.', 'Games from studios our team has worked at. This is our experience, not RWG clients.')}</p></div>
    </div>
  </section>

  <section id="process" class="proc" data-s="3">
    <div class="layers" aria-hidden="true">
      <div class="layer s0"><i class="pic"></i></div>
      <div class="layer s1">${pic('clay', 'pic', '', '(max-width: 999px) 120vw, 66vw')}</div>
      <div class="layer s2">${pic('topo', 'pic', '', '(max-width: 999px) 120vw, 66vw')}</div>
      <div class="layer s3 on">${pic('day', 'pic', '', '(max-width: 999px) 120vw, 66vw')}</div>
      <div class="layer s4">${pic('night', 'pic', '', '(max-width: 999px) 120vw, 66vw')}</div>
    </div>
    <div class="say">
      <h2>${t('Від ідеї до релізу за п’ять кроків', 'From idea to release in five steps')}</h2>
      <ol class="steps">
          ${steps}
      </ol>
    </div>
  </section>

  <section class="wrap" id="services">
    <div class="head"><h2>${t('Два напрями, одна команда', 'Two directions, one team')}</h2><p>${t('Ігри й бізнес-застосунки робимо на тому самому рушії й за тими самими процесами. Тому клієнт отримує ігрову якість інтерфейсу й анімацій там, де зазвичай бачить шаблон.', 'We build games and business apps on the same engine with the same process. So clients get game-grade interfaces and animation where they usually get a template.')}</p></div>
    <div class="dirs">
      <div>
        ${street('games', t('Нічна арена містечка: двоє бійців схрестили мечі', 'The town arena at night: two fighters crossing swords'))}
        <h3>${t('Ігри та XR', 'Games &amp; XR')}</h3>
        <p class="price">${t('Unity-гра для мобілок і WebGL, від 14 днів', 'Unity game for mobile and WebGL, from 14 days')}<b>${t('від $5&nbsp;000', 'from $5,000')}</b></p>
        <ul>
            ${li([[t('Мобільні ігри під ключ', 'Turnkey mobile games'), t('Hypercasual, midcore, мердж, головоломки, мультиплеєр на Photon і Mirror', 'Hypercasual, midcore, merge, puzzle, multiplayer on Photon and Mirror')], ['AR / VR / MR', t('Тренажери, освітні й терапевтичні застосунки для Vision Pro, Meta Quest, HTC Vive', 'Training simulators, educational and therapy apps for Vision Pro, Meta Quest, HTC Vive')], [t('Метавсесвіти', 'Metaverses'), t('Віртуальні світи й соціальні VR-простори з мережевим кодом', 'Virtual worlds and social VR spaces with networked code')], [t('Лайв-підтримка F2P', 'Live F2P support'), t('Сейви з бекендом, ремоут-конфіги, A/B-тести, аналітика, івенти', 'Backend-synced saves, remote config, A/B tests, analytics, live events')], [t('Оптимізація', 'Optimization'), t('Рендеринг, LOD, шейдери, пам’ять і FPS, до +40% продуктивності', 'Rendering, LOD, shaders, memory and FPS, up to +40% performance')]])}
        </ul>
      </div>
      <div>
        ${street('apps', t('Барбершоп Tatko на вулиці містечка вдень', 'Tatko barbershop on a street of the town by day'))}
        <h3>${t('Застосунки для бізнесу', 'Business apps')}</h3>
        <p class="price">${t('3D-аватар з голосовим AI', '3D avatar with voice AI')}<b>${t('від $3&nbsp;000', 'from $3,000')}</b></p>
        <ul>
            ${li([[t('Мобільні застосунки під ключ', 'Turnkey mobile apps'), t('Онлайн-запис, каталог послуг, нагадування, історія візитів. Публікація в App Store і Google Play', 'Online booking, service catalog, reminders, visit history. Published to the App Store and Google Play')], [t('Сайти з онлайн-записом', 'Websites with online booking'), t('Сайт-візитівка, послуги й ціни, команда, сертифікати, анонімні форми', 'Business site, services and prices, team, gift cards, anonymous forms')], [t('AI та комп’ютерний зір', 'AI and computer vision'), t('Розпізнавання жестів, облич, об’єктів; AI-аватари, що відповідають голосом', 'Gesture, face and object recognition; AI avatars that answer by voice')], [t('3D-конфігуратори й AR для e-commerce', '3D configurators and AR for e-commerce'), t('AR-примірка, товари в кімнаті через LiDAR, зміна кольорів і матеріалів', 'AR try-on, products placed in your room with LiDAR, colors and materials')], [t('MVP та прототипи', 'MVPs and prototypes'), t('Швидкий вихід на ринок для стартапів і корпоративних команд', 'Fast time to market for startups and corporate teams')]])}
        </ul>
      </div>
    </div>
    <p class="inds">${t('<b>Галузі:</b> освіта, медицина та терапія, ритейл і e-commerce, корпоративне навчання, сфера послуг, ігри та розваги.', '<b>Industries:</b> education, healthcare and therapy, retail and e-commerce, corporate training, local services, games and entertainment.')}</p>
  </section>

  <section class="wrap" id="reviews">
    <div class="head"><h2>${t('Усі проєкти оцінені на 5.0', 'Every project rated 5.0')}</h2><p>${t('Відгуки клієнтів з Upwork, де в нас 100% Job Success.', 'Client reviews from Upwork, where we hold 100% Job Success.')}</p></div>
    <div class="quotes">
      <figure><blockquote>${t('«Підходить до роботи структуровано й вдумливо, пропонує чіткі рішення. Якість стабільно висока, дедлайни дотримано.»', '“He approaches work in a structured and thoughtful way, provides clear solutions, and communicates effectively. The quality of his work was consistently strong and deadlines were respected.”')}</blockquote><figcaption>${t('Anton K., Unity, VR/AR, жовтень 2025', 'Anton K., Unity, VR/AR, October 2025')}</figcaption></figure>
      <figure><blockquote>${t('«Професійний, компетентний, організований програміст. Взяв код із проблемами й виправив його.»', '“A professional, competent, organized programmer. He took some code that had issues and was able to update and correct it.”')}</blockquote><figcaption>${t('Освітній VR-застосунок', 'Educational VR app')}</figcaption></figure>
      <figure><blockquote>${t('«Добра робота й комунікація, завжди на зв’язку.»', '“Good work, good communication and interaction, and always available to talk or share updates.”')}</blockquote><figcaption>Unity VR, Hurricane VR</figcaption></figure>
    </div>
    <p class="badges">${t('Позначки клієнтів:', 'Client badges:')} ${[['Reliable', 3], ['Clear Communicator', 2], ['Collaborative', 2], ['Committed to Quality', 2], ['Professional', 2], ['Rising Talent', 0]].map(([b, n]) => `<span>${b}${n ? ` ×${n}` : ''}</span>`).join(' ')}</p>
  </section>

  <section class="wrap" id="stack">
    <div class="head"><h2>${t('AI-прискорена розробка', 'AI-accelerated development')}</h2><p>${t('AI вбудований у кожен етап. Ітерації швидші, багів менше, а терміни передбачувані, навіть для невеликої команди.', 'AI is built into every stage. Iterations are faster, bugs are fewer and timelines stay predictable, even with a small team.')}</p></div>
    <div class="tech">
      <ul class="ai">
            ${li([['Claude Code', t('Мультиагентні системи: генерація коду, рефакторинг, ревʼю, власні Skills і сабагенти', 'Multi-agent workflows: code generation, refactoring, review, custom Skills and subagents')], ['OpenSpec', t('Кожна зміна починається з чіткої специфікації', 'Every change starts with a clear spec')], ['Stacked diffs', t('Невеликі прозорі PR замість великих злиттів', 'Small, readable PRs instead of big merges')], ['MCP', t('AI підключений до Jira, Slack та аналітики', 'AI connected to Jira, Slack and analytics')]])}
      </ul>
      <dl class="stack">${[[t('Рушій', 'Engine'), 'Unity, C#, ECS/DOTS, Zenject, UniTask'], ['XR', 'OpenXR, XR Interaction Toolkit, ARKit, ARCore, Vuforia'], [t('Гарнітури', 'Headsets'), 'Apple Vision Pro, Meta Quest, HTC Vive, Kinect'], [t('AI і зір', 'AI &amp; vision'), 'OpenCV, MediaPipe, ChatGPT API, TTS'], [t('Мультиплеєр', 'Multiplayer'), t('Photon, PUN, Mirror, власний мережевий код', 'Photon, PUN, Mirror, custom netcode')], [t('Бекенд', 'Backend'), 'Firebase, PlayFab, REST API, Crashlytics'], [t('Аналітика', 'Analytics'), 'Unity Analytics, AppsFlyer, Appodeal'], [t('3D і Web3', '3D &amp; Web3'), t('Blender, шейдери, LOD, TON, NFT', 'Blender, shaders, LOD, TON, NFT')]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
    </div>
  </section>

  <section class="wrap contact" id="contact">
    <div class="ask">
      <h2>${t('Розкажіть про ваш проєкт', 'Tell us about your project')}</h2>
      <p>${t('Гра, VR-тренажер чи застосунок для запису клієнтів. Відповімо протягом доби й запропонуємо, з чого почати.', 'A game, a VR simulator or a booking app for your clients. We reply within a day and suggest where to start.')}</p>
      <form data-subject="${t('Новий проєкт', 'New project')}" data-done="${t('Текст скопійовано, вставте його в чат', 'Text copied, paste it into the chat')}">
        <fieldset><legend>${t('Що потрібно зробити?', 'What do you need?')}</legend>
          ${t(['Гра', 'AR або VR', 'Застосунок', 'Сайт', 'Ще не знаю'], ['A game', 'AR or VR', 'An app', 'A website', 'Not sure yet']).map((x, i) => `<label><input type="radio" name="k" value="${x}"${i ? '' : ' checked'}><span>${x}</span></label>`).join('')}
        </fieldset>
        <label class="ta"><span>${t('Кілька слів про ідею', 'A few words about the idea')}</span><textarea name="m" rows="3"></textarea></label>
        <div class="cta"><button class="btn" type="submit">${t('Написати листа', 'Write an email')}</button><a class="more tg" href="https://t.me/ORIK0" target="_blank" rel="noopener">${t('Або в Telegram', 'Or on Telegram')}</a></div>
        <p class="note" role="status">${t('Відкриється ваша пошта з готовим листом.', 'Your mail app opens with the letter ready.')}</p>
      </form>
    </div>
    ${lot('plot-' + t('uk', 'en'), t('Порожня ділянка з краном і щитом «Ваш проєкт»', 'An empty plot with a crane and a sign that says Your project'))}
  </section>
</main>

<footer class="wrap">
  <a href="mailto:rwgstudiogames@gmail.com">rwgstudiogames@gmail.com</a>
  <a href="https://t.me/ORIK0" target="_blank" rel="noopener">Telegram @ORIK0</a>
  <a href="https://www.upwork.com/freelancers/~01f68cb6720bb9057c" target="_blank" rel="noopener">Upwork</a>
  <a href="https://www.linkedin.com/company/98106364/" target="_blank" rel="noopener">LinkedIn</a>
  <span>© 2026 RWG Studio, ${t('Рівне, Україна', 'Rivne, Ukraine')}</span>
</footer>
</body>
</html>
`;
};
const S = JSON.parse(rd('tools/shots.json'));
fs.writeFileSync(path.join(root, 'index.html'), page(false)); fs.writeFileSync(path.join(root, 'en/index.html'), page(true)); console.log('готово');
