// Владелец: Участник 1. Снеговик — постройка из большого кома.
// Как стена, но ещё сам кидает снежки в ближайшую мышь.
import { CONFIG } from '../config.js';
import { SnowWall } from './SnowWall.js';

const SHOT_DEPTH = 5; // снежок летит над спрайтами, под снежной пылью и темнотой

export class Snowman extends SnowWall {
  constructor(scene, x, y, size) {
    super(scene, x, y, size, 'snowman');
    this.cooldownMs = 0;
    const { range, rangePerSize, cooldownMs, cooldownPerSize } = CONFIG.snowman;
    const extraSize = Math.max(0, size - CONFIG.build.snowmanMinSize);
    this.shotRange = range + extraSize * rangePerSize;
    this.shotIntervalMs = cooldownMs / (1 + extraSize * cooldownPerSize);
    this.baseScale = this.scaleX;
    // Смещаем точку опоры к основанию, чтобы снеговик качался «от ног», как растения в PvZ.
    this.setOrigin(0.5, 0.9);
    this.y += this.displayHeight * 0.4;
    this.body.updateFromGameObject();
    this.idleTime = Math.random() * Math.PI * 2;
    this.throwKick = 0;
  }

  update(dt, mice) {
    this.animateIdle(dt);
    this.cooldownMs -= dt * 1000;
    if (this.cooldownMs > 0) return;

    const target = this.scene.physics.closest(this, mice.getChildren());
    if (!target || Phaser.Math.Distance.BetweenPoints(this, target) > this.shotRange) return;

    this.cooldownMs = this.shotIntervalMs;
    this.throwAt(target);
  }

  // Покачивание влево-вправо и двойное «подпрыгивание» за цикл, как в PvZ, плюс рывок при броске.
  animateIdle(dt) {
    const { idleSpeed, idleTilt, idleSquash } = CONFIG.snowman;
    this.idleTime += dt * idleSpeed;
    this.throwKick = Math.max(0, this.throwKick - dt * 5);
    const sway = Math.sin(this.idleTime);
    const bounce = Math.sin(this.idleTime * 2) * idleSquash - this.throwKick * 0.12;
    this.angle = sway * idleTilt;
    this.setScale(this.baseScale * (1 - bounce), this.baseScale * (1 + bounce));
  }

  // Снежок летит к мыши короткой анимацией, попадание засчитывается в конце полёта.
  throwAt(target) {
    this.throwKick = 1;
    const scene = this.scene; // снеговик могут растопить, пока снежок в полёте
    const shot = scene.add.image(this.x, this.y - this.displayHeight * 0.45, 'snowball')
      .setScale(0.35).setDepth(SHOT_DEPTH);
    scene.tweens.add({
      targets: shot,
      x: target.x,
      y: target.y,
      duration: 250,
      onComplete: () => {
        shot.destroy();
        if (target.active && target.hit(CONFIG.snowman.shotPower)) {
          scene.addScore(target.stats.score, target.x, target.y);
          scene.stats.kills++;
        }
      },
    });
  }
}
