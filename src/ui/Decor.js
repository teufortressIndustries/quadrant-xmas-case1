// Владелец: Участник 3. Оформление экранов меню, комикса и результата: ночная сцена, терриконы, сугробы и снег.
import { CONFIG } from '../config.js';

const COLORS = {
  skyTop: 0x070d24,
  skyBottom: 0x26305e,
  moon: 0xfdf3d0,
  crater: 0xe9dcb0,
  skyline: 0x141b3a,
  window: 0xf7d774,
  snowShadow: 0xb9c6dd,
  snow: 0xe8eef7,
};

const HOUSES = [
  { x: 300, w: 44, h: 50 },
  { x: 350, w: 36, h: 70 },
  { x: 392, w: 50, h: 44 },
  { x: 448, w: 40, h: 62 },
  { x: 494, w: 46, h: 52 },
  { x: 770, w: 42, h: 58 },
  { x: 818, w: 50, h: 46 },
];

// Если Участник 4 загрузил картинку с ключом imageKey — ставим её, иначе рисуем ночную иллюстрацию.
export function addBackground(scene, imageKey) {
  if (scene.textures.exists(imageKey)) {
    return scene.add.image(0, 0, imageKey).setOrigin(0).setDisplaySize(CONFIG.width, CONFIG.height);
  }
  drawSky(scene);
  addStars(scene);
  drawMoon(scene);
  drawSkyline(scene);
  drawSnowHills(scene);
  return null;
}

function drawSky(scene) {
  const sky = scene.add.graphics();
  sky.fillGradientStyle(COLORS.skyTop, COLORS.skyTop, COLORS.skyBottom, COLORS.skyBottom, 1);
  sky.fillRect(0, 0, CONFIG.width, CONFIG.height);
}

function addStars(scene) {
  for (let i = 0; i < 70; i++) {
    const x = Phaser.Math.Between(0, CONFIG.width);
    const y = Phaser.Math.Between(0, 380);
    const star = scene.add.circle(x, y, Phaser.Math.FloatBetween(0.6, 1.8), 0xffffff, Phaser.Math.FloatBetween(0.3, 0.9));
    // Случайные длительности — звёзды мерцают не в такт.
    scene.tweens.add({
      targets: star,
      alpha: 0.1,
      duration: Phaser.Math.Between(900, 2600),
      delay: Phaser.Math.Between(0, 2000),
      yoyo: true,
      repeat: -1,
    });
  }
}

function drawMoon(scene) {
  const g = scene.add.graphics();
  const [mx, my] = [790, 120];
  const halos = [{ r: 130, a: 0.04 }, { r: 100, a: 0.06 }, { r: 78, a: 0.08 }, { r: 62, a: 0.12 }];
  halos.forEach((h) => g.fillStyle(COLORS.moon, h.a).fillCircle(mx, my, h.r));
  g.fillStyle(COLORS.moon, 1).fillCircle(mx, my, 48);
  g.fillStyle(COLORS.crater, 0.65);
  g.fillCircle(mx - 14, my - 10, 8).fillCircle(mx + 12, my + 8, 5).fillCircle(mx - 4, my + 16, 6);
}

function drawSkyline(scene) {
  const g = scene.add.graphics();
  const y = 500;
  g.fillStyle(COLORS.skyline, 1);
  // Пасхалка: терриконы Караганды на горизонте.
  g.fillPoints([{ x: 40, y }, { x: 150, y: 395 }, { x: 185, y: 395 }, { x: 300, y }], true);
  g.fillPoints([{ x: 560, y }, { x: 640, y: 430 }, { x: 665, y: 430 }, { x: 760, y }], true);
  HOUSES.forEach((h) => drawHouse(g, h, y));
}

function drawHouse(g, h, horizonY) {
  const top = horizonY - h.h;
  g.fillStyle(COLORS.skyline, 1).fillRect(h.x, top, h.w, h.h);
  g.fillTriangle(h.x - 3, top, h.x + h.w / 2, top - 18, h.x + h.w + 3, top);
  g.fillStyle(COLORS.window, 0.85).fillRect(h.x + 8, top + 12, 6, 8);
  if (h.w >= 44) g.fillRect(h.x + h.w - 14, top + 12, 6, 8);
}

function drawSnowHills(scene) {
  const g = scene.add.graphics();
  g.fillStyle(COLORS.snowShadow, 1).fillPoints(hillPoints(520, 1), true);
  g.fillStyle(COLORS.snow, 1).fillPoints(hillPoints(565, 0), true);
}

function hillPoints(base, phase) {
  const points = [];
  for (let x = 0; x <= CONFIG.width; x += 16) {
    const y = base + Math.sin(x * 0.012 + phase) * 14 + Math.sin(x * 0.031) * 6;
    points.push({ x, y });
  }
  points.push({ x: CONFIG.width, y: CONFIG.height }, { x: 0, y: CONFIG.height });
  return points;
}

// Два слоя дают глубину: мелкий снег далеко, крупный — перед зрителем.
export function addFallingSnow(scene) {
  scene.add.particles(0, -10, 'flake', {
    x: { min: 0, max: CONFIG.width },
    speedY: { min: 30, max: 55 },
    speedX: { min: -12, max: 12 },
    scale: { min: 0.2, max: 0.45 },
    alpha: { start: 0.6, end: 0.1 },
    lifespan: 16000,
    frequency: 90,
    advance: 10000,
  });
  scene.add.particles(0, -10, 'flake', {
    x: { min: 0, max: CONFIG.width },
    speedY: { min: 80, max: 130 },
    speedX: { min: -30, max: 30 },
    scale: { min: 0.6, max: 1.1 },
    alpha: { start: 0.95, end: 0.4 },
    lifespan: 9000,
    frequency: 220,
    advance: 6000,
  }).setDepth(20);
}
