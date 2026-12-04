// Владелец: Участник 1. Ночное освещение: гостиная в темноте, светят ёлка, камин, герой и свечки мышей.
// Только картинка — на правила игры свет не влияет.
import { CONFIG } from '../config.js';

const LIGHT_SIZE = 256; // размер текстуры одного пятна света

export class Lighting {
  constructor(scene) {
    makeLightTexture(scene);
    // «Штамп» — круглое пятно, которым рисуем каждый источник света. На экран сам не выводится.
    this.stamp = scene.make.image({ key: 'light', add: false });

    // Темнота — полупрозрачный слой поверх уровня. Свет «стирает» в нём мягкие дырки.
    this.darkness = scene.add.renderTexture(0, 0, CONFIG.width, CONFIG.height).setOrigin(0).setDepth(7);

    // Отблески огня — полупрозрачные цветные пятна поверх темноты: снег рядом с огнём тёплый.
    this.glow = scene.add.renderTexture(0, 0, CONFIG.width, CONFIG.height).setOrigin(0).setDepth(7);
    this.glow.setAlpha(CONFIG.light.glowAlpha);
  }

  // lights — список { x, y, radius, color }. Без color — просто светлое пятно, без цветного отблеска.
  update(lights) {
    this.darkness.clear().fill(CONFIG.light.nightColor, CONFIG.light.darkness);
    this.glow.clear();

    lights.forEach((light) => {
      this.stamp.setPosition(light.x, light.y).setScale((light.radius * 2) / LIGHT_SIZE);
      this.darkness.erase(this.stamp);
      if (light.color === undefined) return;
      this.stamp.setTint(light.color);
      this.glow.draw(this.stamp);
      this.stamp.clearTint();
    });
  }
}

// Белый круг, который плавно становится прозрачным к краям.
// В центре не совсем непрозрачный: даже под лампой остаётся немного ночи.
function makeLightTexture(scene) {
  if (scene.textures.exists('light')) return;

  const texture = scene.textures.createCanvas('light', LIGHT_SIZE, LIGHT_SIZE);
  const ctx = texture.getContext();
  const half = LIGHT_SIZE / 2;
  const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
  gradient.addColorStop(0.45, 'rgba(255, 255, 255, 0.55)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, LIGHT_SIZE, LIGHT_SIZE);
  texture.refresh();
}
