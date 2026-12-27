// node tools/build.mjs: збирає всі сторінки обох мов з одного шаблону.
// Тексти правте тут: t('українською', 'англійською'). Самі сторінки руками не чіпайте, їх перезапише.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const root = path.resolve(import.meta.dirname, '..'), rd = f => fs.readFileSync(path.join(root, f)), ver = (...f) => crypto.createHash('md5').update(Buffer.concat(f.map(rd))).digest('hex').slice(0, 8);
const town = JSON.parse(rd('tools/town.json')), S = JSON.parse(rd('tools/shots.json')), logoPath = String(rd('assets/rwg-logo.svg')).match(/<path[^>]*\sd=['"]([^'"]+)['"]/)[1], SITE = 'https://rwgstudio.com.ua/';
const V = { css: ver('css/site.css'), js: ver('js/site.js'), live: ver('js/live.js', 'js/town.js', 'js/game.js', 'assets/town/live/town.bin', 'assets/town/live/light-day-2048.webp', 'assets/town/live/light-night-2048.webp') };
const PRIV = ['pryvatnist/', 'en/privacy/'];
// Мова: спершу вибір людини (UA/EN), далі українська в Україні (часовий пояс) або з українською в браузері, решті англійська.
// Роботів і переходи всередині сайту не чіпаємо: Google має бачити обидві версії, а кнопка UA має працювати й без localStorage.
const FOREIGN = `function(){var n=navigator,s,z='';try{s=localStorage.getItem('rwg-lang')}catch(e){}if(s)return s==='en';if(/bot\\/|adsbot|crawler|spider|slurp|google-inspection|lighthouse/i.test(n.userAgent))return false;try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}return !/^Europe\\/(Kyiv|Kiev|Uzhgorod|Zaporozhye|Simferopol)$/.test(z)&&!(n.languages||[n.language]).some(function(x){return /^uk/i.test(x)})}`;
const SLUG = { game: ['rozrobka-ihor/', 'en/game-development/'], vr: ['rozrobka-ar-vr/', 'en/ar-vr-development/'], app: ['rozrobka-zastosunkiv/', 'en/app-development/'], site: ['rozrobka-saitiv/', 'en/website-development/'], roblox: ['rozrobka-ihor-roblox/', 'en/roblox-game-development/'] };
const UPWORK = 'https://www.upwork.com/freelancers/~01f68cb6720bb9057c', AGENCY = 'https://www.upwork.com/agencies/1615701738928648192/', GA = 'G-J21MQWY1ZJ'      // GA: номер потоку Google Analytics, порожньо = нічого не рахуємо і не питаємо
   ;

const site = en => {
  const t = (uk, e) => en ? e : uk, L = en ? 1 : 0, home = en ? 'en/' : '', gp = 'https://play.google.com/store/apps/details?id=';
  const [TW, TH] = town.ratio;

  // ---------- проєкти: [назва, підпис на мапі, напрями, вид, абзаци, посилання, знімки]
  const P = {
    tatko: ['Tatko Barbershop', 'Tatko', 'app', t('Застосунок для iPhone', 'iPhone app'), [t('Запис у барбершоп без дзвінків: вибір майстра й вільного часу, послуги з цінами, нагадування, історія візитів, перенесення й скасування в один дотик.', 'Barbershop booking without phone calls: pick a barber and a free slot, see services and prices, get reminders, view visit history, reschedule or cancel in one tap.')],
      [t('https://apps.apple.com/ua/app/tatko-barbershop/id6760706074', 'https://apps.apple.com/us/app/tatko-barbershop/id6760706074'), t('Відкрити в App Store', 'View on the App Store')], [['tatko-barbers', t('Tatko: список барберів з рейтингами', 'Tatko: barbers with ratings')], ['tatko-booking', t('Tatko: вибір дати й часу запису', 'Tatko: picking a date and time')], ['tatko-profile', t('Tatko: профіль клієнта із запланованими візитами', 'Tatko: client profile with upcoming visits')]]],
    trish: ['Trish Wood', 'Trish Wood', 'site', t('Інтернет-магазин із 3D', 'Online store with 3D'), [t('Магазин меблевої майстерні з Рівного. Покупець заходить у кімнати 3D-будинку, розставляє меблі у своїй кімнаті та бачить виріб у вибраному кольорі дерева.', 'Store for a furniture workshop in Rivne, Ukraine. Shoppers walk through the rooms of a 3D house, arrange furniture in a room of their own and see each piece in the wood color they pick.'), t('Товари й ціни приходять із KeyCRM, туди ж одразу потрапляють замовлення.', 'Products and prices come from KeyCRM, and orders go straight back into it.')],
      ['https://trish-wood.com/', t('Відкрити сайт', 'Visit the site')], [['trish-desktop', t('Магазин меблів Trish Wood на комп’ютері: 3D-будинок із кімнатами', 'Trish Wood furniture store on desktop: a 3D house with rooms')], ['trish-mobile', t('Картка крісла Pulse на телефоні з вибором кольору дерева', 'Pulse chair page on mobile with a wood color picker')]]],
    yae: [t('Студія «Яє»', 'Yae Psychology Studio'), t('Студія «Яє»', 'Yae Studio'), 'site', t('Сайт психологічної студії', 'Psychology studio website'), [t('Послуги й ціни, команда з прямим записом, подарункові сертифікати, анонімна форма та нагадування в Telegram і Viber.', 'Services and prices, therapists with direct booking, gift cards, an anonymous contact form and reminders via Telegram and Viber.')],
      ['https://studioiam.com.ua/', t('Відкрити сайт', 'Visit the site')], [['yae-desktop', t('Сайт студії «Яє» на комп’ютері', 'Yae studio website on desktop')], ['yae-mobile', t('Сайт студії «Яє» на телефоні', 'Yae studio website on mobile')]]],
    mechat: ['MeChat', 'MeChat', 'game', t('Гра PlayMe Studio, 10M+ завантажень', 'Game by PlayMe Studio, 10M+ downloads'), [t('Інтерактивні історії в переписці, де вибір гравця змінює фінал. У Google Play понад 10 мільйонів завантажень.', 'Interactive chat stories where the player’s choices change the ending. Over 10 million downloads on Google Play.'), t('Керівник RWG Орест Бощенко працював над грою в PlayMe Studio. Він відповідав за збереження, які синхронізуються із сервером, віддалені налаштування з A/B-тестами та систему подій між модулями.', 'RWG lead Orest Boshchenko worked on the game at PlayMe Studio. He was responsible for saves that sync with the backend, remote config with A/B tests and the event system between modules.'), t('Ще переводив проєкт на нову архітектуру, шукав причини збоїв і оптимізував пам’ять та частоту кадрів для недорогих телефонів.', 'He also moved the project to a new architecture, tracked down crashes and optimized memory and frame rate for low-end phones.')], [gp + 'world.playme.mechat', t('Відкрити в Google Play', 'View on Google Play')]],
    olivia: ['Olivia’s Mysteries', 'Olivia’s Mysteries', 'game', t('Гра 8K Games, 10K+ завантажень', 'Game by 8K Games, 10K+ downloads'), [t('Мердж-гра з детективною історією: поєднуєте предмети, заробляєте монети й відновлюєте занедбані садиби та сади. Грати можна й без інтернету.', 'A merge game with a detective story: combine items, earn coins and restore run-down mansions and gardens. It works offline too.'), t('У 8K Games Орест Бощенко відповідав за технічний напрям і керував командою Unity-розробників: робив прототипи, перевіряв нові механіки та узгоджував рішення з дизайнерами й продюсерами.', 'At 8K Games Orest Boshchenko led the technical direction and managed a team of Unity developers: he prototyped, validated new mechanics and aligned solutions with designers and producers.')], [gp + 'com.eightkgames.travelmerge', t('Відкрити в Google Play', 'View on Google Play')]],
    thinky: ['Thinky: Brain Training', 'Thinky', 'app', t('Застосунок PlayMe Studio, 5K+ завантажень', 'App by PlayMe Studio, 5K+ downloads'), [t('Короткі вправи на пам’ять, увагу, реакцію, логіку, математику й мову. Складність підлаштовується під людину, а статистика показує її результати.', 'Short exercises for memory, attention, reaction, logic, math and language. The difficulty adapts to the person, and statistics show their results.'), t('Орест Бощенко розробляв цей застосунок у PlayMe Studio.', 'Orest Boshchenko developed this app at PlayMe Studio.')], [gp + 'world.playme.brainapp', t('Відкрити в Google Play', 'View on Google Play')]],
    breath: ['Fighting with Breath VR', 'Breath VR', 'vr game', 'Meta Quest, HTC Vive', [t('Бій на мечах у VR. Дихання гравця сповільнює час, а суперник зі штучним інтелектом підлаштовується під нього.', 'Sword fighting in VR. The player’s breathing slows down time, while an AI opponent adapts to them.')], null, [['breath-shot', t('Fighting with Breath VR: манекени з мечем на арені, знімок із гри', 'Fighting with Breath VR: dummies with a sword in the arena, in-game screenshot')]]],
    doc: ['Talk to Doc', 'Talk to Doc', 'vr', 'Meta Quest, HTC Vive', [t('Віртуальний пес на базі ChatGPT, який слухає підлітків і підтримує їх у реальному часі.', 'A ChatGPT-powered virtual dog that listens to teenagers and supports them in real time.')], null, [['doc-shot', t('Talk to Doc: віртуальний пес і рука користувача, знімок із VR', 'Talk to Doc: the virtual dog and the user’s hand, a VR screenshot')]]],
    bear: ['Wheel Bear Done', 'Wheel Bear', 'game', t('Гра для iOS та Android', 'Game for iOS and Android'), [t('Аркада про ведмедя на моноколесі з розвитком навичок і кастомізацією.', 'An arcade game about a bear on a unicycle, with skill progression and customization.')], null, [['bear-shot', t('Обкладинка гри Wheel Bear Done', 'Wheel Bear Done cover art')]]],
    rug: ['+1 Scrub a Rug!', 'Scrub a Rug', 'game', t('Наша гра в Roblox', 'Our game on Roblox'), [t('Чистиш брудні килими, і з них вистрибують тварини: 96 видів у 12 світах. Вони живуть у твоєму загоні й заробляють щосекунди.', 'Clean dirty rugs and animals jump out of them: 96 kinds in 12 worlds. They live in your pen and earn cash every second.')], ['https://www.roblox.com/games/92355176800911', t('Грати в Roblox', 'Play on Roblox')], [['rug-cover', t('Обкладинка гри +1 Scrub a Rug!: новачок із щіткою і профі з драконом', '+1 Scrub a Rug! cover: a beginner with a brush and a pro with a dragon')]]],
    giant: ['+1 Throw A Rock Into A Giant!', t('Велетень', 'Giant'), 'game', t('Наша гра в Roblox', 'Our game on Roblox'), [t('Качаєш силу, кидаєш камінь велетню в пащу й дивишся, як глибоко він проб’ється. 11 велетнів в 11 світах і 64 улюбленці.', 'Train your strength, throw a rock into a giant’s mouth and see how deep it goes. 11 giants in 11 worlds and 64 pets.')], ['https://www.roblox.com/games/117929592764885', t('Грати в Roblox', 'Play on Roblox')], [['giant-cover', t('Обкладинка гри +1 Throw A Rock Into A Giant!: гравець кидає камінь у пащу велетня', '+1 Throw A Rock Into A Giant! cover: a player throws a rock into the giant’s mouth')]]]
  }, ORDER = ['trish', 'tatko', 'mechat', 'yae', 'olivia', 'rug', 'giant', 'breath', 'doc', 'thinky', 'bear'];
  const CAT = { game: t('Ігри', 'Games'), vr: t('AR і VR', 'AR and VR'), app: t('Застосунки', 'Apps'), site: t('Сайти', 'Websites') };

  // ---------- послуги: [назва, коротко, ціна, пояснення до ціни, що робимо, приклади, title, description, h1, вступ]
  const exact = t('Ціна орієнтовна й може змінитися після обговорення проєкту.', 'This is an estimate and may change after we discuss the project.'), exacts = t('Ціни орієнтовні й можуть змінитися після обговорення проєкту.', 'These are estimates and may change after we discuss the project.');
  const SV = {
    game: [t('Гра', 'A game'), t('Мобільна, у браузері чи в Roblox', 'Mobile, browser or Roblox'), [[t('Гра на Unity або в Roblox', 'Unity or Roblox game'), t('від $700', 'from $700'), 700]], exact,
      [[t('Гра під ключ', 'Turnkey game'), t('Від прототипу механіки до сторінки в App Store і Google Play', 'From a prototype of the mechanic to a page on the App Store and Google Play')], [t('Мультиплеєр', 'Multiplayer'), t('Гра онлайн на Photon і Mirror', 'Online play on Photon and Mirror')], [t('Різні жанри', 'Different genres'), t('Гіперказуальні, мідкорні, мердж, головоломки', 'Hypercasual, midcore, merge, puzzle')], [t('Ігри в Roblox', 'Roblox games'), `${t('Маємо дві власні, зробимо й вашу.', 'We have two of our own and can build yours.')} <a class="in" href="/${SLUG.roblox[L]}">${t('Докладніше', 'More')}</a>`], [t('Життя після запуску', 'Life after launch'), t('Збереження в хмарі, A/B-тести, аналітика, події та оновлення', 'Cloud saves, A/B tests, analytics, events and updates')], [t('Оптимізація', 'Optimization'), t('Графіка, пам’ять, кадри на секунду: до +40% продуктивності', 'Graphics, memory, frame rate: up to +40% performance')]],
      ['mechat', 'olivia', 'rug', 'giant', 'bear'], t('Розробка ігор на Unity та Roblox', 'Unity and Roblox Game Development'), t('Розробка ігор на Unity та в Roblox від $700: прототип, мультиплеєр, публікація в App Store і Google Play. Студія з Рівного з двома власними іграми.', 'Unity and Roblox game development from $700: prototype, multiplayer, release on the App Store and Google Play. Ukrainian studio with two games of its own.'), t('Розробка ігор під ключ', 'Game development, from idea to launch'), t('Робимо гіперказуальні та мідкорні ігри, мердж, головоломки та ігри з мультиплеєром на Unity, а також ігри в Roblox. Ведемо гру від ідеї до сторінки в App Store і Google Play. У дві наші власні гри в Roblox можна зіграти просто зараз.', 'We make hypercasual and midcore games, merge, puzzle and multiplayer games in Unity, as well as Roblox games. We take a game from idea to its page on the App Store and Google Play. Two Roblox games of our own are live, and you can play them right now.')],
    vr: ['AR / VR', t('Тренажери, навчання, AR-вітрини', 'Training, education, AR for retail'), [[t('AR або VR-застосунок', 'AR or VR app'), t('від $600', 'from $600'), 600]], exact,
      [[t('Тренажери та навчання', 'Training simulators'), t('Застосунки для Vision Pro, Meta Quest і HTC Vive', 'Apps for Vision Pro, Meta Quest and HTC Vive')], [t('Освіта й терапія', 'Education and therapy'), t('Освітні й терапевтичні VR-застосунки', 'Educational and therapy VR apps')], [t('AR для товарів', 'AR for products'), t('Товар у кімнаті клієнта, примірка, зміна кольорів і матеріалів', 'Your product in the client’s room, try-on, colors and materials')], [t('Комп’ютерний зір', 'Computer vision'), t('Розпізнавання жестів, облич і предметів', 'Gesture, face and object recognition')], [t('Спільні VR-простори', 'Shared VR spaces'), t('Віртуальні світи, де люди зустрічаються онлайн', 'Virtual worlds where people meet online')]],
      ['breath', 'doc'], t('Розробка AR і VR застосунків', 'AR and VR App Development'), t('Розробка AR/VR від $600: тренажери, навчання та ігри для Meta Quest, Vision Pro і HTC Vive, AR для товарів. Знімки робіт і відгуки клієнтів.', 'AR/VR development from $600: training, education and games for Meta Quest, Vision Pro and HTC Vive, AR for products. Screenshots and client reviews.'), t('Розробка AR і VR', 'AR and VR development'), t('Робимо застосунки для VR-шоломів і доповнену реальність для телефонів на Unity з OpenXR, ARKit і ARCore. Керівник студії Орест Бощенко вів команду із шести розробників у двох VR-проєктах.', 'We build apps for VR headsets and augmented reality for phones in Unity with OpenXR, ARKit and ARCore. Studio lead Orest Boshchenko led a team of six developers on two VR projects.')],
    app: [t('Застосунок', 'An app'), t('Запис клієнтів, каталог, AI-помічник', 'Booking, catalog, AI assistant'), [[t('Застосунок', 'App'), t('від $1&nbsp;000', 'from $1,000'), 1000], [t('3D-аватар з голосовим AI', '3D avatar with voice AI'), t('від $700', 'from $700'), 700]], exacts,
      [[t('Запис клієнтів', 'Client booking'), t('Вільний час, послуги з цінами, нагадування, історія візитів', 'Free slots, services with prices, reminders, visit history')], [t('AI-аватар', 'AI avatar'), t('3D-персонаж, який слухає клієнта й відповідає голосом', 'A 3D character that listens to the client and answers by voice')], [t('AR у застосунку', 'AR in the app'), t('Товар у кімнаті клієнта, розпізнавання місць і предметів', 'Your product in the client’s room, recognition of places and objects')], [t('Перша версія для перевірки ідеї', 'First version to test an idea'), t('MVP і прототипи для стартапів та компаній', 'MVPs and prototypes for startups and companies')], [t('Публікація', 'Release'), t('App Store і Google Play разом з проходженням перевірки', 'App Store and Google Play, review included')]],
      ['tatko', 'thinky'], t('Розробка мобільних додатків і застосунків під ключ', 'Mobile App Development for Business'), t('Розробка мобільних додатків для бізнесу під ключ від $1000: онлайн-запис, каталог послуг, нагадування, AI-аватар. Публікація в App Store і Google Play.', 'Mobile apps for business from $1,000: online booking, service catalog, reminders, AI avatar. We handle the App Store and Google Play release.'), t('Розробка застосунків для бізнесу', 'App development for business'), t('Робимо мобільні застосунки, або ж додатки, якими клієнт користується сам: записується до майстра, обирає товар, отримує нагадування. Ви отримуєте застосунок, опублікований у сторах.', 'We build apps your clients can use on their own: book a specialist, choose a product, get a reminder. You get an app that is live in the stores.')],
    site: [t('Сайт', 'A website'), t('Магазин, запис онлайн, 3D-вітрина', 'Store, online booking, 3D showroom'), [[t('Сайт', 'Website'), t('від $400', 'from $400'), 400], [t('Інтернет-магазин', 'Online store'), t('від $900', 'from $900'), 900]], exacts,
      [[t('Інтернет-магазин', 'Online store'), t('Товари, ціни й замовлення пов’язані з KeyCRM', 'Products, prices and orders connected to KeyCRM')], [t('Сайт із записом', 'Website with booking'), t('Послуги й ціни, команда, сертифікати, анонімні форми', 'Services and prices, team, gift cards, anonymous forms')], [t('3D на сайті', '3D on the site'), t('Кімнати, у які можна зайти, і товар у вибраному кольорі', 'Rooms you can walk into and products in the color you pick')], [t('Нагадування клієнтам', 'Client reminders'), t('У Telegram і Viber', 'Via Telegram and Viber')]],
      ['trish', 'yae'], t('Розробка сайтів та інтернет-магазинів із 3D', 'Website and 3D Online Store Development'), t('Розробка сайтів від $400 та інтернет-магазинів від $900: 3D-вітрина, онлайн-запис, зв’язок із KeyCRM. Приклади: Trish Wood, студія «Яє».', 'Websites from $400 and online stores from $900: 3D showroom, online booking, KeyCRM integration. Examples: Trish Wood, Yae studio.'), t('Розробка сайтів та інтернет-магазинів', 'Website and online store development'), t('Робимо сайти, які хочеться роздивлятися: з 3D-кімнатами, вибором кольору й записом онлайн. І водночас зручні для власника: у Trish Wood товари, ціни та замовлення пов’язані з KeyCRM.', 'We make websites people want to explore, with 3D rooms, color pickers and online booking. They are convenient for the owner too: at Trish Wood, products, prices and orders are connected to KeyCRM.')]
    ,roblox: [t('Гра в Roblox', 'A Roblox game'), '', [[t('Гра в Roblox', 'Roblox game'), t('від $700', 'from $700'), 700]], exact,
      [[t('Гра під ключ', 'The whole game'), t('Механіка, карта, інтерфейс, магазин і публікація', 'Mechanics, map, interface, shop and release')], [t('Світи й 3D-моделі', 'Worlds and 3D models'), t('Моделюємо в Blender, збираємо в Roblox Studio', 'We model in Blender and build in Roblox Studio')], [t('Розвиток гравця', 'Player progression'), t('Улюбленці, нові світи, переродження, рідкісні знахідки', 'Pets, new worlds, rebirths, rare finds')], [t('Заробіток гри', 'Monetization'), t('Перепустки (Game Pass) і товари за Robux', 'Game passes and items for Robux')], [t('Щоб гравці повертались', 'Bringing players back'), t('Щоденні завдання, серії входів, бейджі, сезонні події', 'Daily quests, login streaks, badges, seasonal events')], [t('Доробка вашої гри', 'Work on your existing game'), t('Нові світи й механіки, виправлення помилок', 'New worlds and mechanics, bug fixes')]],
      ['giant', 'rug'], t('Розробка ігор у Roblox на замовлення', 'Roblox Game Development Studio'), t('Розробка ігор у Roblox від $700: механіка, карта, 3D-моделі, магазин за Robux, публікація. Студія з Рівного, у дві наші гри можна зіграти зараз.', 'Roblox game development from $700: mechanics, maps, 3D models, Robux shop and release. Ukrainian studio with two live Roblox games you can play now.'), t('Розробка ігор у Roblox', 'Roblox game development'), t('Робимо ігри в Roblox повністю: від ідеї й карти до магазину за Robux і публікації. Маємо дві власні гри, тож показуємо роботу наживо: зайдіть і зіграйте.', 'We make complete Roblox games, from the idea and the map to the Robux shop and release. We run two games of our own, so you can judge our work live: just join and play.')]
  }, KINDS = ['game', 'vr', 'app', 'site'], PAGES = ['game', 'roblox', 'vr', 'app', 'site'];
  // що ще є на сторінці послуги: [від чого залежить ціна, що підготувати, питання й відповіді]
  const support = [t('Що буде після запуску?', 'What happens after launch?'), t('Можемо підтримувати проєкт далі: аналітика, оновлення й нові можливості.', 'We can keep supporting the project: analytics, updates and new features.')];
  const pay = [t('Як відбувається оплата?', 'How do I pay?'), t('На рахунок ФОП. На роботу складаємо договір.', 'To our registered business account in Ukraine. We sign a contract for the work.')];
  const PG = {
    game: [[[t('Механіка', 'Mechanics'), t('Одна проста дія коштує менше, ніж кілька режимів із прокачуванням', 'One simple action costs less than several modes with progression')], [t('Гра онлайн', 'Online play'), t('Мультиплеєр додає мережеву частину й довшу перевірку', 'Multiplayer adds a network part and longer testing')], [t('Вигляд', 'Look'), t('2D чи 3D, скільки персонажів, рівнів та анімацій', '2D or 3D, how many characters, levels and animations')], [t('Платформи', 'Platforms'), t('Тільки телефони чи ще й браузер', 'Phones only or the browser too')]],
      [t('Кілька ігор, на які має бути схожа ваша', 'A few games you want yours to resemble'), t('Для кого гра і де вона має вийти', 'Who the game is for and where it should be released'), t('Бажаний термін і бюджет, хоча б приблизно', 'Your deadline and budget, at least roughly')],
      [[t('Скільки коштує розробка гри?', 'How much does it cost to make a game?'), t('Гра на Unity або в Roblox коштує від $700. Ціна орієнтовна: вона залежить від переліку вище й може змінитися після обговорення проєкту.', 'A Unity or Roblox game costs from $700. This is an estimate: it depends on the list above and may change after we discuss the project.')], [t('Скільки часу займає розробка гри?', 'How long does it take to make a game?'), t('Unity-гра для телефонів або браузера триває від 14 днів. Термін назвемо, коли домовимось про механіку й кількість рівнів.', 'A Unity game for phones or the browser takes from 14 days. We estimate the timeline once we agree on the mechanics and the number of levels.')], [t('Чи можна побачити гру до релізу?', 'Can I see the game before release?'), t('Так. Працюємо короткими етапами, тож ви отримуєте збірки, які можна запустити самому, ще під час розробки.', 'Yes. We work in short stages, so you get builds you can run yourself while development is still going.')], [t('Хто публікує гру в сторах?', 'Who publishes the game?'), t('Ми. Публікація в App Store і Google Play разом із перевіркою входить у роботу під ключ.', 'We do. Release on the App Store and Google Play, review included, is included when we build the whole project.')], support]],
    roblox: [[[t('Механіка', 'Mechanics'), t('Одна проста дія коштує менше, ніж кілька режимів із прокачуванням', 'One simple action costs less than several modes with progression')], [t('Світи', 'Worlds'), t('Скільки карт і наскільки вони деталізовані', 'How many maps and how detailed they are')], [t('Моделі та анімації', 'Models and animation'), t('Створені з нуля чи готові з бібліотеки Roblox', 'Made from scratch or taken from the Roblox library')], [t('Магазин і події', 'Shop and events'), t('Скільки товарів, нагород і щоденних завдань потрібно', 'How many items, rewards and daily quests you need')]],
      [t('Дві-три гри в Roblox, на які має бути схожа ваша', 'Two or three Roblox games you want yours to resemble'), t('Група Roblox, де гра житиме, або бажання її створити', 'A Roblox group for the game, or a plan to create one'), t('Бажаний термін і бюджет, хоча б приблизно', 'Your deadline and budget, at least roughly')],
      [[t('Скільки коштує гра в Roblox?', 'How much does a Roblox game cost?'), t('Від $700. Ціна орієнтовна: вона залежить від переліку вище й може змінитися після обговорення проєкту.', 'From $700. This is an estimate: it depends on the list above and may change after we discuss the project.')], [t('Хто отримує Robux із гри?', 'Who gets the Robux the game earns?'), t('Той, кому належить гра. Якщо опублікувати її у вашій групі Roblox, Robux приходять на рахунок групи.', 'Whoever owns the game. If it is published in your Roblox group, the Robux go to the group’s balance.')], [t('Чи працюватиме гра на телефоні?', 'Will the game work on phones?'), t('Так. Roblox запускає ту саму гру на телефоні й комп’ютері, а кнопки та інтерфейс ми робимо під обидва.', 'Yes. Roblox runs the same game on phones and computers, and we design the controls and interface for both.')], [t('Можете доробити вже готову гру?', 'Can you improve a game that already exists?'), t('Так. Спершу подивимось проєкт у Roblox Studio, а тоді назвемо ціну змін.', 'Yes. First we look at the project in Roblox Studio, then we quote the changes.')], support]],
    vr: [[[t('Пристрій', 'Device'), t('AR на телефоні, один VR-шолом чи кілька різних', 'AR on a phone, one VR headset or several different ones')], [t('3D-моделі', '3D models'), t('Готові чи створені з нуля, і наскільки детальні', 'Ready-made or built from scratch, and how detailed')], [t('Взаємодія', 'Interaction'), t('Роздивитися, взяти в руки чи виконати процедуру з перевіркою дій', 'Look around, pick things up or perform a procedure with every action checked')], [t('Кілька людей одразу', 'Several people at once'), t('Спільний простір потребує мережевої частини', 'A shared space needs a network part')]],
      [t('Які шоломи або телефони ви вже маєте', 'Which headsets or phones you already have'), t('Чого має навчити або що має показати застосунок', 'What the app should teach or show'), t('Моделі, креслення чи фото, якщо вони є', 'Models, drawings or photos, if you have them')],
      [[t('На яких пристроях це працює?', 'Which devices do you support?'), t('Vision Pro, Meta Quest і HTC Vive. AR працює на телефонах з iOS та Android.', 'Vision Pro, Meta Quest and HTC Vive. AR runs on iOS and Android phones.')], [t('Чи буде зображення плавним?', 'Will it run smoothly?'), t('За цим стежимо окремо: спрощуємо моделі, шейдери та завантаження під ваш пристрій.', 'We watch this closely: we optimize models, shaders and loading for your device.')], [t('Скільки коштує AR або VR?', 'How much does AR or VR cost?'), t('AR або VR-застосунок коштує від $600. Ціна орієнтовна: вона залежить від переліку вище й може змінитися після обговорення проєкту.', 'An AR or VR app costs from $600. This is an estimate: it depends on the list above and may change after we discuss the project.')], [t('Чи потрібен телефон із LiDAR?', 'Do I need a phone with LiDAR?'), t('Не завжди. LiDAR точніше сканує кімнату, але він є не в усіх телефонах. Тому пристрої обираємо на самому початку.', 'Not always. LiDAR scans a room more precisely, but not every phone has it. That is why we choose the devices at the very start.')], [t('Чи можна додати AI?', 'Can you add AI?'), t('Так. Talk to Doc розмовляє завдяки ChatGPT, а суперник у Fighting with Breath VR підлаштовується під гравця.', 'Yes. Talk to Doc is powered by ChatGPT, and the opponent in Fighting with Breath VR adapts to the player.')]]],
    app: [[[t('Хто користується', 'Who uses it'), t('Тільки клієнт чи ще майстер і адміністратор', 'Only the client, or also the specialist and the administrator')], [t('Запис', 'Booking'), t('Розклад, перенесення, нагадування, історія візитів', 'Schedule, rescheduling, reminders, visit history')], [t('Зв’язок з іншими програмами', 'Connections'), t('Ваш розклад, сайт або CRM', 'Your schedule, website or CRM')], [t('AI та AR', 'AI and AR'), t('Голосовий аватар, розпізнавання, товар у кімнаті', 'A talking avatar, recognition, a product in the room')]],
      [t('Як клієнти записуються або купують зараз', 'How clients book or buy now'), t('Перелік послуг із цінами', 'Your list of services with prices'), t('Приклади застосунків, які вам зручні', 'Apps you find convenient')],
      [[t('Скільки коштує мобільний додаток?', 'How much does an app cost?'), t('Застосунок коштує від $1&nbsp;000, 3D-аватар з голосовим AI від $700. Ціни орієнтовні: вони залежать від переліку вище й можуть змінитися після обговорення проєкту.', 'An app costs from $1,000, a 3D avatar with voice AI from $700. These are estimates: they depend on the list above and may change after we discuss the project.')], [t('Застосунок буде в App Store і Google Play?', 'Will it be on the App Store and Google Play?'), t('Так, публікація входить у роботу під ключ. Tatko Barbershop уже є в App Store.', 'Yes, release is included when we build the whole project. Tatko Barbershop is already on the App Store.')], [t('З чого почати, якщо є лише ідея?', 'What if I only have an idea?'), t('З прототипу головного екрана. Його можна показати своїм клієнтам і вже тоді вирішувати, що робити далі.', 'Start with a prototype of the main screen. You can show it to your clients and then decide what to do next.')], support]],
    site: [[[t('Обсяг', 'Size'), t('Скільки сторінок, послуг або товарів', 'How many pages, services or products')], ['3D', t('Чи потрібні моделі товарів і кімнати, у які можна зайти', 'Whether you need product models and rooms to walk into')], [t('Дія клієнта', 'What visitors do'), t('Просто прочитати, записатися чи оформити замовлення', 'Just read, book a visit or place an order')], [t('Зв’язок із CRM', 'CRM connection'), t('Звідки сайт бере ціни й куди віддає замовлення', 'Where the site takes prices from and where it sends orders')]],
      [t('Логотип, фото й тексти, якщо вони є', 'Your logo, photos and texts, if you have them'), t('Перелік послуг або товарів із цінами', 'Your list of services or products with prices'), t('Два-три сайти, які вам подобаються', 'Two or three websites you like')],
      [[t('Чи зможу я сам змінювати товари й ціни?', 'Can I change products and prices myself?'), t('Так можна зробити. У Trish Wood товари й ціни приходять на сайт із KeyCRM.', 'It can be set up that way. At Trish Wood, products and prices come to the site from KeyCRM.')], [t('Куди приходять замовлення?', 'Where do orders go?'), t('У Trish Wood вони одразу потрапляють у KeyCRM. А на сайті студії «Яє» є нагадування в Telegram і Viber.', 'At Trish Wood they go straight into KeyCRM. And the Yae studio website has reminders in Telegram and Viber.')], [t('Чи не гальмуватиме 3D на телефоні?', 'Will 3D slow the site down on a phone?'), t('На нашій головній спершу відкривається сама сторінка, а 3D-містечко довантажується після неї.', 'On our home page, the page itself opens first and the 3D town loads after it.')], [t('Скільки коштує сайт?', 'How much does a website cost?'), t('Сайт коштує від $400, інтернет-магазин від $900. Ціни орієнтовні: вони залежать від переліку вище й можуть змінитися після обговорення проєкту.', 'A website costs from $400, an online store from $900. These are estimates: they depend on the list above and may change after we discuss the project.')]]]
  };
  const price = s => `<div class="price">${(s[2] || []).map(([n, c]) => `<p><i>${n}</i><b>${c}</b></p>`).join('')}<span>${s[3]}</span></div>`;
  const steps = [
    [t('Концепт і дизайн', 'Concept and design'), t('Домовляємось, що саме робимо, і збираємо прототип головного екрана або механіки', 'We agree on what we are making and build a prototype of the main screen or mechanic')],
    [t('Розробка', 'Development'), t('Короткі етапи, щоденні новини й збірки, які можна спробувати самому', 'Short stages with daily updates and builds you can try yourself')],
    [t('Перевірка', 'Testing'), t('Швидкість, пам’ять, помилки, робота на слабких пристроях', 'Speed, memory, bugs, how it runs on low-end devices')],
    [t('Публікація', 'Release'), t('App Store, Google Play або магазини VR-шоломів, разом із перевіркою', 'App Store, Google Play or headset stores, review included')],
    [t('Підтримка', 'Support'), t('Аналітика, оновлення й нові можливості після запуску', 'Analytics, updates and new features after launch')]
  ];

  // ---------- одна сторінка: каркас
  const ED = '-c';      // літера міста: нові картинки = нова літера тут, у css і в misto/images.mjs
  const page = ({ dir, other, title, desc, main, ld = [], isHome, og = `og-rwg${ED}${en ? '-en' : ''}.jpg`, hero = '', body = '' }) => {
    const depth = dir.split('/').length - 1, R = '../'.repeat(depth), A = R + 'assets/', H = isHome ? '' : R + home || './';
    const lot = (n, sizes, alt = '', extra = 'loading="lazy"') => `<img class="lot" src="${A}town/lot-${n}${ED}-440.webp" srcset="${A}town/lot-${n}${ED}-440.webp 440w, ${A}town/lot-${n}${ED}-880.webp 880w" sizes="${sizes}" width="880" height="940" alt="${alt}" decoding="async" ${extra}>`;
    const shots = a => a ? /-(shot|cover)$/.test(a[0][0]) ? `<img class="shot" src="${A}work/${a[0][0]}.webp" ${/cover$/.test(a[0][0]) ? 'width="768" height="432"' : 'width="635" height="480"'} alt="${a[0][1]}" loading="lazy" decoding="async">` : `<div class="dev ${a.length > 2 ? 'phones' : 'duo'}">${a.map(([n, alt]) => `<img class="${/desktop/.test(n) ? 'dk' : 'ph'}" src="${A}work/${n}.webp" width="${S[n][0]}" height="${S[n][1]}" alt="${alt}" loading="lazy" decoding="async">`).join('')}</div>` : '';
    const full = k => { const [, , , , ps, link, dev] = P[k]; return `${ps.map(p => `<p>${p}</p>`).join('')}${link ? `<a class="more" href="${link[0]}" target="_blank" rel="noopener">${link[1]}</a>` : ''}${shots(dev)}`; };
    const pic = (n, cls, alt, sizes, extra = 'loading="lazy"') => `<img class="${cls}" src="${A}town/${n}${ED}-1100.webp" srcset="${A}town/${n}${ED}-1100.webp 1100w, ${A}town/${n}${ED}-2000.webp 2000w" sizes="${sizes}" width="${TW}" height="${TH}" alt="${alt}" decoding="async" ${extra}>`;
    const street = (n, sizes, alt = '', extra = 'loading="lazy" fetchpriority="low"') => `<img class="street" src="${A}town/street-${n}${ED}-720.webp" srcset="${A}town/street-${n}${ED}-720.webp 720w, ${A}town/street-${n}${ED}-1080.webp 1080w, ${A}town/street-${n}${ED}-1400.webp 1400w" sizes="${sizes}" width="1400" height="790" alt="${alt}" decoding="async" ${extra}>`;
    const c = { R, A, H, lot, shots, full, pic, street }, self = SITE + dir, langHref = l => (R + (l === 'uk' ? (en ? other : dir) : (en ? dir : other))) || './';
    const org = { '@context': 'https://schema.org', '@type': 'Organization', '@id': SITE + '#org', name: 'RWG Studio', url: SITE, logo: SITE + 'assets/icon-512.png', address: { '@type': 'PostalAddress', addressLocality: t('Рівне', 'Rivne'), addressCountry: 'UA' }, sameAs: [AGENCY, UPWORK] };
    return `<!doctype html>
<html lang="${t('uk', 'en')}"${GA ? ` data-ga="${GA}" data-privacy="${R}${PRIV[L]}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${en ? '' : `<script>if((${FOREIGN})()&&document.referrer.indexOf(location.origin+'/')!==0){var d=document.documentElement;d.style.visibility='hidden';setTimeout(function(){d.style.visibility=''},1500);location.replace('${langHref('en')}'+location.search+location.hash)}</script>
`}<title>${title} | RWG Studio</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${self}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="RWG Studio">
<meta property="og:locale" content="${t('uk_UA', 'en_US')}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${SITE}assets/${og}">
<meta property="og:image:alt" content="${t('Іграшкове 3D-містечко з проєктами RWG Studio', 'Toy 3D town with RWG Studio projects')}">
<meta property="og:url" content="${self}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#E4EBFB">
<link rel="alternate" hreflang="uk" href="${SITE}${en ? other : dir}">
<link rel="alternate" hreflang="en" href="${SITE}${en ? dir : other}">
<link rel="alternate" hreflang="x-default" href="${SITE}${en ? dir : other}">
<link rel="icon" href="${A}favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="${A}apple-touch-icon.png">
<script>(function(d){var s;try{s=localStorage.getItem('rwg-theme')}catch(e){}var n=s?s==='night':matchMedia('(prefers-color-scheme: dark)').matches;d.dataset.theme=n?'night':'day';d.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('anim')})(document.documentElement)</script>
${hero ? hero(c) + '\n' : ''}<link rel="preload" href="${A}font/geologica-${t('cyr', 'lat')}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}css/site.css?v=${V.css}">
<style>:root{--ar:${(TW / TH).toFixed(4)}}</style>
<script src="${R}js/site.js?v=${V.js}" defer></script>
${[org, ...ld].map(x => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join('\n')}
</head>
<body${isHome ? ` data-live="${R}js/live.js?v=${V.live}" data-assets="${A}town/live/" data-v="${V.live}"` : ''}>
<a class="skip" href="#main">${t('До змісту', 'Skip to content')}</a>
<header class="top">
  <a class="brand" href="${isHome ? '#top' : H}" aria-label="${t('RWG Studio, на головну', 'RWG Studio, home')}"><svg viewBox="-1 -1 193.6 193.6" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${logoPath}"/></svg></a>
  <nav id="menu" aria-label="${t('Розділи', 'Sections')}">
    <a href="${isHome ? '' : H}#services">${t('Послуги й ціни', 'Services and prices')}</a>
    <a href="${isHome ? '' : H}#work">${t('Проєкти', 'Projects')}</a>
    <a href="${isHome ? '' : H}#process">${t('Як працюємо', 'How we work')}</a>
    <a href="${isHome ? '' : H}#reviews">${t('Відгуки', 'Reviews')}</a>
    <a class="only-menu" href="#contact">${t('Написати нам', 'Write to us')}</a>
  </nav>
  <div class="lang"><a href="${langHref('uk')}" lang="uk"${en ? '' : ' aria-current="page"'}>UA</a><a href="${langHref('en')}" lang="en"${en ? ' aria-current="page"' : ''}>EN</a></div>
  <button class="sky" type="button" aria-label="${t('Увімкнути ніч або день', 'Switch between night and day')}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle class="sun" cx="12" cy="12" r="5"/><g class="rays"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></g><path class="moon" d="M20 14.2A8.3 8.3 0 1 1 9.8 4a6.6 6.6 0 0 0 10.2 10.2Z"/></svg></button>
  <a class="btn" href="#contact"><span class="long">${t('Обговорити проєкт', 'Discuss a project')}</span><span class="short">${t('Написати', 'Write us')}</span></a>
  <button class="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="${t('Меню', 'Menu')}"><i></i><i></i></button>
</header>
<main id="main">
${main(c)}
  <section class="wrap contact" id="contact">
    <div class="ask">
      <h2 tabindex="-1">${t('Розкажіть про ваш проєкт', 'Tell us about your project')}</h2>
      <p>${t('Пишіть нам на Upwork. Відповімо протягом доби й запропонуємо, з чого почати. Якщо знаєте бюджет або термін, напишіть одразу.', 'Write to us on Upwork. We reply within a day and suggest where to start. If you know your budget or deadline, mention it right away.')}</p>
      <div class="cta send"><a class="btn" href="${AGENCY}" target="_blank" rel="noopener">${t('Написати на Upwork', 'Message us on Upwork')}</a><a class="more" href="${UPWORK}" target="_blank" rel="noopener">${t('Профіль Ореста Бощенка', 'Orest Boshchenko’s profile')}</a></div>
      <p class="note">${t('Щоб написати, увійдіть у свій акаунт Upwork або створіть його.', 'To write to us, log in to your Upwork account or create one.')}</p>
    </div>
    ${lot('plot-' + t('uk', 'en'), '(max-width: 860px) 92vw, 46vw', t('Порожня ділянка з краном і щитом «Ваш проєкт»', 'An empty plot with a crane and a sign that says Your project'))}
  </section>
</main>

<footer class="wrap">
  <nav aria-label="${t('Послуги', 'Services')}">${PAGES.map(k => `<a href="${R}${SLUG[k][L]}">${SV[k][8]}</a>`).join('')}</nav>
  <div><a href="${AGENCY}" target="_blank" rel="noopener">${t('RWG Studio на Upwork', 'RWG Studio on Upwork')}</a><a href="${R}${PRIV[L]}">${t('Приватність', 'Privacy')}</a><span>© 2026 RWG Studio, ${t('Рівне, Україна', 'Rivne, Ukraine')}</span></div>
</footer>
${body}</body>
</html>
`;
  };

  // ---------- головна
  const spots = ['giant', 'doc', 'olivia', 'trish', 'mechat', 'yae', 'breath', 'thinky', 'bear', 'tatko', 'rug', 'plot'].map(k => { const [x, y, w, h] = town.boxes[k], nm = k === 'plot' ? t('Ваш проєкт', 'Your project') : P[k][1]; return `<a class="spot${k === 'plot' ? ' yours' : ''}" data-k="${k}" href="#${k === 'plot' ? 'contact' : 'p-' + k}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"><span>${nm}</span></a>`; }).join('\n          ');
  const li = a => a.map(([x, y]) => `<li><b>${x}</b><span>${y}</span></li>`).join('');
  const row = (n, d, e, href, where = 'Google Play') => `<li><b>${n}</b><span>${d}</span>${href ? `<a href="${href}" target="_blank" rel="noopener">${where}</a>` : `<i>${e}</i>`}</li>`;
  const reviews = `
  <section class="wrap" id="reviews">
    <div class="head"><h2>${t('Оцінка 5.0 на Upwork', 'Rated 5.0 on Upwork')}</h2><p>${t('Статус Top Rated, Job Success 100%, 18 завершених контрактів. Відгуки нижче скорочені й перекладені, оригінали є у', 'Top Rated, 100% Job Success Score, 18 completed contracts. The full reviews are on')} <a class="in" href="${UPWORK}" target="_blank" rel="noopener">${t('профілі на Upwork', 'our Upwork profile')}</a>.</p></div>
    <div class="quotes">
      <figure><blockquote>${t('«Підходить до роботи структуровано й вдумливо, пропонує чіткі рішення. Якість стабільно висока, дедлайни дотримано.»', '“He approaches work in a structured and thoughtful way, provides clear solutions, and communicates effectively. The quality of his work was consistently strong and deadlines were respected.”')}</blockquote><figcaption>${t('Anton K., Unity, VR/AR, жовтень 2025', 'Anton K., Unity, VR/AR, October 2025')}</figcaption></figure>
      <figure><blockquote>${t('«Професійний, компетентний, організований програміст. Взяв код із проблемами й виправив його.»', '“A professional, competent, organized programmer. He took some code that had issues and was able to update and correct it.”')}</blockquote><figcaption>${t('Освітній VR-застосунок', 'Educational VR app')}</figcaption></figure>
      <figure><blockquote>${t('«Добра робота й комунікація, завжди на зв’язку.»', '“Good work, good communication and interaction, and always available to talk or share updates.”')}</blockquote><figcaption>Unity VR, Hurricane VR</figcaption></figure>
    </div>
    <dl class="nums"><div><dt>50+</dt><dd>${t('проєктів за весь час', 'projects over the years')}</dd></div><div><dt>10M+</dt><dd>${t('завантажень у MeChat', 'downloads of MeChat')}</dd></div><div><dt>10K+</dt><dd>${t('завантажень в Olivia’s Mysteries', 'downloads of Olivia’s Mysteries')}</dd></div></dl>
    <p class="note">${t('Завантаження за даними Google Play, грудень 2026. Це ігри PlayMe Studio та 8K Games, над якими працював наш керівник.', 'Downloads from Google Play, December 2026. These are games by PlayMe Studio and 8K Games that our lead worked on.')}</p>
  </section>`;
  const heroSizes = '(max-width: 699px) 116vw, (max-width: 960px) 100vw, 76vw';
  const homeTitle = t('Розробка ігор, AR/VR, застосунків і сайтів', 'Unity Game, AR/VR, App and Website Development'), homeDesc = t('Unity-студія з Рівного. Розробка мобільних і VR-ігор, AR-рішень, застосунків для бізнесу та сайтів під ключ: від ідеї до релізу в App Store і Google Play.', 'Unity studio from Rivne, Ukraine. Mobile and VR games, AR, business apps and websites, from idea to release on the App Store and Google Play.');
  const index = page({
    dir: home, other: en ? '' : 'en/', isHome: true, title: homeTitle, desc: homeDesc,
    ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'RWG Studio', url: SITE, inLanguage: ['uk', 'en'] }],
    hero: ({ A }) => [['day', 'light'], ['night', 'dark']].map(([n, m]) => `<link rel="preload" as="image" fetchpriority="high" type="image/webp" imagesrcset="${A}town/${n}${ED}-1100.webp 1100w, ${A}town/${n}${ED}-2000.webp 2000w" imagesizes="${heroSizes}" media="(prefers-color-scheme: ${m})">`).join('\n'),
    main: ({ R, A, lot, shots, full, pic, street }) => `  <section class="hero" id="top">
    <div class="intro">
      <h1>${t('Робимо ігри, AR/VR, застосунки й сайти під&nbsp;ключ', 'Games, AR/VR, apps and websites, from idea to&nbsp;launch')}</h1>
      <p>${t('Unity-студія з Рівного. Ведемо проєкт від ідеї до релізу, а після запуску підтримуємо.', 'A Unity studio from Rivne, Ukraine. We take a project from idea to release and support it after launch.')}</p>
      <div class="cta"><a class="btn" href="#contact">${t('Обговорити проєкт', 'Discuss a project')}</a><a class="more" href="#services">${t('Послуги й ціни', 'Services and prices')}</a></div>
    </div>
    <div class="pick soon" role="group" aria-label="${t('Показати на мапі', 'Show on the map')}">${[['', t('Усі', 'All')], ...KINDS.map(k => [k, CAT[k]])].map(([k, n], i) => `<button type="button" data-c="${k}" aria-pressed="${!i}">${n}</button>`).join('')}</div>
    <div class="city" style="aspect-ratio:var(--ar)">
      ${pic('day', 'town t-day', t('Іграшкове 3D-містечко: кожен квартал показує одну з наших робіт', 'A toy 3D town where every block shows a piece of our work'), heroSizes, 'loading="lazy"')}
      ${pic('night', 'town t-night', t('Нічне 3D-містечко: кожен квартал показує одну з наших робіт', 'The toy 3D town at night: every block shows a piece of our work'), heroSizes)}
      <nav class="spots" aria-label="${t('Проєкти на мапі містечка', 'Projects on the town map')}">
          ${spots}
      </nav>
    </div>
    <div class="under">
      <p class="hint">${t('Кожен квартал тут наша робота. Натисніть, щоб зайти.', 'Every block here is our work. Tap one to visit it.')} <span class="soon">${t('Потягніть, щоб покрутити.', 'Drag to turn the town.')}</span></p>
      <button class="play soon" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg><span><b>${t('Політ містечком', 'Fly through the town')}</b><small>${t('Мінігра на хвилину', 'A one-minute mini-game')}</small></span></button>
      <button class="still soon" type="button" data-on="${t('Зупинити рух', 'Pause motion')}" data-off="${t('Увімкнути рух', 'Resume motion')}">${t('Зупинити рух', 'Pause motion')}</button>
    </div>
  </section>

  <section class="wrap" id="services">
    <div class="head"><h2>${t('Що потрібно вам?', 'What do you need?')}</h2><p>${t('Чотири напрями, одна команда. В усіх однакова увага до того, як усе виглядає, рухається й працює.', 'Four kinds of work, one team. All of them get the same care for how things look, move and work.')}</p></div>
    <div class="svc">${KINDS.map(k => { const s = SV[k]; return `
      <article>
        ${street(k, '(max-width: 760px) 92vw, 46vw')}
        <h3><a href="${R}${SLUG[k][L]}">${s[0]}</a></h3>
        <p class="kind">${s[1]}</p>
        ${price(s)}
        <ul>${s[4].slice(0, 4).map(x => `<li>${x[0]}</li>`).join('')}</ul>
        <p class="eg"><span>${t('Приклади:', 'Examples:')}</span> ${s[5].map(x => `<a href="#p-${x}">${P[x][1]}</a>`).join(' ')}</p>
        <div class="cta"><a class="btn line" href="#contact">${t('Обговорити', 'Discuss')}</a><a class="more" href="${R}${SLUG[k][L]}">${t('Докладніше', 'More')}</a></div>
      </article>`; }).join('')}
    </div>
  </section>

  <section class="wrap" id="work">
    <div class="head"><h2>${t('Наші роботи', 'Our work')}</h2><p>${t('Проєкти студії та ігри, які керівник RWG робив у PlayMe Studio і 8K Games. Натисніть на роботу, щоб роздивитись її.', 'Studio projects and games that our lead worked on at PlayMe Studio and 8K Games. Tap one to take a closer look.')}</p></div>
    <div class="cards">${ORDER.map(k => `
      <article class="card" id="p-${k}" data-k="${k}" data-c="${P[k][2]}">
        ${lot(k, '(max-width: 620px) 45vw, (max-width: 1100px) 30vw, 17vw')}
        <h3><a href="#p-${k}" data-open="${k}">${P[k][0]}</a></h3>
        <p class="kind">${P[k][3]}</p>
        <div class="full">${full(k)}</div>
      </article>`).join('')}
      <a class="card yours" href="#contact">${lot('plot-' + t('uk', 'en'), '(max-width: 620px) 45vw, (max-width: 1100px) 30vw, 17vw')}<h3>${t('Ваш проєкт', 'Your project')}</h3><p class="kind">${t('Ця ділянка вільна', 'This plot is free')}</p></a>
    </div>
    <details class="fold"><summary>${t('Ще чотири проєкти та інструмент для Unity', 'Four more projects and a tool for Unity')}</summary>
      <div class="lists">
        <ul>${row('VR Gallery', t('Віртуальна галерея з реальними картинами, моделі в Blender', 'A virtual gallery with real paintings, models built in Blender'), '', UPWORK, 'Upwork')}${row(t('Оповідання Бабеля про Одесу', 'Babel’s Odessa Stories'), t('VR-адаптація одеських оповідань Ісаака Бабеля', 'A VR adaptation of Isaac Babel’s Odessa stories'), '', UPWORK, 'Upwork')}${row(t('ChatGPT 3D-аватар', 'ChatGPT 3D avatar'), t('Аватар, що розмовляє голосом: розпізнавання мови, озвучення і ChatGPT', 'An avatar that talks back: speech recognition, TTS and ChatGPT'), '', UPWORK, 'Upwork')}</ul>
        <ul>${row('Freaky Dude', t('Гумористична пазл-пригода для iOS та Android', 'A humorous puzzle adventure for iOS and Android'), '', UPWORK, 'Upwork')}${row('Point and Tell', t('Наш безкоштовний інструмент для Unity: зупиняєте гру, клацаєте на об’єкт і пишете AI-агенту, що виправити', 'Our free open source tool for Unity: freeze the game, click an object and tell your AI agent what to fix'), '', 'https://github.com/ORIK222/unity-point-and-tell', 'GitHub')}</ul>
      </div>
    </details>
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
          ${steps.map(([a, b], i) => `<li><button type="button" data-i="${i}" aria-pressed="${i === 3}"><b><i>${i + 1}</i>${a}</b><span><span>${b}</span></span></button></li>`).join('\n          ')}
      </ol>
    </div>
  </section>

  <section class="wrap lead-man" id="lead">
    <img src="${A}work/orest-2.webp" width="556" height="556" alt="${t('Орест Бощенко, керівник RWG Studio', 'Orest Boshchenko, lead of RWG Studio')}" loading="lazy" decoding="async">
    <div><h2>${t('Студію веде Орест Бощенко', 'Led by Orest Boshchenko')}</h2>
      <p>${t('Senior Unity-розробник, понад шість років у мобільних іграх. Керував розробниками у 8K Games, Stepico та AEstAR, а в PlayMe Studio працював над MeChat.', 'Senior Unity developer with more than six years in mobile games. He led developers at 8K Games, Stepico and AEstAR, and worked on MeChat at PlayMe Studio.')}</p>
      <ul class="facts">${li([[t('Студія', 'Studio'), t('RWG працює в Рівному з 2019 року', 'RWG has been working in Rivne, Ukraine since 2019')], [t('Договір', 'Contract'), t('Складаємо договір, оплата на рахунок ФОП', 'We sign a contract, and you pay to our registered business account in Ukraine')], [t('Мови', 'Languages'), t('Українська та англійська', 'English and Ukrainian')]])}</ul>
      <p class="links"><a class="more" href="${UPWORK}" target="_blank" rel="noopener">Upwork</a><a class="more" href="https://github.com/ORIK222" target="_blank" rel="noopener">GitHub</a></p></div>
  </section>
${reviews}

  <section class="wrap" id="stack">
    <details class="fold"><summary>${t('На чому працюємо: технології та AI', 'What we work with: technologies and AI')}</summary>
      <p class="lead">${t('AI вбудований у кожен етап. Ітерації швидші, помилок менше, а терміни передбачувані, навіть для невеликої команди.', 'AI is built into every stage. Iterations are faster, bugs are fewer and timelines stay predictable, even with a small team.')}</p>
      <div class="tech">
        <ul class="ai">${li([['Claude Code', t('Генерація коду, рефакторинг і перевірка за нашими власними правилами', 'Code generation, refactoring and review by our own rules')], ['OpenSpec', t('Кожна зміна починається з чіткого опису', 'Every change starts with a clear spec')], ['Stacked diffs', t('Невеликі зрозумілі зміни замість великих злиттів', 'Small, readable changes instead of big merges')], ['MCP', t('AI підключений до Jira, Slack та аналітики', 'AI connected to Jira, Slack and analytics')]])}</ul>
        <dl class="stack">${[[t('Рушій', 'Engine'), 'Unity, C#, ECS/DOTS, Zenject, UniTask'], ['XR', 'OpenXR, XR Interaction Toolkit, ARKit, ARCore, Vuforia'], [t('VR-шоломи', 'Headsets'), 'Apple Vision Pro, Meta Quest, HTC Vive, Kinect'], [t('AI і зір', 'AI and vision'), 'OpenCV, MediaPipe, ChatGPT API, TTS'], [t('Мультиплеєр', 'Multiplayer'), t('Photon, PUN, Mirror, власний мережевий код', 'Photon, PUN, Mirror, custom netcode')], [t('Сервер', 'Backend'), 'Firebase, PlayFab, REST API, Crashlytics'], [t('Аналітика', 'Analytics'), 'Unity Analytics, AppsFlyer, Appodeal'], [t('3D і Web3', '3D and Web3'), t('Blender, шейдери, LOD, TON, NFT', 'Blender, shaders, LOD, TON, NFT')]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      </div>
    </details>
  </section>
`,
    body: `<div class="viewer" hidden>
  <div class="panel" role="dialog" aria-modal="true" aria-labelledby="v-name" tabindex="-1">
    <div class="bar"><button class="back" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5l-7 7 7 7M4 12h16"/></svg>${t('До містечка', 'Back to town')}</button><span class="count"></span></div>
    <div class="scroll"><h2 id="v-name"></h2><p class="kind"></p><div class="body"></div></div>
    <div class="feet"><button class="prev" type="button" aria-label="${t('Попередній проєкт', 'Previous project')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5l-7 7 7 7"/></svg></button><a class="btn want" href="#contact">${t('Хочу схоже', 'I want one like this')}</a><button class="next" type="button" aria-label="${t('Наступний проєкт', 'Next project')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5l7 7-7 7"/></svg></button></div>
  </div>
</div>
`
  });

  // ---------- сторінка послуги
  const services = Object.fromEntries(PAGES.map(k => {
    const s = SV[k], dir = SLUG[k][L], url = SITE + dir;
    const offer = s[2] ? { hasOfferCatalog: { '@type': 'OfferCatalog', name: s[8], itemListElement: s[2].map(x => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: x[0] }, priceSpecification: { '@type': 'PriceSpecification', priceCurrency: 'USD', minPrice: x[2] } })) } } : {};
    return [dir, page({
      dir, other: SLUG[k][1 - L], title: s[6], desc: s[7],
      ld: [{ '@context': 'https://schema.org', '@type': 'Service', name: s[8], description: s[7], url, provider: { '@id': SITE + '#org' }, ...offer }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'RWG Studio', item: SITE + home }, { '@type': 'ListItem', position: 2, name: s[8], item: url }] }],
      main: ({ R, A, H, lot, full, street }) => `  <section class="wrap lead-page">
    <div class="intro"><p class="crumb"><a href="${H}">RWG Studio</a></p><h1>${s[8]}</h1><p>${s[9]}</p>
      ${price(s)}
      <div class="cta"><a class="btn" href="#contact">${t('Обговорити проєкт', 'Discuss a project')}</a><a class="more" href="#examples">${t('Приклади робіт', 'Our work')}</a></div></div>
    ${street(k, '(max-width: 860px) 92vw, 50vw', '', 'fetchpriority="high"')}
  </section>
  <section class="wrap"><div class="head"><h2>${t('Що робимо', 'What we do')}</h2></div><ul class="does">${li(s[4])}</ul></section>
  <section class="wrap" id="examples"><div class="head"><h2>${t('Приклади', 'Examples')}</h2><p>${t('Кожна з цих робіт стоїть окремим кварталом у нашому', 'Each of these is a block in our')} <a class="in" href="${H}">${t('3D-містечку', '3D town')}</a>.</p></div>
    <div class="egs">${s[5].map(x => `
      <article>${lot(x, '(max-width: 760px) 92vw, 40vw')}<div class="txt"><h3>${P[x][0]}</h3><p class="kind">${P[x][3]}</p>${full(x)}</div></article>`).join('')}
    </div>
  </section>
${k === 'vr' ? `  <section class="wrap"><div class="head"><h2>${t('Клієнти про наш VR', 'Clients on our VR work')}</h2><p>${t('Відгуки з', 'Reviews from')} <a class="in" href="${UPWORK}" target="_blank" rel="noopener">Upwork</a>${t(', переклад з англійської.', '.')}</p></div>
    <div class="quotes"><figure><blockquote>${t('«Чудовий VR-розробник! Зробив усе в рекордний час, якісно, і завжди був на зв’язку.»', '“What a great VR developer! Did everything in record time, with a high quality, and very communicative.”')}</blockquote><figcaption>${t('3D-сцена у VR, січень 2023', 'Transform 3D into VR code, January 2023')}</figcaption></figure>
    <figure><blockquote>${t('«Ми працювали з Орестом понад місяць, і результат чудовий! Він і його колега працювали професійно, швидко й завжди здавали вчасно.»', '“We worked over a month with Orest, and the end result was great! He and his colleague worked professionally, quickly, and always delivered on time.”')}</blockquote><figcaption>${t('3D-моделі та VR, березень 2023', '3D Modelling + VR programming, March 2023')}</figcaption></figure></div></section>
  <section class="wrap"><div class="head"><h2>${t('Ще VR-роботи', 'More VR work')}</h2></div><div class="pair">${[['gallery', 'VR Gallery', t('Галерея з реальними картинами: експонати можна взяти в руки', 'A gallery with real paintings and exhibits you can pick up')], ['babel', t('Оповідання Бабеля про Одесу', 'Babel’s Odessa Stories'), t('VR-подорож сторінками одеських оповідань', 'A VR journey through the Odessa stories')]].map(([n, h, d]) => `<figure><img src="${A}work/${n}-shot.webp" width="635" height="480" alt="${h}: ${t('знімок із VR', 'a VR screenshot')}" loading="lazy" decoding="async"><figcaption><b>${h}</b>${d}</figcaption></figure>`).join('')}</div></section>
` : ''}  <section class="wrap two"><div><h2>${t('Від чого залежить ціна', 'What the price depends on')}</h2><ul class="facts">${li(PG[k][0])}</ul></div><div><h2>${t('Що підготувати до розмови', 'What to prepare')}</h2><ul class="ticks">${PG[k][1].map(x => `<li>${x}</li>`).join('')}</ul><p class="note">${t('Нічого з цього немає? Напишіть одне речення, решту з’ясуємо разом.', 'Have none of this? Write one sentence and we will figure out the rest together.')}</p></div></section>
  <section class="wrap"><div class="head"><h2>${t('Як проходить робота', 'How we work')}</h2></div><ol class="does num">${li(k === 'site' || k === 'roblox' ? steps.map((x, i) => i === 3 ? [x[0], k === 'site' ? t('Сайт на вашому домені', 'The site on your own domain') : t('Гра у вашій групі Roblox: сторінка, іконка, обкладинки', 'The game in your Roblox group: page, icon, covers')] : x) : steps)}</ol></section>
  <section class="wrap"><div class="head"><h2>${t('Часті питання', 'Questions people ask')}</h2></div><dl class="faq">${[...PG[k][2], pay].map(([q, a]) => `<div><dt>${q}</dt><dd>${a}</dd></div>`).join('')}</dl></section>
  <section class="wrap also-do"><h2>${t('Також робимо', 'We also do')}</h2><p>${PAGES.filter(x => x !== k).map(x => `<a class="more" href="${R}${SLUG[x][L]}">${SV[x][8]}</a>`).join('')}</p></section>
` })];
  }));
  const priv = page({
    dir: PRIV[L], other: PRIV[1 - L], title: t('Приватність і cookie', 'Privacy and cookies'), desc: t('Які дані бачить сайт RWG Studio, що робить Google Analytics і як змінити свій вибір щодо cookie.', 'What data the RWG Studio website sees, what Google Analytics does and how to change your cookie choice.'),
    main: () => `  <section class="wrap legal">
    <div><h1>${t('Приватність', 'Privacy')}</h1><p>${t('Сайтом керує RWG Studio, Рівне, Україна. Питання про ваші дані ставте нам на', 'This website is run by RWG Studio, Rivne, Ukraine. Send any questions about your data to us on')} <a class="in" href="${AGENCY}" target="_blank" rel="noopener">Upwork</a>.</p></div>
    <div><h2>${t('Статистика відвідувань', 'Visitor statistics')}</h2><p>${t('Якщо ви дозволили, Google Analytics рахує, які сторінки й проєкти відкривають, з якого пристрою, країни чи міста та звідки прийшли, а також переходи на Upwork. Імені, пошти й тексту вашого повідомлення туди не передаємо. Рекламні функції вимкнено.', 'If you allow it, Google Analytics counts which pages and projects are opened, the type of device, the country or city, where visitors came from, and clicks on links to Upwork. We do not pass your name, email or the text of your message to it. Advertising features are off.')}</p><p>${t('Для цього в браузері зберігаються cookie _ga та _ga_…, вони діють до 13 місяців. Без дозволу Google Analytics не завантажується взагалі.', 'For this, the cookies _ga and _ga_… are stored in your browser for up to 13 months. Without your permission, Google Analytics does not load at all.')}</p></div>
    <div class="choice" hidden><h2>${t('Ваш вибір', 'Your choice')}</h2><p class="state" role="status" data-yes="${t('Статистику дозволено.', 'Statistics are allowed.')}" data-no="${t('Статистику відхилено.', 'Statistics are declined.')}" data-none="${t('Ви ще не обрали.', 'You have not chosen yet.')}"></p><p class="cta"><button class="btn line" type="button" data-c="yes">${t('Дозволити', 'Allow')}</button><button class="btn line" type="button" data-c="no">${t('Відхилити', 'Decline')}</button></p></div>
    <div><h2>${t('Що зберігає ваш браузер', 'What your browser stores')}</h2><p>${t('День чи ніч, мову, рекорд і звук у мінігрі та ваш вибір щодо статистики. Щоб одразу показати українську або англійську версію, сайт дивиться на мову браузера й часовий пояс. Усе це лишається на вашому пристрої.', 'Day or night mode, language, your mini-game record and sound setting, and your choice about statistics. To open the right language straight away, the site looks at your browser language and time zone. All of this stays on your device.')}</p></div>
    <div><h2>${t('Коли ви нам пишете', 'When you write to us')}</h2><p>${t('Кнопка лише відкриває Upwork. На самому сайті форми немає, тож він не отримує і не зберігає ваших повідомлень. Переписка йде на Upwork за його правилами. Те, що ви напишете, ми використовуємо, щоб відповісти й домовитися про роботу.', 'The button only opens Upwork. There is no form on this website, so it does not receive or store your messages. The conversation takes place on Upwork under its rules. We use what you write to reply and agree on the work.')}</p></div>
    <div><h2>${t('Хостинг', 'Hosting')}</h2><p>${t('Сайт розміщено на GitHub Pages. GitHub може записувати IP-адреси відвідувачів для безпеки сервісу.', 'The website is hosted on GitHub Pages. GitHub may log visitors’ IP addresses to keep the service secure.')}</p><p>${t('Оновлено 27 грудня 2026 року.', 'Updated December 27, 2026.')}</p></div>
  </section>
` });
  return { [home]: index, ...services, [PRIV[L]]: priv };
};

const all = { ...site(false), ...site(true) }, day = new Date().toISOString().slice(0, 10);
for (const [dir, html] of Object.entries(all)) { fs.mkdirSync(path.join(root, dir), { recursive: true }); fs.writeFileSync(path.join(root, dir, 'index.html'), html); }
const pairs = [['', 'en/'], ...Object.values(SLUG), PRIV];
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pairs.flatMap(p => p.map(d => `<url><loc>${SITE}${d}</loc><lastmod>${day}</lastmod><xhtml:link rel="alternate" hreflang="uk" href="${SITE}${p[0]}"/><xhtml:link rel="alternate" hreflang="en" href="${SITE}${p[1]}"/><xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${p[1]}"/></url>`)).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
fs.writeFileSync(path.join(root, '404.html'), `<!doctype html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Такої сторінки немає | RWG Studio</title><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/css/site.css?v=${V.css}"></head><body><main class="wrap lost"><img src="/assets/town/lot-doc-c-440.webp" width="440" height="470" alt=""><div class="uk"><h1>Такої вулиці в містечку немає</h1><p>Можливо, адреса змінилась.</p><p class="cta"><a class="btn" href="/">На головну</a><a class="more" href="/en/" lang="en">English version</a></p></div><div class="en" lang="en" hidden><h1>There is no such street in our town</h1><p>The address may have changed.</p><p class="cta"><a class="btn" href="/en/">Go to the home page</a><a class="more" href="/" lang="uk">Українська версія</a></p></div><script>if(/^\\/en\\//.test(location.pathname)||(${FOREIGN})()){document.querySelector('.uk').hidden=true;document.querySelector('.en').hidden=false;document.documentElement.lang='en';document.title='Page not found | RWG Studio'}</script></main></body></html>\n`);
console.log('готово:', Object.keys(all).map(d => '/' + d).join(' '));
