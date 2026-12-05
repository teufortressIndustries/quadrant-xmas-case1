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
    this.baseArt = this.texture.key;
    this.hpStage = 'full';
    // Снеговик пружинит от основания, а центр тела остаётся на месте кома.
    this.setOrigin(0.5, 0.9);
    this.y += this.height * 0.4;
    this.body.updateFromGameObject();
    this.play(`${this.baseArt}-idle`);
  }

  damage(amount) {
    super.damage(amount);
    if (!this.active) return;

    const ratio = this.hp / this.maxHp;
    const stage = ratio < 0.25 ? 'broken' : ratio <= 0.5 ? 'half' : 'full';
    if (stage === this.hpStage) return;

    this.hpStage = stage;
    this.anims.stop();
    this.setTexture(stage === 'broken' ? 'snowman-broken' : 'snowman-half');
    this.setOrigin(0.5, 0.9).setAlpha(1);
    this.squash();
    this.scene.effects?.puff(this.x, this.y, 4);
  }

  update(dt, mice) {
    this.cooldownMs -= dt * 1000;
    if (this.cooldownMs > 0) return;

    const target = this.scene.physics.closest(this, mice.getChildren());
    if (!target || Phaser.Math.Distance.BetweenPoints(this, target) > this.shotRange) return;

    this.cooldownMs = this.shotIntervalMs;
    this.throwAt(target);
  }

  // Снежок летит к мыши короткой анимацией, попадание засчитывается в конце полёта.
  throwAt(target) {
    this.setFlipX(target.x < this.x);
    if (this.hpStage === 'full') {
      this.play(`${this.baseArt}-throw`);
      this.anims.chain(`${this.baseArt}-idle`);
    }
    this.squash();
    const scene = this.scene; // снеговик могут растопить, пока снежок в полёте
    const handX = this.x + this.width * (this.flipX ? -0.41 : 0.41);
    const shot = scene.add.image(handX, this.y - this.height * 0.45, 'snowball')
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
