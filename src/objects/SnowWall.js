// Владелец: Участник 1. Снежная стена из кома. Мыши не проходят сквозь неё и грызут её,
// свечки её топят. Чем больше был ком, тем прочнее стена.
import { CONFIG } from '../config.js';

const WALL_DAMAGE = {
  minAlpha: 0.78,
  minTint: 0x88, // минимальная яркость каждого канала серого оттенка
  hitIntervalMs: 220,
  hitParticles: 5,
  shakeMs: 120,
  shakeAngle: 7,
  shakeCycles: 2,
};

export class SnowWall extends Phaser.Physics.Arcade.Sprite {
  // sideways — ком сбоку от ёлки: стена встаёт вертикально, поперёк пути мышей.
  constructor(scene, x, y, size, texture = 'wall', sideways = false) {
    const { art } = CONFIG.structures[texture].find(({ minSize }) => size >= minSize);
    const key = sideways ? `${art}-vertical` : art;
    super(scene, x, y, key, texture === 'snowman' ? 0 : undefined);
    scene.add.existing(this);
    this.isWall = texture === 'wall';
    scene.physics.add.existing(this, true);
    this.squash();

    this.maxHp = size * CONFIG.build.wallHpPerSize;
    this.hp = this.maxHp;
    this.nextHitEffectAt = 0;
    this.shakeMs = 0;
  }

  preUpdate(time, delta) {
    if (this.scene.paused || this.scene.frozenMs > 0) return;
    super.preUpdate(time, delta);
  }

  // Пружинка меняет только картинку, неподвижное тело остаётся на месте.
  squash() {
    this.squashTween?.stop();
    this.squashTween = this.scene.tweens.add({
      targets: this,
      scaleX: { from: 1.12, to: 1 },
      scaleY: { from: 0.88, to: 1 },
      duration: CONFIG.structures.squashMs,
      ease: 'Quad.out',
    });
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
    const shade = Math.round(Phaser.Math.Linear(WALL_DAMAGE.minTint, 255, health));
    this.setTint(Phaser.Display.Color.GetColor(shade, shade, shade));
    this.setAlpha(Phaser.Math.Linear(WALL_DAMAGE.minAlpha, 1, health));

    // Мышь грызёт стену каждый кадр, а снежинки вылетают отдельными пыхами.
    const now = this.scene.time.now;
    if (now < this.nextHitEffectAt) return;
    this.nextHitEffectAt = now + WALL_DAMAGE.hitIntervalMs;
    this.shakeMs = WALL_DAMAGE.shakeMs;
    this.scene.effects.puff(this.x, this.y, WALL_DAMAGE.hitParticles);
  }

  update(dt) {
    if (this.shakeMs <= 0) return;
    const { shakeMs, shakeAngle, shakeCycles } = WALL_DAMAGE;
    this.shakeMs = Math.max(0, this.shakeMs - dt * 1000);
    const remaining = this.shakeMs / shakeMs;
    const phase = (1 - remaining) * Math.PI * 2 * shakeCycles;
    this.setAngle(Math.sin(phase) * remaining * shakeAngle);
  }
}
