// Владелец: Участник 3. Тексты игры на трёх языках.
// TODO(3): попросить носителя проверить казахский перевод.

const TEXTS = {
  ru: {
    title: 'Щелкунчик: Снежная битва',
    play: 'Играть',
    language: 'Язык: Русский',
    hintMove: 'WASD или стрелки — ходить',
    hintScoop: 'Держи ПРОБЕЛ на снегу — лепишь снежок',
    hintThrow: 'Клик мышью — бросить снежок',
    hintDefend: 'Мыши идут к ёлке! Защити её!',
    wave: 'Волна',
    boss: 'Мышиный король!',
    tree: 'Ёлка',
    score: 'Очки',
    win: 'Победа! Ёлка спасена!',
    lose: 'Мыши добрались до ёлки...',
    best: 'Рекорд',
    again: 'Ещё раз',
    menu: 'В меню',
  },
  kk: {
    title: 'Щелкунчик: Қарлы шайқас',
    play: 'Ойнау',
    language: 'Тіл: Қазақша',
    hintMove: 'WASD немесе бағыттар — жүру',
    hintScoop: 'Қар үстінде ПРОБЕЛ пернесін басып тұр — қар кесек жасайсың',
    hintThrow: 'Тінтуірді бас — қар лақтыру',
    hintDefend: 'Тышқандар шыршаға келе жатыр! Оны қорға!',
    wave: 'Толқын',
    boss: 'Тышқан патшасы!',
    tree: 'Шырша',
    score: 'Ұпай',
    win: 'Жеңіс! Шырша аман!',
    lose: 'Тышқандар шыршаға жетті...',
    best: 'Рекорд',
    again: 'Қайта ойнау',
    menu: 'Мәзірге',
  },
  en: {
    title: 'Nutcracker: Snow Battle',
    play: 'Play',
    language: 'Language: English',
    hintMove: 'WASD or arrows — move',
    hintScoop: 'Hold SPACE on snow — make a snowball',
    hintThrow: 'Click — throw the snowball',
    hintDefend: 'Mice are coming for the tree! Defend it!',
    wave: 'Wave',
    boss: 'The Mouse King!',
    tree: 'Tree',
    score: 'Score',
    win: 'Victory! The tree is safe!',
    lose: 'The mice reached the tree...',
    best: 'Best',
    again: 'Play again',
    menu: 'Menu',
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
