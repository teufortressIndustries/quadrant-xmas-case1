// Владелец: Участник 3. Шрифты интерфейса (OFL, Google Fonts): заголовки — Yeseva One, текст и кнопки — PT Serif.
// Запасные шрифты после запятой — на случай, если файл не загрузился.
export const TITLE_FONT = 'YesevaOne, Georgia, serif';
export const TEXT_FONT = 'PTSerif, Georgia, serif';
export const BUTTON_FONT = 'PTSerifBold, Georgia, serif';
// Рендерим текст в повышенном разрешении, чтобы он не мылился при растягивании на FullHD/Retina.
export const TEXT_RES = Math.max(2, Math.min(window.devicePixelRatio || 2, 3));

export function loadFonts(scene) {
  scene.load.font('YesevaOne', 'assets/fonts/YesevaOne-Regular.ttf', 'truetype');
  scene.load.font('PTSerif', 'assets/fonts/PTSerif-Regular.ttf', 'truetype');
  scene.load.font('PTSerifBold', 'assets/fonts/PTSerif-Bold.ttf', 'truetype');
}
