// Владелец: Участник 1. Снеговик — постройка из большого кома.
// Как стена, но ещё сам кидает снежки в ближайшую мышь.
import { CONFIG } from '../config.js';
import { SnowWall } from './SnowWall.js';

export class Snowman extends SnowWall {
  constructor(scene, x, y, size) {
    super(scene, x, y, size, 'snowman');
    this.cooldownMs = 0;
  }

  update(dt, mice) {
    this.cooldownMs -= dt * 1000;
    if (this.cooldownMs > 0) return;

    const target = this.scene.physics.closest(this, mice.getChildren());
    if (!target || Phaser.Math.Distance.BetweenPoints(this, target) > CONFIG.snowman.range) return;

    this.cooldownMs = CONFIG.snowman.cooldownMs;
    this.throwAt(target);
  }

  // Снежок летит к мыши короткой анимацией, попадание засчитывается в конце полёта.
  throwAt(target) {
    const scene = this.scene; // снеговик могут растопить, пока снежок в полёте
    const shot = scene.add.image(this.x, this.y, 'snowball').setScale(0.35);
    scene.tweens.add({
      targets: shot,
      x: target.x,
      y: target.y,
      duration: 250,
      onComplete: () => {
        shot.destroy();
        if (target.active && target.hit(CONFIG.snowman.shotPower)) {
          scene.addScore(target.stats.score, target.x, target.y);
        }
      },
    });
  }
}
