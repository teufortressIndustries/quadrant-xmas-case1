// Владелец: Участник 3. Оформление экранов меню, комикса и результата: ночной фон и падающий снег.
import { CONFIG } from '../config.js';

// Если Участник 4 загрузил картинку с ключом imageKey — ставим её, иначе рисуем ночной градиент.
export function addBackground(scene, imageKey) {
  if (scene.textures.exists(imageKey)) {
    return scene.add.image(0, 0, imageKey).setOrigin(0).setDisplaySize(CONFIG.width, CONFIG.height);
  }
  const sky = scene.add.graphics();
  sky.fillGradientStyle(0x0b1a3a, 0x0b1a3a, 0x3b1d4a, 0x3b1d4a, 1);
  sky.fillRect(0, 0, CONFIG.width, CONFIG.height);
  return sky;
}

// advance — снег уже лежит на всём экране в момент открытия, а не начинает падать сверху.
export function addFallingSnow(scene) {
  return scene.add.particles(0, -10, 'flake', {
    x: { min: 0, max: CONFIG.width },
    speedY: { min: 55, max: 100 },
    speedX: { min: -15, max: 15 },
    scale: { min: 0.3, max: 0.8 },
    alpha: { start: 0.9, end: 0.2 },
    lifespan: 12000,
    frequency: 80,
    advance: 8000,
  });
}
