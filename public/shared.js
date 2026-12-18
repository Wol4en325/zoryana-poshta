// Спільне для редактора й листа: оформлення, шаблони, перевірка даних і шифрування
const THEMES = {
  night:  { label: "Зоряна ніч",  night: "#061318", panel: "#0b2229", deep: "#0e2e35", gold: "#e6bd73", glow: ["#12505a", "#5a2a1c", "#4a3a18", "#0f3f48"] },
  wine:   { label: "Винний вечір", night: "#17060a", panel: "#2a0d14", deep: "#3a121c", gold: "#f0bfa4", glow: ["#5c1626", "#6a3418", "#3d1220", "#4a1a1a"] },
  forest: { label: "Лісова пошта", night: "#07130c", panel: "#10261a", deep: "#173524", gold: "#dcc67c", glow: ["#1d5236", "#4a3d16", "#27421a", "#0f3f30"] },
  ocean:  { label: "Океан",        night: "#04101e", panel: "#0a2038", deep: "#0f2c4c", gold: "#a5d8ea", glow: ["#11508a", "#0d5a66", "#1b2f6a", "#0c3a55"] },
  sunset: { label: "Захід сонця",  night: "#1d0e0a", panel: "#341a12", deep: "#4a2416", gold: "#ffc57c", glow: ["#8a3a16", "#7a1f2a", "#8a5a10", "#5a2038"] },
};
Object.assign(THEMES, {
  neon:  { label: "Неон",      night: "#0a0716", panel: "#171130", deep: "#241a4a", gold: "#6ff3e0", glow: ["#4a1f8a", "#0d6a7a", "#7a1760", "#1b2f7a"] },
  coffee:{ label: "Кава",      night: "#150f0a", panel: "#271c13", deep: "#38281a", gold: "#e2b98a", glow: ["#5a3a1c", "#3d2414", "#6a4a24", "#2e1c10"] },
  mono:  { label: "Графіт",    night: "#0c0d0f", panel: "#1b1d21", deep: "#2a2d33", gold: "#e8e8e8", glow: ["#3a3f48", "#2a2e36", "#4a4f58", "#22252b"] },
});
const PAPERS = { kraft: ["Крафт", "#f3e4c4", "#dcc295"], cream: ["Крем", "#fffaf0", "#eee1c8"], rose: ["Рожевий", "#fde4e4", "#efc0c4"],
  mint: ["М’ятний", "#e2f3e8", "#bcdcc8"], sky: ["Блакитний", "#e4effa", "#bfd5ec"] };
const SEALS = { wine: ["Бордова", "#9d2436"], gold: ["Золота", "#a87b22"], green: ["Смарагдова", "#1f6b4a"], blue: ["Синя", "#24477c"], black: ["Чорна", "#2b2730"] };
const MARKS = ["❦", "♥", "★", "✿", "∞", "☾", "✉"];
const STAMPS = ["❤️", "🌷", "🐱", "🌙", "☀️", "🍀", "🧸", "🎂", "✈️", "🎮", "🎲", "⚽", "🎵", "🦋"];
const EFFECTS = { confetti: "Конфеті", bubbles: "Бульбашки", fireflies: "Світлячки", games: "Джойстики", stars: "Зорі", petals: "Пелюстки", snow: "Сніг", hearts: "Сердечка", none: "Без ефектів" };
const HANDS = ["Caveat", "Marck Script", "Bad Script", "Neucha", "Pacifico", "Amatic SC"];
const SERIFS = ["Cormorant Garamond", "Playfair Display", "Lora"];
const BLOCKS = { intro: "Анімація при вході", photo: "Фото", cards: "Картки-причини", days: "Лічильник днів", galaxy: "Фінальна сцена", music: "Музика", reply: "Кнопка «Відповісти»" };

const SIZES = { s: "Дрібніший", m: "Звичайний", l: "Більший" };
const base = {
  backdrop: "none", bgPhoto: "", dim: 35, game: { type: "none", prize: "" }, invite: { game: "", when: "", where: "" },
  scene: "galaxy", tune: "box", size: "m", lined: false, tap: "❤", bg: "", accent: "", openAt: "", gallery: [],
  question: { text: "", yes: "Так!", no: "Ні", answer: "Ура! 🥳" },
  theme: "night", paper: "kraft", seal: "wine", mark: "❦", stamp: "❤️", effect: "stars", hand: "Caveat", serif: "Cormorant Garamond",
  blocks: { intro: true, photo: true, cards: true, days: true, galaxy: true, music: true },
  intro: "Тобі щось прилетіло із зірок…", title: "Тобі прийшов лист", sub: "Особисто в руки. Відкривати з усмішкою.",
  postmark: "З ЛЮБОВ’Ю", sheet: "для тебе ❤", miss: "Якщо скучаєш — натисни ✦", galaxyTitle: "Усі ці слова — тобі",
  morph: "Зібрати тебе ✦", caption: "Мій улюблений всесвіт — це ти", photoCaption: "моя найкраща ❤", since: "", photo: "",
};
const TEMPLATES = {
  pair: { label: "Для коханої людини", ...base,
    name: "Моїй коханій", from: "того, хто тебе дуже любить",
    letter: ["Привіт, моє сонечко.", "Мені хочеться, щоб ці слова залишилися з тобою.", "З тобою звичайний вечір стає особливим, а поганий день — не таким уже й поганим.", "Дякую, що ти є."],
    sign: "З любов’ю ❤", ps: "P.S. Внизу для тебе є ще дещо.",
    cards: ["Твоя усмішка", "Твої очі", "Твоя доброта", "Твої обійми"],
    compliments: ["Ти прекрасна людина", "Сумую за тобою", "Обіймаю міцно", "Ти моє щастя", "Думаю про тебе"],
    words: ["Я тебе люблю", "I love you", "愛してる", "Je t’aime", "Te quiero", "Ti amo", "Ich liebe dich", "사랑해", "我爱你", "Kocham cię"] },
  mom: { label: "Для мами", ...base, scene: "garden", tune: "lull", tap: "✿", theme: "wine", paper: "rose", stamp: "🌷", mark: "✿", effect: "petals",
    intro: "Мамо, для тебе є лист…", title: "Наймилішій мамі", sub: "Відкрий, коли матимеш хвилинку для себе.",
    name: "Моїй мамі", from: "твоєї дитини", sheet: "мамо ❤", miss: "Коли сумуєш — натисни ✦",
    galaxyTitle: "Цей букет — тобі", morph: "Зібрати спогад ✦", caption: "Мій дім — там, де ти", photoCaption: "найрідніша ❤",
    letter: ["Мамо, привіт.", "Я не так часто це кажу, як варто було б.", "Дякую за твоє тепло, терпіння і за те, що віриш у мене навіть тоді, коли мені цієї віри бракує.", "Бережи себе. Ти мені дуже потрібна."],
    sign: "Обіймаю ❤", ps: "P.S. Подзвоню тобі сьогодні.",
    cards: ["Твої теплі руки", "Твої поради", "Твоя кухня", "Твоє терпіння"],
    compliments: ["Ти найкраща", "Дякую за все", "Обіймаю", "Люблю тебе, мамо", "Ти мій затишок"],
    words: ["Мамо, люблю", "Дякую", "Love you, Mom", "Merci maman", "Gracias mamá", "Danke Mama", "お母さん", "엄마 사랑해", "Найрідніша"] },
  friend: { label: "Для друзів", ...base, scene: "balloons", tune: "party", tap: "✌", theme: "ocean", paper: "sky", seal: "blue", mark: "★", stamp: "🍀", effect: "stars", hand: "Neucha",
    intro: "Тобі дещо прилетіло…", title: "Тобі лист", sub: "Від людини, якій пощастило з другом.", postmark: "ДРУЖБА",
    name: "Моїй улюбленій людині", from: "твого друга", sheet: "привіт ✌", miss: "Коли нудно — натисни ✦",
    galaxyTitle: "Свято на честь нашої дружби", morph: "Зібрати фото ✦", caption: "Оце так команда", photoCaption: "легенди ★",
    letter: ["Привіт!", "Вирішено написати тобі щось приємне, бо ти цього заслуговуєш.", "Дякую за сміх, за нічні розмови і за те, що з тобою можна бути собою.", "Нехай у нас буде ще купа дурних і прекрасних пригод."],
    sign: "Обіймаю, хоч лист і паперовий ✌", ps: "P.S. З тебе кава.",
    cards: ["Твій сміх", "Твоя чесність", "Наші пригоди", "Твої жарти"],
    compliments: ["Ти топ", "Дякую, що ти є", "Побачимось?", "Найкращий друг", "Тримай обійми"],
    words: ["Друзі", "Дякую", "Friends", "Amigos", "Amis", "Freunde", "友達", "친구", "Przyjaciele", "Разом"] },
  birthday: { label: "День народження", ...base, scene: "cake", tune: "party", theme: "sunset", paper: "cream", seal: "gold", mark: "★", stamp: "🎂", effect: "hearts", hand: "Marck Script",
    intro: "Сьогодні особливий день…", title: "З днем народження!", sub: "Тобі святковий лист.", postmark: "СВЯТО",
    name: "Імениннику свята", from: "тих, хто тебе любить", sheet: "ура! 🎉", miss: "Задмухати свічки ✦",
    galaxyTitle: "Загадай бажання", morph: "Показати, хто іменинник ✦", caption: "Головна людина дня", photoCaption: "з днем народження ★",
    letter: ["З днем народження!", "Нехай цей рік буде щедрим на радість, здоров’я та добрих людей поруч.", "Мрій сміливо — а ми підтримаємо."],
    sign: "Обіймаємо 🎉", ps: "P.S. Шматочок торта чекає.", cards: ["Здоров’я", "Щастя", "Пригод", "Здійснення мрій"],
    compliments: ["З днем народження!", "Ти супер", "Многая літа", "Загадуй бажання"],
    words: ["З днем народження", "Happy Birthday", "Sto lat", "Feliz cumpleaños", "Alles Gute", "Многая літа", "생일 축하해"] },
  family: { label: "Для рідних", ...base, scene: "tree", tune: "lull", theme: "forest", paper: "kraft", seal: "green", mark: "❦", stamp: "🍀", effect: "petals", hand: "Bad Script",
    intro: "Вам лист від рідної людини…", title: "Моїм рідним", sub: "Прочитайте, коли будете разом.", postmark: "РОДИНА",
    name: "Моїм найріднішим", from: "вашої рідної людини", sheet: "родині ❤", miss: "Подивитись наше дерево ✦",
    galaxyTitle: "Наше родинне дерево", morph: "Зібрати спогад ✦", caption: "Те, з чого все починається", photoCaption: "наша родина ❤",
    letter: ["Мої рідні.", "Дякую за дім, у який завжди хочеться повертатися.", "За історії, за турботу і за те, що ми є одне в одного."],
    sign: "З любов’ю ❤", ps: "P.S. Скоро буду в гості.", cards: ["Наш дім", "Свята разом", "Ваша турбота", "Сімейні історії"],
    compliments: ["Люблю вас", "Бережіть себе", "Скоро побачимось", "Дякую"],
    words: ["Родина", "Дім", "Тепло", "Разом", "Любов", "Дякую", "Рідні", "Турбота", "Спогади"] },
  sorry: { label: "Вибач мені", ...base, scene: "garden", tune: "lull", theme: "ocean", paper: "mint", seal: "blue", mark: "✿", stamp: "🧸", effect: "snow",
    intro: "Є дещо, що треба сказати…", title: "Вибач мені", sub: "Будь ласка, дочитай до кінця.", postmark: "МИР?",
    name: "Дорогій людині", from: "того, кому прикро", sheet: "пробач", miss: "Прийняти букет ✦",
    galaxyTitle: "Це замість тисячі слів", morph: "Згадати гарне ✦", caption: "Не хочу це втратити", photoCaption: "ми",
    letter: ["Привіт.", "Мені шкода, що так вийшло. Виправдань не буде.", "Ти для мене дорожче за будь-яку суперечку.", "Давай поговоримо, коли зможеш."],
    sign: "Чекаю", ps: "", cards: [], compliments: ["Пробач", "Сумую", "Обійми?"],
    words: ["Вибач", "Sorry", "Пробач", "Мир?", "Сумую", "Lo siento", "Przepraszam"],
    question: { text: "Миримося?", yes: "Миримося", no: "Ще ні", answer: "Дякую ❤" } },
  play: { label: "Запрошення пограти", ...base, scene: "arcade", tune: "party", theme: "neon", paper: "sky", seal: "blue", mark: "★", stamp: "🎮", effect: "games", hand: "Neucha", backdrop: "city", tap: "🎮",
    intro: "Тобі кинули виклик…", title: "Го грати?", sub: "Відкривай, якщо не боїшся програти.", postmark: "ВИКЛИК",
    name: "Гравцю №2", from: "гравця №1", sheet: "ready?", miss: "Почати рівень ✦",
    galaxyTitle: "Player 2, приєднуйся", morph: "Показати суперника ✦", caption: "Твій суперник", photoCaption: "гравець №1",
    letter: ["Йо!", "Запрошую тебе пограти. Відмови приймаються тільки в письмовому вигляді.", "Спершу розминка: пройди міні-гру нижче."],
    sign: "Чекаю в лобі 🎮", ps: "P.S. Хто програє — той купує смаколики.", cards: ["Без читів", "Без ображань", "З перекусом", "До ранку"],
    compliments: ["GG", "Легко!", "Ще катку?", "Го!"], words: ["GG", "Го грати", "Play", "Ready?", "Level up", "1 vs 1", "Win", "Ще катку"],
    invite: { game: "Назва гри", when: "Сьогодні о 20:00", where: "Онлайн" },
    game: { type: "catch", prize: "Розминку пройдено! Тепер у справжню гру 🎮" } },
};

// Усе, що прийшло ззовні, приводимо до дозволених значень і розумної довжини
function clean(raw) {
  const t = TEMPLATES[raw?.template] || TEMPLATES.pair, C = { ...t, ...raw, template: TEMPLATES[raw?.template] ? raw.template : "pair" };
  const text = (v, d, n) => (typeof v === "string" ? v : d).slice(0, n);
  const list = (v, d, count, n) => (Array.isArray(v) ? v : d).filter(x => typeof x === "string" && x.trim()).slice(0, count).map(x => x.slice(0, n));
  const one = (v, options, d) => options.includes(v) ? v : d;
  for (const k of ["intro", "title", "sub", "name", "from", "postmark", "sheet", "miss", "galaxyTitle", "morph", "caption", "photoCaption", "sign"]) C[k] = text(C[k], t[k], 90);
  C.ps = text(C.ps, t.ps, 300);
  C.letter = list(C.letter, t.letter, 30, 1000);
  C.cards = C.blocks?.cards === false ? [] : list(C.cards, t.cards, 8, 90);
  C.compliments = list(C.compliments, t.compliments, 30, 60); if (!C.compliments.length) C.compliments = ["❤"];
  C.words = list(C.words, t.words, 40, 30); if (!C.words.length) C.words = ["❤"];
  C.theme = one(C.theme, Object.keys(THEMES), t.theme);
  C.paper = one(C.paper, Object.keys(PAPERS), t.paper);
  C.seal = one(C.seal, Object.keys(SEALS), t.seal);
  C.mark = one(C.mark, MARKS, t.mark);
  C.stamp = one(C.stamp, STAMPS, t.stamp);
  C.effect = one(C.effect, Object.keys(EFFECTS), t.effect);
  C.hand = one(C.hand, HANDS, t.hand);
  C.serif = one(C.serif, SERIFS, t.serif);
  C.scene = one(C.scene, ["galaxy", "garden", "balloons", "cake", "tree", "arcade"], t.scene);
  C.tune = one(C.tune, Object.keys(TUNES), t.tune);
  C.size = one(C.size, Object.keys(SIZES), "m");
  C.music = typeof C.music === "string" && C.music.length < 2_800_000 && /^data:audio\/(mpeg|mp4|ogg|wav|webm|aac);base64,[A-Za-z0-9+/=]+$/.test(C.music) ? C.music : "";
  C.musicName = C.music ? String(C.musicName || "").slice(0, 80) : "";
  C.lined = C.lined === true;
  C.tap = text(C.tap, t.tap, 4) || "❤";
  for (const k of ["bg", "accent"]) C[k] = /^#[0-9a-f]{6}$/i.test(C[k]) ? C[k] : "";
  C.openAt = /^\d{4}-\d\d-\d\d$/.test(C.openAt) ? C.openAt : "";
  const picture = v => /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(v);
  C.gallery = (Array.isArray(C.gallery) ? C.gallery : []).filter(g => picture(g?.src)).slice(0, 4).map(g => ({ src: g.src, cap: text(g.cap, "", 40) }));
  const q = { ...t.question, ...C.question };
  C.question = { text: text(q.text, "", 120), yes: text(q.yes, "Так!", 24), no: text(q.no, "Ні", 24), answer: text(q.answer, "", 120) };
  C.backdrop = one(C.backdrop, ["none", "mountains", "sea", "city", "aurora", "forest", "clouds"], t.backdrop);
  C.bgPhoto = picture(C.bgPhoto) ? C.bgPhoto : "";
  C.dim = Math.min(85, Math.max(0, Number(C.dim) || 0));
  const gm = { ...t.game, ...C.game }, iv = { ...t.invite, ...C.invite };
  C.game = { type: one(gm.type, ["none", "catch", "memory", "xo", "puzzle"], "none"), prize: text(gm.prize, "", 120) };
  C.invite = { game: text(iv.game, "", 60), when: text(iv.when, "", 60), where: text(iv.where, "", 60) };
  C.blocks = Object.fromEntries(Object.keys(BLOCKS).map(k => [k, C.blocks?.[k] !== false]));
  C.since = /^\d{4}-\d\d-\d\d$/.test(C.since) ? C.since : "";
  C.photo = /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(C.photo) ? C.photo : "";
  C.lang = one(C.lang, ["uk", "en", "pl"], "uk");
  C.voice = typeof C.voice === "string" && C.voice.length < 900_000 && /^data:audio\/(mpeg|mp4|ogg|wav|webm|aac);base64,[A-Za-z0-9+/=]+$/.test(C.voice) ? C.voice : "";
  C.timeline = (Array.isArray(C.timeline) ? C.timeline : []).slice(0, 5)
    .map(x => ({ date: text(x?.date, "", 24), text: text(x?.text, "", 140), photo: picture(x?.photo) ? x.photo : "" })).filter(x => x.date || x.text || x.photo);
  C.openWhen = (Array.isArray(C.openWhen) ? C.openWhen : []).slice(0, 5)
    .map(x => ({ label: text(x?.label, "", 40), text: text(x?.text, "", 500) })).filter(x => x.label.trim() && x.text.trim());
  C.scratch = { label: text(C.scratch?.label, "", 60), text: text(C.scratch?.text, "", 120) };
  return C;
}

/* ---------- шифрування: ключ живе лише в посиланні, сервер бачить тільки шифр ---------- */
const b64 = bytes => {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
};
const unb64 = s => Uint8Array.from(atob(s.replaceAll("-", "+").replaceAll("_", "/")), c => c.charCodeAt(0));
const importKey = key => crypto.subtle.importKey("raw", unb64(key), "AES-GCM", false, ["encrypt", "decrypt"]);
const newKey = () => b64(crypto.getRandomValues(new Uint8Array(32)));
async function encrypt(letter, key) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await importKey(key), new TextEncoder().encode(JSON.stringify(letter))));
  const all = new Uint8Array(12 + body.length);
  all.set(iv); all.set(body, 12);
  return b64(all);
}
async function api(path, options) {
  const r = await fetch("/api/letters" + path, options);
  if (!r.ok) throw Object.assign(new Error("HTTP " + r.status), { status: r.status });
  return r.json();
}
async function decrypt(data, key) {
  const all = unb64(data);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: all.subarray(0, 12) }, await importKey(key), all.subarray(12));
  return JSON.parse(new TextDecoder().decode(plain));
}
async function loadLetter(id, key) {
  return decrypt((await api("/" + encodeURIComponent(id))).data, key);
}
