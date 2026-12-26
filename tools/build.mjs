// node tools/build.mjs: збирає всі сторінки обох мов з одного шаблону.
// Тексти правте тут: t('українською', 'англійською'). Самі сторінки руками не чіпайте, їх перезапише.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const root = path.resolve(import.meta.dirname, '..'), rd = f => fs.readFileSync(path.join(root, f)), ver = (...f) => crypto.createHash('md5').update(Buffer.concat(f.map(rd))).digest('hex').slice(0, 8);
const town = JSON.parse(rd('tools/town.json')), S = JSON.parse(rd('tools/shots.json')), logoPath = String(rd('assets/rwg-logo.svg')).match(/<path[^>]*\sd=['"]([^'"]+)['"]/)[1], SITE = 'https://rwgstudio.com.ua/';
const V = { css: ver('css/site.css'), js: ver('js/site.js'), live: ver('js/live.js', 'js/town.js', 'js/game.js', 'assets/town/live/town.bin', 'assets/town/live/light-day-2048.webp', 'assets/town/live/light-night-2048.webp') };
const SLUG = { game: ['rozrobka-ihor/', 'en/game-development/'], vr: ['rozrobka-ar-vr/', 'en/ar-vr-development/'], app: ['rozrobka-zastosunkiv/', 'en/app-development/'], site: ['rozrobka-saitiv/', 'en/website-development/'] };
const UPWORK = 'https://www.upwork.com/freelancers/~01f68cb6720bb9057c', MAIL = 'rwgstudiogames@gmail.com', TG = 'https://t.me/ORIK0';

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
    surgery: [t('Симулятор хірургії', 'Surgery simulator'), t('Хірургія', 'Surgery'), 'vr', 'Meta Quest, HTC Vive, Vision Pro', [t('Операційна у VR: 3D-анатомія, інструменти з фізикою, керування руками без контролерів і аналіз дій за допомогою AI. Стабільні 90+ кадрів на секунду.', 'A VR operating room: 3D anatomy, physics-based instruments, hand tracking and AI analysis of every action. Steady 90+ FPS.')]],
    furniture: ['AR Furniture Studio', t('AR-меблі', 'AR Furniture'), 'vr app', 'iOS, Android', [t('Телефон сканує кімнату через LiDAR і ставить у неї меблі в реальному розмірі. Світло підлаштовується під кімнату, кольори змінюються на місці.', 'The phone scans the room with LiDAR and places furniture at real scale. Lighting adapts to the room and colors change on the spot.')]],
    travel: ['AR Travel Guide', t('AR-гід', 'AR Guide'), 'vr app', 'iOS, Android', [t('Наводите камеру на пам’ятку, і застосунок упізнає її, показує 3D-модель, вмикає аудіогід і веде маршрутом. Розпізнавання на OpenCV.', 'Point the camera at a landmark and the app recognizes it, shows a 3D model, plays an audio guide and leads you along a route. Recognition runs on OpenCV.')]],
    doc: ['Talk to Doc', 'Talk to Doc', 'vr', 'Meta Quest, HTC Vive', [t('Віртуальний пес на базі ChatGPT, який слухає підлітків і підтримує їх у реальному часі.', 'A ChatGPT-powered virtual dog that listens to teenagers and supports them in real time.')]],
    battle: ['Battle Clash Arena', 'Battle Clash', 'game', t('Гра для iOS та Android', 'Game for iOS and Android'), [t('PvP-арена, де гравці б’ються один з одним онлайн. Зроблена на Photon і Firebase, з покупками в грі, 60 кадрів на секунду. Опублікована в сторах.', 'A PvP arena where players fight each other online. Built on Photon and Firebase, with in-app purchases, at 60 FPS. Live in the stores.')]],
    bear: ['Wheel Bear Done', 'Wheel Bear', 'game', t('Гра для iOS та Android', 'Game for iOS and Android'), [t('Аркада про ведмедя на моноколесі з розвитком навичок і кастомізацією.', 'An arcade game about a bear on a unicycle, with skill progression and customization.')]],
    rug: ['+1 Scrub a Rug!', 'Scrub a Rug', 'game', t('Наша гра в Roblox', 'Our game on Roblox'), [t('Чистиш брудні килими, і з них вистрибують тварини: 96 видів у 12 світах. Вони живуть у твоєму загоні й заробляють щосекунди.', 'Clean dirty rugs and animals jump out of them: 96 kinds in 12 worlds. They live in your pen and earn cash every second.')], ['https://www.roblox.com/games/92355176800911', t('Грати в Roblox', 'Play on Roblox')]],
    giant: ['+1 Throw A Rock Into A Giant!', t('Велетень', 'Giant'), 'game', t('Наша гра в Roblox', 'Our game on Roblox'), [t('Качаєш силу, кидаєш камінь велетню в пащу й дивишся, як глибоко він проб’ється. 11 велетнів в 11 світах і 64 улюбленці.', 'Train your strength, throw a rock into a giant’s mouth and see how deep it goes. 11 giants in 11 worlds and 64 pets.')], ['https://www.roblox.com/games/117929592764885', t('Грати в Roblox', 'Play on Roblox')]]
  }, ORDER = ['tatko', 'trish', 'yae', 'surgery', 'battle', 'rug', 'giant', 'furniture', 'travel', 'doc', 'bear'];
  const CAT = { game: t('Ігри', 'Games'), vr: t('AR і VR', 'AR and VR'), app: t('Застосунки', 'Apps'), site: t('Сайти', 'Websites') };

  // ---------- послуги: [назва, коротко, ціна, пояснення до ціни, що робимо, приклади, title, description, h1, вступ]
  const talk = t('Ціну назвемо після короткої розмови', 'We quote the price after a short chat');
  const SV = {
    game: [t('Гра', 'A game'), t('Мобільна або в браузері', 'Mobile or in the browser'), [t('Unity-гра', 'Unity game'), t('від $5&nbsp;000', 'from $5,000'), 5000], t('Для телефонів і браузера, від 14 днів', 'For phones and the browser, from 14 days'),
      [[t('Гра під ключ', 'Turnkey game'), t('Від прототипу механіки до сторінки в App Store і Google Play', 'From a prototype of the mechanic to a page on the App Store and Google Play')], [t('Мультиплеєр', 'Multiplayer'), t('Гра онлайн на Photon і Mirror', 'Online play on Photon and Mirror')], [t('Різні жанри', 'Different genres'), t('Гіперказуальні, мідкорні, мердж, головоломки', 'Hypercasual, midcore, merge, puzzle')], [t('Життя після запуску', 'Life after launch'), t('Збереження в хмарі, A/B-тести, аналітика, події та оновлення', 'Cloud saves, A/B tests, analytics, events and updates')], [t('Оптимізація', 'Optimization'), t('Графіка, пам’ять, кадри на секунду: до +40% продуктивності', 'Graphics, memory, frame rate: up to +40% performance')]],
      ['battle', 'bear', 'rug', 'giant'], t('Розробка ігор на Unity під ключ', 'Unity Game Development Studio'), t('Розробка мобільних ігор на Unity від $5 000 і від 14 днів: прототип, розробка, мультиплеєр, публікація в App Store і Google Play. Студія з Рівного.', 'Unity mobile game development from $5,000 and from 14 days: prototype, development, multiplayer, release on the App Store and Google Play. Ukrainian studio.'), t('Розробка ігор під ключ', 'Game development, from idea to launch'), t('Робимо гіперказуальні та мідкорні ігри, мердж, головоломки й онлайн-арени на Unity. Ведемо гру від ідеї до сторінки в App Store і Google Play, а ще маємо дві власні гри в Roblox, у які можна зіграти просто зараз.', 'We make hypercasual and midcore games, merge, puzzles and online arenas in Unity. We take a game from idea to its page on the App Store and Google Play, and we have two Roblox games of our own that you can play right now.')],
    vr: ['AR / VR', t('Тренажери, навчання, AR-вітрини', 'Training, education, AR for retail'), '', talk,
      [[t('Тренажери та навчання', 'Training simulators'), t('Застосунки для Vision Pro, Meta Quest і HTC Vive', 'Apps for Vision Pro, Meta Quest and HTC Vive')], [t('Освіта й терапія', 'Education and therapy'), t('Освітні й терапевтичні VR-застосунки', 'Educational and therapy VR apps')], [t('AR для товарів', 'AR for products'), t('Меблі в кімнаті через LiDAR, примірка, зміна кольорів і матеріалів', 'Furniture in your room with LiDAR, try-on, colors and materials')], [t('Комп’ютерний зір', 'Computer vision'), t('Розпізнавання жестів, облич і предметів', 'Gesture, face and object recognition')], [t('Спільні VR-простори', 'Shared VR spaces'), t('Віртуальні світи, де люди зустрічаються онлайн', 'Virtual worlds where people meet online')]],
      ['surgery', 'furniture', 'travel', 'doc'], t('Розробка AR і VR застосунків', 'AR and VR App Development'), t('Розробка AR/VR: тренажери й навчання для Meta Quest, Vision Pro та HTC Vive, AR-меблі через LiDAR, розпізнавання предметів. Приклади робіт RWG Studio.', 'AR/VR development: training simulators for Meta Quest, Vision Pro and HTC Vive, AR furniture with LiDAR, object recognition. See RWG Studio’s work.'), t('Розробка AR і VR', 'AR and VR development'), t('Робимо застосунки для VR-шоломів і доповнену реальність для телефонів: симулятор хірургії, віртуального пса, який слухає підлітків, путівник пам’ятками, меблі у вашій кімнаті. Працюємо на Unity з OpenXR, ARKit і ARCore.', 'We build apps for VR headsets and augmented reality for phones: a surgery simulator, a virtual dog that listens to teenagers, a landmark guide, furniture in your own room. We work in Unity with OpenXR, ARKit and ARCore.')],
    app: [t('Застосунок', 'An app'), t('Запис клієнтів, каталог, AI-помічник', 'Booking, catalog, AI assistant'), [t('3D-аватар з голосовим AI', '3D avatar with voice AI'), t('від $3&nbsp;000', 'from $3,000'), 3000], t('Ціну інших застосунків назвемо після короткої розмови', 'We quote the price of other apps after a short chat'),
      [[t('Запис клієнтів', 'Client booking'), t('Вільний час, послуги з цінами, нагадування, історія візитів', 'Free slots, services with prices, reminders, visit history')], [t('AI-аватар', 'AI avatar'), t('3D-персонаж, який слухає клієнта й відповідає голосом', 'A 3D character that listens to the client and answers by voice')], [t('AR у застосунку', 'AR in the app'), t('Товар у кімнаті клієнта, розпізнавання місць і предметів', 'Your product in the client’s room, recognition of places and objects')], [t('Перша версія для перевірки ідеї', 'First version to test an idea'), t('MVP і прототипи для стартапів та компаній', 'MVPs and prototypes for startups and companies')], [t('Публікація', 'Release'), t('App Store і Google Play разом з проходженням перевірки', 'App Store and Google Play, review included')]],
      ['tatko', 'furniture', 'travel'], t('Розробка мобільних застосунків для бізнесу', 'Mobile App Development for Business'), t('Розробка мобільних застосунків для бізнесу: онлайн-запис клієнтів, каталог послуг, нагадування, AI-аватар, AR. Публікація в App Store і Google Play.', 'Mobile apps for business: online booking, service catalog, reminders, AI avatar, AR. We handle the App Store and Google Play release.'), t('Розробка застосунків для бізнесу', 'App development for business'), t('Робимо застосунки, якими клієнт користується сам: записується до майстра, обирає товар, отримує нагадування. Ви отримуєте застосунок, опублікований у сторах.', 'We build apps your clients can use on their own: book a specialist, choose a product, get a reminder. You get an app that is live in the stores.')],
    site: [t('Сайт', 'A website'), t('Магазин, запис онлайн, 3D-вітрина', 'Store, online booking, 3D showroom'), '', talk,
      [[t('Інтернет-магазин', 'Online store'), t('Товари, ціни й замовлення пов’язані з KeyCRM', 'Products, prices and orders connected to KeyCRM')], [t('Сайт із записом', 'Website with booking'), t('Послуги й ціни, команда, сертифікати, анонімні форми', 'Services and prices, team, gift cards, anonymous forms')], [t('3D на сайті', '3D on the site'), t('Кімнати, у які можна зайти, і товар у вибраному кольорі', 'Rooms you can walk into and products in the color you pick')], [t('Нагадування клієнтам', 'Client reminders'), t('У Telegram і Viber', 'Via Telegram and Viber')]],
      ['trish', 'yae'], t('Розробка сайтів та інтернет-магазинів із 3D', 'Website and 3D Online Store Development'), t('Розробка сайтів та інтернет-магазинів: 3D-вітрина, онлайн-запис, зв’язок із KeyCRM, нагадування в Telegram і Viber. Приклади: Trish Wood, студія «Яє».', 'Websites and online stores with a 3D showroom, online booking, KeyCRM integration and Telegram or Viber reminders. Examples: Trish Wood, Yae studio.'), t('Розробка сайтів та інтернет-магазинів', 'Website and online store development'), t('Робимо сайти, які хочеться роздивлятися: з 3D-кімнатами, вибором кольору й записом онлайн. І водночас зручні для власника: у Trish Wood товари, ціни та замовлення пов’язані з KeyCRM.', 'We make websites people want to explore, with 3D rooms, color pickers and online booking. They are convenient for the owner too: at Trish Wood, products, prices and orders are connected to KeyCRM.')]
  }, KINDS = ['game', 'vr', 'app', 'site'];
  // що ще є на сторінці послуги: [від чого залежить ціна, що підготувати, питання й відповіді]
  const support = [t('Що буде після запуску?', 'What happens after launch?'), t('Можемо підтримувати проєкт далі: аналітика, оновлення й нові можливості.', 'We can keep supporting the project: analytics, updates and new features.')];
  const PG = {
    game: [[[t('Механіка', 'Mechanics'), t('Одна проста дія коштує менше, ніж кілька режимів із прокачуванням', 'One simple action costs less than several modes with progression')], [t('Гра онлайн', 'Online play'), t('Мультиплеєр додає мережеву частину й довшу перевірку', 'Multiplayer adds a network part and longer testing')], [t('Вигляд', 'Look'), t('2D чи 3D, скільки персонажів, рівнів та анімацій', '2D or 3D, how many characters, levels and animations')], [t('Платформи', 'Platforms'), t('Тільки телефони чи ще й браузер', 'Phones only or the browser too')]],
      [t('Кілька ігор, на які має бути схожа ваша', 'A few games you want yours to resemble'), t('Для кого гра і де вона має вийти', 'Who the game is for and where it should be released'), t('Бажаний термін і бюджет, хоча б приблизно', 'Your deadline and budget, at least roughly')],
      [[t('Скільки часу займає розробка гри?', 'How long does it take to make a game?'), t('Unity-гра для телефонів або браузера триває від 14 днів. Термін назвемо, коли домовимось про механіку й кількість рівнів.', 'A Unity game for phones or the browser takes from 14 days. We estimate the timeline once we agree on the mechanics and the number of levels.')], [t('Чи можна побачити гру до релізу?', 'Can I see the game before release?'), t('Так. Працюємо короткими етапами, тож ви отримуєте збірки, які можна запустити самому, ще під час розробки.', 'Yes. We work in short stages, so you get builds you can run yourself while development is still going.')], [t('Хто публікує гру в сторах?', 'Who publishes the game?'), t('Ми. Публікація в App Store і Google Play разом із перевіркою входить у роботу під ключ.', 'We do. Release on the App Store and Google Play, review included, is included when we build the whole project.')], support]],
    vr: [[[t('Пристрій', 'Device'), t('AR на телефоні, один VR-шолом чи кілька різних', 'AR on a phone, one VR headset or several different ones')], [t('3D-моделі', '3D models'), t('Готові чи створені з нуля, і наскільки детальні', 'Ready-made or built from scratch, and how detailed')], [t('Взаємодія', 'Interaction'), t('Роздивитися, взяти в руки чи виконати процедуру з перевіркою дій', 'Look around, pick things up or perform a procedure with every action checked')], [t('Кілька людей одразу', 'Several people at once'), t('Спільний простір потребує мережевої частини', 'A shared space needs a network part')]],
      [t('Які шоломи або телефони ви вже маєте', 'Which headsets or phones you already have'), t('Чого має навчити або що має показати застосунок', 'What the app should teach or show'), t('Моделі, креслення чи фото, якщо вони є', 'Models, drawings or photos, if you have them')],
      [[t('На яких пристроях це працює?', 'Which devices do you support?'), t('Vision Pro, Meta Quest і HTC Vive. AR працює на телефонах з iOS та Android.', 'Vision Pro, Meta Quest and HTC Vive. AR runs on iOS and Android phones.')], [t('Чи буде зображення плавним?', 'Will it run smoothly?'), t('За цим стежимо окремо: симулятор хірургії тримає стабільні 90+ кадрів на секунду.', 'We watch this closely: the surgery simulator holds a steady 90+ frames per second.')], [t('Чи потрібен телефон із LiDAR?', 'Do I need a phone with LiDAR?'), t('Не завжди. AR Furniture Studio сканує кімнату саме через LiDAR, а він є не в усіх телефонах. Тому пристрої обираємо на самому початку.', 'Not always. AR Furniture Studio scans the room with LiDAR, and not every phone has it. That is why we choose the devices at the very start.')], [t('Чи можна додати AI?', 'Can you add AI?'), t('Так. Talk to Doc розмовляє завдяки ChatGPT, а в симуляторі хірургії AI аналізує дії користувача.', 'Yes. Talk to Doc is powered by ChatGPT, and in the surgery simulator AI analyses what the user does.')]]],
    app: [[[t('Хто користується', 'Who uses it'), t('Тільки клієнт чи ще майстер і адміністратор', 'Only the client, or also the specialist and the administrator')], [t('Запис', 'Booking'), t('Розклад, перенесення, нагадування, історія візитів', 'Schedule, rescheduling, reminders, visit history')], [t('Зв’язок з іншими програмами', 'Connections'), t('Ваш розклад, сайт або CRM', 'Your schedule, website or CRM')], [t('AI та AR', 'AI and AR'), t('Голосовий аватар, розпізнавання, товар у кімнаті', 'A talking avatar, recognition, a product in the room')]],
      [t('Як клієнти записуються або купують зараз', 'How clients book or buy now'), t('Перелік послуг із цінами', 'Your list of services with prices'), t('Приклади застосунків, які вам зручні', 'Apps you find convenient')],
      [[t('Скільки коштує застосунок?', 'How much does an app cost?'), t('3D-аватар з голосовим AI коштує від $3&nbsp;000. Для інших застосунків ціна залежить від переліку вище, тому називаємо її після короткої розмови.', 'A 3D avatar with voice AI costs from $3,000. For other apps the price depends on the list above, so we quote it after a short chat.')], [t('Застосунок буде в App Store і Google Play?', 'Will it be on the App Store and Google Play?'), t('Так, публікація входить у роботу під ключ. Tatko Barbershop уже є в App Store.', 'Yes, release is included when we build the whole project. Tatko Barbershop is already on the App Store.')], [t('З чого почати, якщо є лише ідея?', 'What if I only have an idea?'), t('З прототипу головного екрана. Його можна показати своїм клієнтам і вже тоді вирішувати, що робити далі.', 'Start with a prototype of the main screen. You can show it to your clients and then decide what to do next.')], support]],
    site: [[[t('Обсяг', 'Size'), t('Скільки сторінок, послуг або товарів', 'How many pages, services or products')], ['3D', t('Чи потрібні моделі товарів і кімнати, у які можна зайти', 'Whether you need product models and rooms to walk into')], [t('Дія клієнта', 'What visitors do'), t('Просто прочитати, записатися чи оформити замовлення', 'Just read, book a visit or place an order')], [t('Зв’язок із CRM', 'CRM connection'), t('Звідки сайт бере ціни й куди віддає замовлення', 'Where the site takes prices from and where it sends orders')]],
      [t('Логотип, фото й тексти, якщо вони є', 'Your logo, photos and texts, if you have them'), t('Перелік послуг або товарів із цінами', 'Your list of services or products with prices'), t('Два-три сайти, які вам подобаються', 'Two or three websites you like')],
      [[t('Чи зможу я сам змінювати товари й ціни?', 'Can I change products and prices myself?'), t('Так можна зробити. У Trish Wood товари й ціни приходять на сайт із KeyCRM.', 'It can be set up that way. At Trish Wood, products and prices come to the site from KeyCRM.')], [t('Куди приходять замовлення?', 'Where do orders go?'), t('У Trish Wood вони одразу потрапляють у KeyCRM. А на сайті студії «Яє» є нагадування в Telegram і Viber.', 'At Trish Wood they go straight into KeyCRM. And the Yae studio website has reminders in Telegram and Viber.')], [t('Чи не гальмуватиме 3D на телефоні?', 'Will 3D slow the site down on a phone?'), t('На нашій головній спершу відкривається сама сторінка, а 3D-містечко довантажується після неї.', 'On our home page, the page itself opens first and the 3D town loads after it.')], [t('Скільки коштує сайт?', 'How much does a website cost?'), t('Це залежить від переліку вище. Розкажіть про ідею, і ми назвемо ціну після короткої розмови.', 'It depends on the list above. Tell us about the idea and we quote the price after a short chat.')]]]
  };
  const price = s => `<p class="price">${s[2] ? `<i>${s[2][0]}</i><b>${s[2][1]}</b>` : ''}<span>${s[3]}</span></p>`;
  const steps = [
    [t('Концепт і дизайн', 'Concept and design'), t('Домовляємось, що саме робимо, і збираємо прототип головного екрана або механіки', 'We agree on what we are making and build a prototype of the main screen or mechanic')],
    [t('Розробка', 'Development'), t('Короткі етапи, щоденні новини й збірки, які можна спробувати самому', 'Short stages with daily updates and builds you can try yourself')],
    [t('Перевірка', 'Testing'), t('Швидкість, пам’ять, помилки, робота на слабких пристроях', 'Speed, memory, bugs, how it runs on low-end devices')],
    [t('Публікація', 'Release'), t('App Store, Google Play або магазини VR-шоломів, разом із перевіркою', 'App Store, Google Play or headset stores, review included')],
    [t('Підтримка', 'Support'), t('Аналітика, оновлення й нові можливості після запуску', 'Analytics, updates and new features after launch')]
  ];

  // ---------- одна сторінка: каркас
  const page = ({ dir, other, title, desc, main, ld = [], isHome, og = `og-rwg${en ? '-en' : ''}.jpg`, hero = '', body = '' }) => {
    const depth = dir.split('/').length - 1, R = '../'.repeat(depth), A = R + 'assets/', H = isHome ? '' : R + home || './';
    const lot = (n, sizes, alt = '', extra = 'loading="lazy"') => `<img class="lot" src="${A}town/lot-${n}-440.webp" srcset="${A}town/lot-${n}-440.webp 440w, ${A}town/lot-${n}-880.webp 880w" sizes="${sizes}" width="880" height="940" alt="${alt}" decoding="async" ${extra}>`;
    const shots = a => a ? `<div class="dev ${a.length > 2 ? 'phones' : 'duo'}">${a.map(([n, alt]) => `<img class="${/desktop/.test(n) ? 'dk' : 'ph'}" src="${A}work/${n}.webp" width="${S[n][0]}" height="${S[n][1]}" alt="${alt}" loading="lazy" decoding="async">`).join('')}</div>` : '';
    const full = k => { const [, , , , ps, link, dev] = P[k]; return `${ps.map(p => `<p>${p}</p>`).join('')}${link ? `<a class="more" href="${link[0]}" target="_blank" rel="noopener">${link[1]}</a>` : ''}${shots(dev)}`; };
    const pic = (n, cls, alt, sizes, extra = 'loading="lazy"') => `<img class="${cls}" src="${A}town/${n}-1100.webp" srcset="${A}town/${n}-1100.webp 1100w, ${A}town/${n}-2000.webp 2000w" sizes="${sizes}" width="${TW}" height="${TH}" alt="${alt}" decoding="async" ${extra}>`;
    const street = (n, sizes, alt = '', extra = 'loading="lazy"') => `<img class="street" src="${A}town/street-${n}-720.webp" srcset="${A}town/street-${n}-720.webp 720w, ${A}town/street-${n}-1400.webp 1400w" sizes="${sizes}" width="1400" height="790" alt="${alt}" decoding="async" ${extra}>`;
    const c = { R, A, H, lot, shots, full, pic, street }, self = SITE + dir, langHref = l => (R + (l === 'uk' ? (en ? other : dir) : (en ? dir : other))) || './';
    const org = { '@context': 'https://schema.org', '@type': 'Organization', '@id': SITE + '#org', name: 'RWG Studio', url: SITE, logo: SITE + 'assets/icon-512.png', email: MAIL, address: { '@type': 'PostalAddress', addressLocality: t('Рівне', 'Rivne'), addressCountry: 'UA' }, sameAs: ['https://www.linkedin.com/company/98106364/', UPWORK] };
    return `<!doctype html>
<html lang="${t('uk', 'en')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title} | RWG Studio</title>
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
<script>(function(d){var s;try{s=localStorage.getItem('rwg-theme')}catch(e){}var n=s?s==='night':matchMedia('(prefers-color-scheme: dark)').matches;d.dataset.theme=n?'night':'day';d.classList.add('js');${en ? '' : `try{if(!localStorage.getItem('rwg-lang')&&!(navigator.languages||[navigator.language]).some(function(x){return /^(uk|ru)/i.test(x)}))d.classList.add('say-en')}catch(e){}`}if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('anim')})(document.documentElement)</script>
${hero ? hero(c) + '\n' : ''}<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geologica:wght@300..800&display=swap">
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
    <a class="only-menu" href="#contact">${t('Контакти', 'Contacts')}</a>
  </nav>
  <div class="lang"><a href="${langHref('uk')}" lang="uk"${en ? '' : ' aria-current="page"'}>UA</a><a href="${langHref('en')}" lang="en"${en ? ' aria-current="page"' : ''}>EN</a></div>
  <button class="sky" type="button" aria-label="${t('Увімкнути ніч або день', 'Switch between night and day')}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle class="sun" cx="12" cy="12" r="5"/><g class="rays"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></g><path class="moon" d="M20 14.2A8.3 8.3 0 1 1 9.8 4a6.6 6.6 0 0 0 10.2 10.2Z"/></svg></button>
  <a class="btn" href="#contact"><span class="long">${t('Обговорити проєкт', 'Discuss a project')}</span><span class="short">${t('Написати', 'Write us')}</span></a>
  <button class="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="${t('Меню', 'Menu')}"><i></i><i></i></button>
</header>
${en ? '' : `<div class="also" lang="en"><a href="${langHref('en')}">This page is also in English</a><button type="button" aria-label="Close">×</button></div>
`}
<main id="main">
${main(c)}
  <section class="wrap contact" id="contact">
    <div class="ask">
      <h2 tabindex="-1">${t('Розкажіть про ваш проєкт', 'Tell us about your project')}</h2>
      <p>${t('Відповімо протягом доби й запропонуємо, з чого почати. Якщо знаєте бюджет або термін, напишіть одразу.', 'We reply within a day and suggest where to start. If you know your budget or deadline, mention it right away.')}</p>
      <form data-hi="${t('Вітаю! Хочу обговорити проєкт', 'Hi! I would like to discuss a project')}" data-subject="${t('Новий проєкт', 'New project')}">
        <fieldset><legend>${t('Що потрібно зробити?', 'What do you need?')}</legend>
          ${[...KINDS.map(k => [k, SV[k][0]]), ['?', t('Ще не знаю', 'Not sure yet')]].map(([k, x]) => `<label><input type="radio" name="k" value="${x}" data-k="${k}"><span>${x}</span></label>`).join('')}
        </fieldset>
        <label class="ta"><span>${t('Кілька слів про ідею', 'A few words about the idea')}</span><textarea name="m" rows="4"></textarea></label>
        <div class="cta"><a class="btn tg" href="${TG}" target="_blank" rel="noopener">${t('Надіслати в Telegram', 'Send on Telegram')}</a><a class="more ml" href="mailto:${MAIL}">${t('Або листом', 'Or by email')}</a></div>
        <p class="note">${t('Відкриється чат із вашим текстом, залишиться натиснути «Надіслати». Пошта:', 'A chat opens with your text, you only press Send. Email:')} <button class="copy" type="button" data-done="${t('Скопійовано', 'Copied')}">${MAIL}</button></p>
      </form>
    </div>
    ${lot('plot-' + t('uk', 'en'), '(max-width: 860px) 92vw, 46vw', t('Порожня ділянка з краном і щитом «Ваш проєкт»', 'An empty plot with a crane and a sign that says Your project'))}
  </section>
</main>

<footer class="wrap">
  <nav aria-label="${t('Послуги', 'Services')}">${KINDS.map(k => `<a href="${R}${SLUG[k][L]}">${SV[k][8]}</a>`).join('')}</nav>
  <div><a href="${TG}" target="_blank" rel="noopener">Telegram @ORIK0</a><a href="mailto:${MAIL}">${MAIL}</a><a href="${UPWORK}" target="_blank" rel="noopener">Upwork</a><a href="https://www.linkedin.com/company/98106364/" target="_blank" rel="noopener">LinkedIn</a><span>© 2026 RWG Studio, ${t('Рівне, Україна', 'Rivne, Ukraine')}</span></div>
</footer>
${body}</body>
</html>
`;
  };

  // ---------- головна
  const spots = ['giant', 'doc', 'travel', 'trish', 'surgery', 'yae', 'battle', 'furniture', 'bear', 'tatko', 'rug', 'plot'].map(k => { const [x, y, w, h] = town.boxes[k], nm = k === 'plot' ? t('Ваш проєкт', 'Your project') : P[k][1]; return `<a class="spot${k === 'plot' ? ' yours' : ''}" data-k="${k}" href="#${k === 'plot' ? 'contact' : 'p-' + k}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"><span>${nm}</span></a>`; }).join('\n          ');
  const li = a => a.map(([x, y]) => `<li><b>${x}</b><span>${y}</span></li>`).join('');
  const row = (n, d, e, href) => `<li><b>${n}</b><span>${d}</span>${href ? `<a href="${href}" target="_blank" rel="noopener">Google Play</a>` : `<i>${e}</i>`}</li>`;
  const reviews = `
  <section class="wrap" id="reviews">
    <div class="head"><h2>${t('Оцінка 5.0 на Upwork', 'Rated 5.0 on Upwork')}</h2><p>${t('Job Success 100%. Відгуки нижче скорочені й перекладені, оригінали є у', 'Job Success Score 100%. The full reviews are on')} <a class="in" href="${UPWORK}" target="_blank" rel="noopener">${t('профілі на Upwork', 'our Upwork profile')}</a>.</p></div>
    <div class="quotes">
      <figure><blockquote>${t('«Підходить до роботи структуровано й вдумливо, пропонує чіткі рішення. Якість стабільно висока, дедлайни дотримано.»', '“He approaches work in a structured and thoughtful way, provides clear solutions, and communicates effectively. The quality of his work was consistently strong and deadlines were respected.”')}</blockquote><figcaption>${t('Anton K., Unity, VR/AR, жовтень 2025', 'Anton K., Unity, VR/AR, October 2025')}</figcaption></figure>
      <figure><blockquote>${t('«Професійний, компетентний, організований програміст. Взяв код із проблемами й виправив його.»', '“A professional, competent, organized programmer. He took some code that had issues and was able to update and correct it.”')}</blockquote><figcaption>${t('Освітній VR-застосунок', 'Educational VR app')}</figcaption></figure>
      <figure><blockquote>${t('«Добра робота й комунікація, завжди на зв’язку.»', '“Good work, good communication and interaction, and always available to talk or share updates.”')}</blockquote><figcaption>Unity VR, Hurricane VR</figcaption></figure>
    </div>
    <dl class="nums"><div><dt>50+</dt><dd>${t('запущених проєктів', 'projects launched')}</dd></div><div><dt>100K+</dt><dd>${t('завантажень застосунків наших клієнтів', 'downloads of our clients’ apps')}</dd></div></dl>
  </section>`;
  const heroSizes = '(max-width: 699px) 116vw, (max-width: 960px) 100vw, 76vw';
  const homeTitle = t('Розробка ігор, AR/VR, застосунків і сайтів', 'Unity Game, AR/VR, App and Website Development'), homeDesc = t('Unity-студія з Рівного. Розробка мобільних і VR-ігор, AR-рішень, застосунків для бізнесу та сайтів під ключ: від ідеї до релізу в App Store і Google Play.', 'Unity studio from Rivne, Ukraine. Mobile and VR games, AR, business apps and websites, from idea to release on the App Store and Google Play.');
  const index = page({
    dir: home, other: en ? '' : 'en/', isHome: true, title: homeTitle, desc: homeDesc,
    ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'RWG Studio', url: SITE, inLanguage: ['uk', 'en'] }],
    hero: ({ A }) => [['day', 'light'], ['night', 'dark']].map(([n, m]) => `<link rel="preload" as="image" type="image/webp" imagesrcset="${A}town/${n}-1100.webp 1100w, ${A}town/${n}-2000.webp 2000w" imagesizes="${heroSizes}" media="(prefers-color-scheme: ${m})">`).join('\n'),
    main: ({ R, A, lot, shots, full, pic, street }) => `  <section class="hero" id="top">
    <div class="intro">
      <h1>${t('Робимо ігри, AR/VR, застосунки й сайти під&nbsp;ключ', 'Games, AR/VR, apps and websites, from idea to&nbsp;launch')}</h1>
      <p>${t('Unity-студія з Рівного. Ведемо проєкт від ідеї до релізу, а після запуску підтримуємо.', 'A Unity studio from Rivne, Ukraine. We take a project from idea to release and support it after launch.')}</p>
      <div class="cta"><a class="btn" href="#contact">${t('Обговорити проєкт', 'Discuss a project')}</a><a class="more" href="#services">${t('Послуги й ціни', 'Services and prices')}</a></div>
    </div>
    <div class="pick soon" role="group" aria-label="${t('Показати на мапі', 'Show on the map')}">${[['', t('Усі', 'All')], ...KINDS.map(k => [k, CAT[k]])].map(([k, n], i) => `<button type="button" data-c="${k}" aria-pressed="${!i}">${n}</button>`).join('')}</div>
    <div class="city" style="aspect-ratio:var(--ar)">
      ${pic('day', 'town t-day', t('Іграшкове 3D-містечко: кожен квартал показує один із проєктів студії', 'A toy 3D town where every block shows one of the studio’s projects'), heroSizes, 'loading="lazy"')}
      ${pic('night', 'town t-night', t('Нічне 3D-містечко: кожен квартал показує один із проєктів студії', 'The toy 3D town at night: every block shows one of the studio’s projects'), heroSizes)}
      <nav class="spots" aria-label="${t('Проєкти на мапі містечка', 'Projects on the town map')}">
          ${spots}
      </nav>
    </div>
    <div class="under">
      <p class="hint">${t('Кожен квартал тут наш проєкт. Натисніть, щоб зайти.', 'Every block here is a project of ours. Tap one to visit it.')} <span class="soon">${t('Потягніть, щоб покрутити.', 'Drag to turn the town.')}</span></p>
      <button class="play soon" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg><span><b>${t('Зіграти в кур’єра', 'Play the courier')}</b><small>${t('Мінігра на хвилину', 'A one-minute mini-game')}</small></span></button>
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
        <div class="cta"><a class="btn line" href="#contact" data-kind="${k}">${t('Обговорити', 'Discuss')}</a><a class="more" href="${R}${SLUG[k][L]}">${t('Докладніше', 'More')}</a></div>
      </article>`; }).join('')}
    </div>
  </section>

  <section class="wrap" id="work">
    <div class="head"><h2>${t('Що ми вже запустили', 'What we have shipped')}</h2><p>${t('Від запису до барбера до симулятора хірургії у VR. Натисніть на проєкт, щоб роздивитись його.', 'From barbershop booking to a VR surgery simulator. Tap a project to take a closer look.')}</p></div>
    <div class="cards">${ORDER.map(k => `
      <article class="card" id="p-${k}" data-k="${k}" data-c="${P[k][2]}">
        ${lot(k, '(max-width: 620px) 45vw, (max-width: 1100px) 30vw, 17vw')}
        <h3><a href="#p-${k}" data-open="${k}">${P[k][0]}</a></h3>
        <p class="kind">${P[k][3]}</p>
        <div class="full">${full(k)}</div>
      </article>`).join('')}
      <a class="card yours" href="#contact">${lot('plot-' + t('uk', 'en'), '(max-width: 620px) 45vw, (max-width: 1100px) 30vw, 17vw')}<h3>${t('Ваш проєкт', 'Your project')}</h3><p class="kind">${t('Ця ділянка вільна', 'This plot is free')}</p></a>
    </div>
    <details class="fold"><summary>${t('Ще п’ять проєктів і три ігри, над якими працювала наша команда', 'Five more projects and three games our team has worked on')}</summary>
      <div class="lists">
        <div><h3>${t('Ще наші проєкти', 'More of our projects')}</h3>
          <ul>${row(t('ChatGPT 3D-аватар', 'ChatGPT 3D avatar'), t('Аватар, що розмовляє голосом: розпізнавання мови, озвучення і ChatGPT', 'An avatar that talks back: speech recognition, TTS and ChatGPT'), t('Браузер, iOS, Android', 'Browser, iOS, Android'))}${row('Fighting with Breath VR', t('Дихання гравця сповільнює час, AI-суперник підлаштовується', 'The player’s breathing slows down time while an AI opponent adapts'), 'Meta Quest, HTC Vive')}${row(t('Оповідання Бабеля про Одесу', 'Babel’s Odessa Stories'), t('VR-адаптація одеських оповідань Ісаака Бабеля', 'A VR adaptation of Isaac Babel’s Odessa stories'), 'Meta Quest, HTC Vive')}${row('VR Gallery', t('Віртуальна галерея з реальними картинами, моделі в Blender', 'A virtual gallery with real paintings, models built in Blender'), 'VR')}${row('Freaky Dude', t('Гумористична пазл-пригода на десятки рівнів', 'A humorous puzzle adventure with dozens of levels'), 'iOS, Android')}</ul></div>
        <div><h3>${t('Ігри, над якими працювала наша команда', 'Games our team has worked on')}</h3>
          <ul>${row('Olivia’s Mysteries', t('Мердж-гра з детективним сюжетом, 8K Games', 'Merge game with a detective story, 8K Games'), '', gp + 'com.eightkgames.travelmerge')}${row('MeChat', t('Інтерактивні історії: збереження, віддалені налаштування, A/B-тести. PlayMe Studio', 'Interactive stories: saves, remote config, A/B tests. PlayMe Studio'), '', gp + 'world.playme.mechat')}${row('Thinky: Brain Training', t('Тренування мозку, PlayMe Studio', 'Brain training, PlayMe Studio'), '', gp + 'world.playme.brainapp')}</ul>
          <p class="note">${t('Ігри студій, у яких працювала наша команда. Це наш досвід, а не клієнти RWG.', 'Games from studios our team has worked at. This is our experience, not RWG clients.')}</p></div>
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
    <div class="feet"><button class="prev" type="button" aria-label="${t('Попередній проєкт', 'Previous project')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5l-7 7 7 7"/></svg></button><a class="btn want" href="#contact" data-say="${t('Хочу схоже на', 'I want something like')}">${t('Хочу схоже', 'I want one like this')}</a><button class="next" type="button" aria-label="${t('Наступний проєкт', 'Next project')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5l7 7-7 7"/></svg></button></div>
  </div>
</div>
`
  });

  // ---------- сторінка послуги
  const services = Object.fromEntries(KINDS.map(k => {
    const s = SV[k], dir = SLUG[k][L], url = SITE + dir;
    const offer = s[2] ? { hasOfferCatalog: { '@type': 'OfferCatalog', name: s[8], itemListElement: [{ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s[2][0] }, priceSpecification: { '@type': 'PriceSpecification', priceCurrency: 'USD', minPrice: s[2][2] } }] } } : {};
    return [dir, page({
      dir, other: SLUG[k][1 - L], title: s[6], desc: s[7],
      ld: [{ '@context': 'https://schema.org', '@type': 'Service', name: s[8], description: s[7], url, provider: { '@id': SITE + '#org' }, ...offer }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'RWG Studio', item: SITE + home }, { '@type': 'ListItem', position: 2, name: s[8], item: url }] }],
      main: ({ R, H, lot, full, street }) => `  <section class="wrap lead-page">
    <div class="intro"><p class="crumb"><a href="${H}">RWG Studio</a></p><h1>${s[8]}</h1><p>${s[9]}</p>
      ${price(s)}
      <div class="cta"><a class="btn" href="#contact" data-kind="${k}">${t('Обговорити проєкт', 'Discuss a project')}</a><a class="more" href="#examples">${t('Приклади робіт', 'Our work')}</a></div></div>
    ${street(k, '(max-width: 860px) 92vw, 50vw', '', 'fetchpriority="high"')}
  </section>
  <section class="wrap"><div class="head"><h2>${t('Що робимо', 'What we do')}</h2></div><ul class="does">${li(s[4])}</ul></section>
  <section class="wrap" id="examples"><div class="head"><h2>${t('Приклади', 'Examples')}</h2><p>${t('Кожен із цих проєктів стоїть окремим кварталом у нашому', 'Each of these projects is a block in our')} <a class="in" href="${H}">${t('3D-містечку', '3D town')}</a>.</p></div>
    <div class="egs">${s[5].map(x => `
      <article>${lot(x, '(max-width: 760px) 92vw, 40vw')}<div class="txt"><h3>${P[x][0]}</h3><p class="kind">${P[x][3]}</p>${full(x)}</div></article>`).join('')}
    </div>
  </section>
  <section class="wrap two"><div><h2>${t('Від чого залежить ціна', 'What the price depends on')}</h2><ul class="facts">${li(PG[k][0])}</ul></div><div><h2>${t('Що підготувати до розмови', 'What to prepare')}</h2><ul class="ticks">${PG[k][1].map(x => `<li>${x}</li>`).join('')}</ul><p class="note">${t('Нічого з цього немає? Напишіть одне речення, решту з’ясуємо разом.', 'Have none of this? Write one sentence and we will figure out the rest together.')}</p></div></section>
  <section class="wrap"><div class="head"><h2>${t('Як проходить робота', 'How we work')}</h2></div><ol class="does num">${li(k === 'site' ? steps.map((x, i) => i === 3 ? [x[0], t('Сайт на вашому домені', 'The site on your own domain')] : x) : steps)}</ol></section>
  <section class="wrap"><div class="head"><h2>${t('Часті питання', 'Questions people ask')}</h2></div><dl class="faq">${PG[k][2].map(([q, a]) => `<div><dt>${q}</dt><dd>${a}</dd></div>`).join('')}</dl></section>
  <section class="wrap also-do"><h2>${t('Також робимо', 'We also do')}</h2><p>${KINDS.filter(x => x !== k).map(x => `<a class="more" href="${R}${SLUG[x][L]}">${SV[x][8]}</a>`).join('')}</p></section>
` })];
  }));
  return { [home]: index, ...services };
};

const all = { ...site(false), ...site(true) }, day = new Date().toISOString().slice(0, 10);
for (const [dir, html] of Object.entries(all)) { fs.mkdirSync(path.join(root, dir), { recursive: true }); fs.writeFileSync(path.join(root, dir, 'index.html'), html); }
const pairs = [['', 'en/'], ...Object.values(SLUG)];
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pairs.flatMap(p => p.map(d => `<url><loc>${SITE}${d}</loc><lastmod>${day}</lastmod><xhtml:link rel="alternate" hreflang="uk" href="${SITE}${p[0]}"/><xhtml:link rel="alternate" hreflang="en" href="${SITE}${p[1]}"/><xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${p[1]}"/></url>`)).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
fs.writeFileSync(path.join(root, '404.html'), `<!doctype html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Такої сторінки немає | RWG Studio</title><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geologica:wght@300..800&display=swap"><link rel="stylesheet" href="/css/site.css?v=${V.css}"></head><body><main class="wrap lost"><img src="/assets/town/lot-doc-440.webp" width="440" height="470" alt=""><div><h1>Такої вулиці в містечку немає</h1><p>Можливо, адреса змінилась.</p><p class="cta"><a class="btn" href="/">На головну</a><a class="more" href="/en/" lang="en">English version</a></p></div></main></body></html>\n`);
console.log('готово:', Object.keys(all).map(d => '/' + d).join(' '));
