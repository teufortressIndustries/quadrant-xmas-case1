// Владелец: Участник 1. Визуальные эффекты: падающий снег, снежная пыль, всплывающие очки.
// Только картинка — на правила игры эффекты не влияют.
import { CONFIG } from '../config.js';

export class Effects {
  constructor(scene) {
    this.scene = scene;

    // Снег, который всё время падает сверху на всю гостиную.
    scene.add.particles(0, -10, 'flake', {
      x: { min: 0, max: CONFIG.width },
      speedY: { min: 25, max: 60 },
      speedX: { min: -12, max: 12 },
      scale: { min: 0.2, max: 0.6 },
      alpha: { start: 0.5, end: 0.1 }, // снег над темнотой — не слишком яркий
      lifespan: 14000,
      frequency: 120,
    }).setDepth(8);

    // Снежная пыль — выключена, вспыхивает только по команде puff().
    this.dust = scene.add.particles(0, 0, 'flake', {
      speed: { min: 40, max: 160 },
      scale: { start: 0.8, end: 0 },
      lifespan: 450,
      emitting: false,
    }).setDepth(6);
  }

  puff(x, y, amount = 10) {
    this.dust.explode(amount, x, y);
  }

  // Текст «+10» над мышью: всплывает и тает.
  floatText(x, y, text, color = '#f7dc6f') {
    const label = this.scene.add
      .text(x, y, text, { fontSize: '18px', color, stroke: '#000000', strokeThickness: 3 })
      .setOrigin(0.5)
      .setDepth(9);
    this.scene.tweens.add({
      targets: label,
      y: y - 30,
      alpha: 0,
      duration: 700,
      onComplete: () => label.destroy(),
    });
  }
}
