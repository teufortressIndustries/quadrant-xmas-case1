// Владелец: Участник 3. Оформление экранов меню, комикса и результата: фото-фон с затемнением, снег и золотые искорки.
import { CONFIG } from '../config.js';

const PAGE_BG = 0x060911;
const PAGE_BG_HEX = '#060911';

// Если текстура imageKey загружена — ставим фото на весь экран с мягким затемнением; иначе ночной градиент.
export function addBackground(scene, imageKey, { animate = false, overlay = 'center' } = {}) {
  document.documentElement.style.background = PAGE_BG_HEX;
  document.body.style.background = PAGE_BG_HEX;

  if (!scene.textures.exists(imageKey)) {
    drawFallbackSky(scene);
    return null;
  }

  const bg = scene.add.image(CONFIG.width / 2, CONFIG.height / 2, imageKey);
  const scale = Math.max(CONFIG.width / bg.width, CONFIG.height / bg.height);
  bg.setScale(scale);

  if (animate) {
    scene.tweens.add({ targets: bg, scale: scale * 1.045, duration: 14000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  drawOverlay(scene, overlay);
  return bg;
}

function drawOverlay(scene, overlay) {
  const g = scene.add.graphics();
  if (overlay === 'right') {
    // Слева ёлка остаётся яркой, а справа — тёмная вуаль под заголовок и кнопки.
    g.fillGradientStyle(PAGE_BG, PAGE_BG, PAGE_BG, PAGE_BG, 0.08, 0.72, 0.15, 0.82);
  } else {
    g.fillStyle(PAGE_BG, 0.55);
  }
  g.fillRect(0, 0, CONFIG.width, CONFIG.height);
  drawEdgeFade(scene);
}

function drawEdgeFade(scene) {
  const g = scene.add.graphics();
  const [w, h] = [CONFIG.width, CONFIG.height];
  // Левый и правый края плавно уходят в цвет фона страницы — на 16:9 нет резкой рамки.
  g.fillGradientStyle(PAGE_BG, PAGE_BG, PAGE_BG, PAGE_BG, 1, 0, 1, 0).fillRect(0, 0, 96, h);
  g.fillGradientStyle(PAGE_BG, PAGE_BG, PAGE_BG, PAGE_BG, 0, 1, 0, 1).fillRect(w - 96, 0, 96, h);
  // Лёгкая виньетка сверху и снизу.
  g.fillGradientStyle(PAGE_BG, PAGE_BG, PAGE_BG, PAGE_BG, 0.75, 0.75, 0, 0).fillRect(0, 0, w, 44);
  g.fillGradientStyle(PAGE_BG, PAGE_BG, PAGE_BG, PAGE_BG, 0, 0, 0.85, 0.85).fillRect(0, h - 54, w, 54);
}

function drawFallbackSky(scene) {
  const sky = scene.add.graphics();
  sky.fillGradientStyle(0x070d24, 0x070d24, 0x26305e, 0x26305e, 1);
  sky.fillRect(0, 0, CONFIG.width, CONFIG.height);
  for (let i = 0; i < 60; i++) {
    const x = Phaser.Math.Between(0, CONFIG.width);
    const y = Phaser.Math.Between(0, CONFIG.height);
    scene.add.circle(x, y, Phaser.Math.FloatBetween(0.6, 1.6), 0xffffff, Phaser.Math.FloatBetween(0.25, 0.8));
  }
}

// Два слоя дают глубину: мелкий снег далеко, крупный — перед зрителем.
export function addFallingSnow(scene) {
  scene.add.particles(0, -10, 'flake', {
    x: { min: 0, max: CONFIG.width },
    speedY: { min: 30, max: 55 },
    speedX: { min: -12, max: 12 },
    scale: { min: 0.2, max: 0.45 },
    alpha: { start: 0.5, end: 0.1 },
    lifespan: 16000,
    frequency: 90,
    advance: 10000,
  });
  scene.add.particles(0, -10, 'flake', {
    x: { min: 0, max: CONFIG.width },
    speedY: { min: 80, max: 130 },
    speedX: { min: -30, max: 30 },
    scale: { min: 0.6, max: 1.1 },
    alpha: { start: 0.85, end: 0.3 },
    lifespan: 9000,
    frequency: 220,
    advance: 6000,
  }).setDepth(20);
}

// Мягкие золотые искорки вокруг ёлки слева для сказочной атмосферы.
export function addMagicSparks(scene) {
  scene.add.particles(0, 0, 'flake', {
    x: { min: 40, max: 380 },
    y: { min: 220, max: 580 },
    tint: 0xf4c95d,
    speedY: { min: -25, max: -8 },
    speedX: { min: -10, max: 10 },
    scale: { start: 0.35, end: 0 },
    alpha: { start: 0.75, end: 0 },
    lifespan: 3500,
    frequency: 260,
    blendMode: 'ADD',
    advance: 3000,
  });
}
