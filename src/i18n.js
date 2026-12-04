// Владелец: Участник 3. Тексты игры на трёх языках.
// TODO(3): попросить носителя проверить казахский перевод.

const TEXTS = {
  ru: {
    title: 'Щелкунчик: Полночь у ёлки',
    play: 'Играть',
    language: 'Язык: Русский',
    hintMove: 'WASD или стрелки — ходить',
    hintRoll: 'Катай ком по снегу — он растёт',
    hintKick: 'Клик мышью — толкнуть ком в сторону курсора',
    hintBuild: 'E — поставить ком стеной (большой ком станет снеговиком)',
    hintDefend: 'Мыши идут к ёлке! Свечки топят снег в лёд — по льду ком летит, как шар в боулинге',
    wave: 'Волна',
    boss: 'Мышиный король!',
    strike: 'СТРАЙК!',
    tree: 'Ёлка',
    score: 'Очки',
    win: 'Полночь! Ёлка спасена!',
    lose: 'Мыши добрались до ёлки...',
    best: 'Рекорд',
    again: 'Ещё раз',
    menu: 'В меню',
    paused: 'Пауза\n\nWASD / стрелки — ходить\nКлик — толкнуть ком\nE — построить стену / снеговика\nM — звук вкл/выкл\n\nEsc — продолжить\nR — заново',
    skip: 'Пропустить',
    tapToContinue: 'Клик — дальше',
    comic1: 'Рождественская ночь. Часы бьют полночь — в доме Штальбаумов все спят.',
    comic2: 'Из-под пола лезет армия Мышиного короля. Мыши идут к ёлке Мари!',
    comic3: 'Волшебство Дроссельмейера засыпало гостиную снегом — и Щелкунчик ожил!',
    newBest: 'Новый рекорд!',
    princeStory: 'Чары рассеялись: Щелкунчик снова стал прекрасным принцем и пригласил Мари в Кукольное королевство.',
    kick: 'Толкнуть',
    build: 'Построить',
    titleSmall: 'Щелкунчик',
    titleBig: 'Полночь у ёлки',
    pressEnter: 'Enter — начать',
    statTime: 'Время',
    statKills: 'Мышей сбито',
    statStrikes: 'Страйков',
    statBestCombo: 'Лучшая серия',
    sec: 'с',
  },
  kk: {
    title: 'Щелкунчик: Шырша жанындағы түн',
    play: 'Ойнау',
    language: 'Тіл: Қазақша',
    hintMove: 'WASD немесе бағыттар — жүру',
    hintRoll: 'Қар кесегін қармен домалат — ол үлкейеді',
    hintKick: 'Тінтуірді бас — кесекті курсорға қарай итер',
    hintBuild: 'E — кесектен қабырға қой (үлкен кесек аққалаға айналады)',
    hintDefend: 'Тышқандар шыршаға келе жатыр! Шамдар қарды мұзға айналдырады — мұзда кесек боулингтегідей зырлайды',
    wave: 'Толқын',
    boss: 'Тышқан патшасы!',
    strike: 'СТРАЙК!',
    tree: 'Шырша',
    score: 'Ұпай',
    win: 'Түн ортасы! Шырша аман!',
    lose: 'Тышқандар шыршаға жетті...',
    best: 'Рекорд',
    again: 'Қайта ойнау',
    menu: 'Мәзірге',
    paused: 'Үзіліс\n\nWASD / бағыттар — жүру\nБасу — кесекті итеру\nE — қабырға / аққала салу\nM — дыбыс қосу/өшіру\n\nEsc — жалғастыру\nR — қайта бастау',
    skip: 'Өткізіп жіберу',
    tapToContinue: 'Әрі қарай — басыңыз',
    comic1: 'Рождество түні. Сағат түн ортасын соқты — Штальбаумдардың үйінде бәрі ұйықтап жатыр.',
    comic2: 'Еден астынан Тышқан патшасының әскері шығып келеді. Олар Мариның шыршасына беттеді!',
    comic3: 'Дроссельмейердің сиқыры қонақ бөлмені қарға толтырды — Щелкунчик тірілді!',
    newBest: 'Жаңа рекорд!',
    princeStory: 'Сиқыр сейілді: Щелкунчик қайтадан сұлу ханзадаға айналып, Мариді Қуыршақтар патшалығына шақырды.',
    kick: 'Итеру',
    build: 'Салу',
    titleSmall: 'Щелкунчик',
    titleBig: 'Шырша жанындағы түн',
    pressEnter: 'Enter — бастау',
    statTime: 'Уақыт',
    statKills: 'Құлатылған тышқан',
    statStrikes: 'Страйк',
    statBestCombo: 'Үздік серия',
    sec: 'с',
  },
  en: {
    title: 'Nutcracker: Midnight by the Tree',
    play: 'Play',
    language: 'Language: English',
    hintMove: 'WASD or arrows — move',
    hintRoll: 'Roll the snowball over snow — it grows',
    hintKick: 'Click — kick the snowball toward the cursor',
    hintBuild: 'E — place the snowball as a wall (a big one becomes a snowman)',
    hintDefend: 'Mice are coming for the tree! Candles melt snow into ice — on ice the snowball flies like a bowling ball',
    wave: 'Wave',
    boss: 'The Mouse King!',
    strike: 'STRIKE!',
    tree: 'Tree',
    score: 'Score',
    win: 'Midnight! The tree is safe!',
    lose: 'The mice reached the tree...',
    best: 'Best',
    again: 'Play again',
    menu: 'Menu',
    paused: 'Paused\n\nWASD / arrows — move\nClick — kick snowball\nE — build wall / snowman\nM — mute / unmute\n\nEsc — resume\nR — restart',
    skip: 'Skip',
    tapToContinue: 'Click to continue',
    comic1: 'Christmas night. The clock strikes midnight — everyone in the Stahlbaum house is asleep.',
    comic2: "The Mouse King's army climbs out from under the floor. They're heading for Marie's tree!",
    comic3: "Drosselmeyer's magic covered the room with snow — and the Nutcracker came to life!",
    newBest: 'New record!',
    princeStory: 'The spell is broken: the Nutcracker became a handsome prince again and invited Marie to the Kingdom of Dolls.',
    kick: 'Kick',
    build: 'Build',
    titleSmall: 'The Nutcracker',
    titleBig: 'Midnight by the Tree',
    pressEnter: 'Press Enter to start',
    statTime: 'Time',
    statKills: 'Mice hit',
    statStrikes: 'Strikes',
    statBestCombo: 'Best combo',
    sec: 's',
  },
};

const LANGUAGES = Object.keys(TEXTS);
let current = localStorage.getItem('lang') || 'ru';

export function t(key) {
  return TEXTS[current][key] ?? key;
}

export function nextLanguage() {
  const index = LANGUAGES.indexOf(current);
  current = LANGUAGES[(index + 1) % LANGUAGES.length];
  localStorage.setItem('lang', current);
}

export function getLanguage() {
  return current;
}

export function setLanguage(lang) {
  current = lang;
  localStorage.setItem('lang', current);
}
