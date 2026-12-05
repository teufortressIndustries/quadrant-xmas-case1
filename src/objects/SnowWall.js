// Владелец: Участник 1. Снежная стена из кома. Мыши не проходят сквозь неё и грызут её,
// свечки её топят. Чем больше был ком, тем прочнее стена.
import { CONFIG } from '../config.js';

const STRUCTURE_SCALE = {
  base: 0.5,
  perSize: 0.35,
  wallExtraWidthPerSize: 0.35,
};

const WALL_DAMAGE = {
  minAlpha: 0.78,
  minTint: 0x88, // минимальная яркость каждого канала серого оттенка
  hitIntervalMs: 220,
  hitParticles: 5,
  shakeMs: 120,
  shakeAngle: 7,
  shakeCycles: 2,
};

export class SnowWall extends Phaser.Physics.Arcade.Image {
  // sideways — ком сбоку от ёлки: стена встаёт вертикально, поперёк пути мышей.
  constructor(scene, x, y, size, texture = 'wall', sideways = false) {
    super(scene, x, y, texture);
    scene.add.existing(this);
    const scale = STRUCTURE_SCALE.base + size * STRUCTURE_SCALE.perSize;
    this.isWall = texture === 'wall';
    const extraWidth = this.isWall ? size * STRUCTURE_SCALE.wallExtraWidthPerSize : 0;
    this.setScale(scale + extraWidth, scale);
    this.baseAngle = this.isWall && sideways ? 90 : 0;
    this.setAngle(this.baseAngle);
    scene.physics.add.existing(this, true); // true — неподвижное тело; создаём после масштаба
    // Тело физики не поворачивается вместе с картинкой — для вертикальной стены меняем ширину и высоту местами.
    if (this.baseAngle) this.body.setSize(this.displayHeight, this.displayWidth);

    this.maxHp = size * CONFIG.build.wallHpPerSize;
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
    this.setAngle(this.baseAngle + Math.sin(phase) * remaining * shakeAngle);
  }
}
