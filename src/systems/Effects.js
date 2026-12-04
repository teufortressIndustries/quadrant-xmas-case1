// Владелец: Участник 1. Визуальные эффекты: падающий снег, снежная пыль, всплывающие очки.
// Только картинка — на правила игры эффекты не влияют.
import { CONFIG } from '../config.js';

const RING_STROKE_WIDTH = 3;  // толщина линии расширяющегося кольца
const RING_END_SCALE = 2.2;   // во сколько раз кольцо растёт, пока тает
const RING_DURATION_MS = 350; // время жизни кольца (мс)
const RING_DEPTH = 8;         // выше слоя темноты (7), чтобы кольцо было видно в ночи
const SPRAY_PARTICLES = 2;    // сколько снежинок вылетает с одного бока при брызгах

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
      maxAliveParticles: CONFIG.particles.dustMaxAlive,
      emitting: false,
    }).setDepth(6);

    this.trailDust = scene.add.particles(0, 0, 'flake', {
      speed: 0,
      scale: CONFIG.trail.scale,
      alpha: { start: CONFIG.trail.alpha, end: 0 },
      lifespan: CONFIG.trail.lifeMs,
      maxAliveParticles: CONFIG.particles.trailMaxAlive,
      emitting: false,
    }).setDepth(-0.5); // выше снега (−1), ниже кома
  }

  puff(x, y, amount = 10) {
    this.dust.explode(amount, x, y);
  }

  // Одна снежная точка следа за катящимся комом.
  trail(x, y) {
    this.trailDust.emitParticleAt(x, y, 1);
  }

  // Лёгкие снежные брызги по бокам от быстро катящегося кома.
  spray(x, y) {
    this.dust.emitParticleAt(x, y, SPRAY_PARTICLES);
  }

  // Кольцо-вспышка вокруг кома (например, когда он дорос до постройки).
  ring(x, y, radius, color) {
    const circle = this.scene.add
      .circle(x, y, radius)
      .setStrokeStyle(RING_STROKE_WIDTH, color, 1)
      .setDepth(RING_DEPTH);
    this.scene.tweens.add({
      targets: circle,
      scale: RING_END_SCALE,
      alpha: 0,
      duration: RING_DURATION_MS,
      ease: 'Cubic.easeOut',
      onComplete: () => circle.destroy(),
    });
  }

  // Текст «+10» над мышью: всплывает и тает.
  floatText(x, y, text, color = '#f7dc6f') {
    const label = this.scene.add
      .text(x, y, text, { fontSize: '22px', fontStyle: 'bold', color, stroke: '#000000', strokeThickness: 4 })
      .setOrigin(0.5)
      .setDepth(9);
    this.scene.tweens.add({
      targets: label,
      y: y - 36,
      alpha: 0,
      duration: 900,
      ease: 'Cubic.easeIn', // сначала надпись видна чётко, тает только в конце
      onComplete: () => label.destroy(),
    });
  }
}
