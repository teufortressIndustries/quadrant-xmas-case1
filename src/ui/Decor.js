// Владелец: Участник 3. Оформление экранов меню, комикса и результата: ночная гостиная, звёзды, огоньки и снег.
import { CONFIG } from '../config.js';

const PAGE_BG = 0x090b16;
const PAGE_BG_HEX = '#090b16';
const GARLAND_COLORS = [0xff4d4d, 0xffd34d, 0x4de088];
const PANEL = { fill: 0x090d1e, alpha: 0.86, gold: 0xf4c95d, edgeAlpha: 0.72, border: 1.5, radius: 10 };

export function addPanel(scene, x, y, width, height) {
  const panel = scene.add.graphics();
  panel.fillStyle(PANEL.fill, PANEL.alpha).fillRoundedRect(x, y, width, height, PANEL.radius);
  panel.lineStyle(PANEL.border, PANEL.gold, PANEL.edgeAlpha).strokeRoundedRect(x, y, width, height, PANEL.radius);
  return panel;
}

// Выключает сглаживание, чтобы пиксель-арт при увеличении оставался чётким.
export function setCrisp(scene, key) {
  if (scene.textures.exists(key)) {
    scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
}

export function addLivingRoomBg(scene, { darkness = 0.62, lights = true, shade = 0x090d22 } = {}) {
  setPageBackground();
  if (scene.textures.exists('room')) {
    setCrisp(scene, 'room');
    const bg = scene.add.image(CONFIG.width / 2, CONFIG.height / 2, 'room');
    bg.setScale(Math.max(CONFIG.width / bg.width, CONFIG.height / bg.height));
    drawBallroomProps(scene);
  } else {
    scene.add.graphics().fillGradientStyle(PAGE_BG, PAGE_BG, 0x1a2244, 0x1a2244, 1).fillRect(0, 0, CONFIG.width, CONFIG.height);
  }

  scene.add.graphics().fillStyle(shade, darkness).fillRect(0, 0, CONFIG.width, CONFIG.height);
  if (lights) addRoomLights(scene);
  drawEdgeFade(scene);
}

function drawBallroomProps(scene) {
  if (scene.textures.exists('rug')) {
    setCrisp(scene, 'rug');
    scene.add.image(263, 238, 'rug').setOrigin(0);
  }
  if (scene.textures.exists('clock')) {
    setCrisp(scene, 'clock');
    scene.add.sprite(666, 12, 'clock').setOrigin(0).play('clock-swing');
  }
  if (scene.textures.exists('fireplace')) {
    setCrisp(scene, 'fireplace');
    scene.add.sprite(CONFIG.fireplace.x, CONFIG.fireplace.y, 'fireplace').play('fireplace-burn');
  }
}

function addRoomLights(scene) {
  // Тёплый мерцающий свет камина (справа у стены) и лунный свет из арочных окон.
  const fx = CONFIG.fireplace.x;
  const fy = CONFIG.fireplace.y;
  const outer = scene.add.circle(fx, fy + 16, 145, 0xff7a22, 0.22).setBlendMode(Phaser.BlendModes.ADD);
  const inner = scene.add.circle(fx, fy + 8, 75, 0xffc44d, 0.26).setBlendMode(Phaser.BlendModes.ADD);
  scene.tweens.add({ targets: [outer, inner], scale: 1.07, duration: 750, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  scene.add.circle(480, 40, 140, 0x6ca8ff, 0.14).setBlendMode(Phaser.BlendModes.ADD);

  const bulbs = 12;
  const step = (710 - 245) / (bulbs - 1);
  for (let i = 0; i < bulbs; i++) {
    const color = GARLAND_COLORS[i % GARLAND_COLORS.length];
    const bulb = scene.add.circle(245 + i * step, 8 + (i % 2) * 5, 8, color, 0.35).setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({
      targets: bulb,
      alpha: 0.08,
      duration: Phaser.Math.Between(700, 1400),
      delay: Phaser.Math.Between(0, 1000),
      yoyo: true,
      repeat: -1,
    });
  }
}

export function addNightBackdrop(scene) {
  setPageBackground();
  scene.add.graphics().fillGradientStyle(PAGE_BG, PAGE_BG, 0x161b36, 0x161b36, 1).fillRect(0, 0, CONFIG.width, CONFIG.height);

  for (let i = 0; i < 55; i++) {
    const size = i % 3 === 0 ? 3 : 2;
    const star = scene.add.rectangle(
      Phaser.Math.Between(10, CONFIG.width - 10),
      Phaser.Math.Between(10, CONFIG.height - 10),
      size, size, 0xfdf3d0, Phaser.Math.FloatBetween(0.25, 0.85),
    );
    scene.tweens.add({
      targets: star,
      alpha: 0.1,
      duration: Phaser.Math.Between(900, 2200),
      delay: Phaser.Math.Between(0, 1500),
      yoyo: true,
      repeat: -1,
    });
  }
  drawEdgeFade(scene);
}

function setPageBackground() {
  document.documentElement.style.background = PAGE_BG_HEX;
  document.body.style.background = PAGE_BG_HEX;
}

function drawEdgeFade(scene) {
  const g = scene.add.graphics();
  const [w, h] = [CONFIG.width, CONFIG.height];
  // Левый и правый края плавно уходят в цвет фона страницы — на 16:9 нет резкой рамки.
  g.fillGradientStyle(PAGE_BG, PAGE_BG, PAGE_BG, PAGE_BG, 1, 0, 1, 0).fillRect(0, 0, 96, h);
  g.fillGradientStyle(PAGE_BG, PAGE_BG, PAGE_BG, PAGE_BG, 0, 1, 0, 1).fillRect(w - 96, 0, 96, h);
  g.fillGradientStyle(PAGE_BG, PAGE_BG, PAGE_BG, PAGE_BG, 0.75, 0.75, 0, 0).fillRect(0, 0, w, 40);
  g.fillGradientStyle(PAGE_BG, PAGE_BG, PAGE_BG, PAGE_BG, 0, 0, 0.85, 0.85).fillRect(0, h - 48, w, 48);
}

// Два слоя дают глубину: мелкий снег далеко, крупный — перед зрителем.
export function addFallingSnow(scene) {
  scene.add.particles(0, -10, 'flake', {
    x: { min: 0, max: CONFIG.width },
    speedY: { min: 30, max: 55 },
    speedX: { min: -12, max: 12 },
    scale: { min: 0.25, max: 0.5 },
    alpha: { start: 0.55, end: 0.1 },
    lifespan: 16000,
    frequency: 90,
    advance: 10000,
  });
  scene.add.particles(0, -10, 'flake', {
    x: { min: 0, max: CONFIG.width },
    speedY: { min: 80, max: 130 },
    speedX: { min: -30, max: 30 },
    scale: { min: 0.65, max: 1.1 },
    alpha: { start: 0.9, end: 0.35 },
    lifespan: 9000,
    frequency: 220,
    advance: 6000,
  }).setDepth(20);
}

// Мягкие золотые искорки вокруг ёлки для сказочной атмосферы.
export function addMagicSparks(scene, xMin = 80, xMax = 300) {
  scene.add.particles(0, 0, 'flake', {
    x: { min: xMin, max: xMax },
    y: { min: 260, max: 540 },
    tint: 0xf4c95d,
    speedY: { min: -25, max: -8 },
    speedX: { min: -10, max: 10 },
    scale: { start: 0.4, end: 0 },
    alpha: { start: 0.8, end: 0 },
    lifespan: 3400,
    frequency: 240,
    blendMode: 'ADD',
    advance: 3000,
  });
}
