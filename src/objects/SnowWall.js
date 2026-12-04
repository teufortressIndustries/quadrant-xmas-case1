// Владелец: Участник 1. Снежная стена из кома. Мыши не проходят сквозь неё и грызут её,
// свечки её топят. Чем больше был ком, тем прочнее стена.
import { CONFIG } from '../config.js';

export class SnowWall extends Phaser.Physics.Arcade.Image {
  constructor(scene, x, y, size, texture = 'wall') {
    super(scene, x, y, texture);
    scene.add.existing(this);
    const build = CONFIG.build;
    const scale = build.structureBaseScale + size * build.structureScalePerSize;
    this.isWall = texture === 'wall';
    const extraWidth = this.isWall ? size * build.wallExtraWidthPerSize : 0;
    this.setScale(scale + extraWidth, scale);
    scene.physics.add.existing(this, true); // true — неподвижное тело; создаём после масштаба

    this.maxHp = size * build.wallHpPerSize;
    this.hp = this.maxHp;
    this.nextHitEffectAt = 0;
    this.shakeMs = 0;
  }

  damage(amount) {
    if (amount <= 0) return;
    this.hp -= amount;
    const health = Math.max(0, this.hp / this.maxHp);
    if (this.isWall) {
      this.showDamage(health);
    } else {
      this.setAlpha(0.4 + 0.6 * health);
    }
    if (this.hp <= 0) this.destroy();
  }

  showDamage(health) {
    const build = CONFIG.build;
    const shade = Math.round(Phaser.Math.Linear(build.wallMinTint, 255, health));
    this.setTint(Phaser.Display.Color.GetColor(shade, shade, shade));
    this.setAlpha(Phaser.Math.Linear(build.wallMinAlpha, 1, health));

    // Мышь грызёт стену каждый кадр, а снежинки вылетают отдельными пыхами.
    const now = this.scene.time.now;
    if (now < this.nextHitEffectAt) return;
    this.nextHitEffectAt = now + build.wallHitIntervalMs;
    this.shakeMs = build.wallShakeMs;
    this.scene.effects.puff(this.x, this.y, build.wallHitParticles);
  }

  update(dt) {
    if (this.shakeMs <= 0) return;
    const { wallShakeMs, wallShakeAngle, wallShakeCycles } = CONFIG.build;
    this.shakeMs = Math.max(0, this.shakeMs - dt * 1000);
    const remaining = this.shakeMs / wallShakeMs;
    const phase = (1 - remaining) * Math.PI * 2 * wallShakeCycles;
    this.setAngle(Math.sin(phase) * remaining * wallShakeAngle);
  }
}
