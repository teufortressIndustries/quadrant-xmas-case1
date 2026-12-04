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
    paused: 'Пауза\nEsc — продолжить, R — заново',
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
    paused: 'Үзіліс\nEsc — жалғастыру, R — қайта бастау',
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
    paused: 'Paused\nEsc — resume, R — restart',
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
