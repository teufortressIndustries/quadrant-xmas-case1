// Владелец: Участник 2. Мышь из армии Мышиного короля: идёт к ёлке, на льду скользит.
import { CONFIG } from '../config.js';

export class Mouse extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture = 'mouse', stats = CONFIG.mouse) {
    super(scene, x, y, texture);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.stats = stats;
  }

  get radius() {
    return this.displayWidth / 2;
  }

  // Плавно поворачивает к цели. На льду сцепления мало, и мышь проскальзывает мимо.
  update(target, snowField, dt) {
    const direction = new Phaser.Math.Vector2(target.x - this.x, target.y - this.y).normalize();
    const grip = snowField.isIce(this.x, this.y) ? this.stats.iceGrip : this.stats.grip;
    const blend = 1 - Math.exp(-grip * dt);
    const velocity = this.body.velocity;
    this.setVelocity(
      Phaser.Math.Linear(velocity.x, direction.x * this.stats.speed, blend),
      Phaser.Math.Linear(velocity.y, direction.y * this.stats.speed, blend),
    );
  }

  // Удар силой `power` (размер кома). Возвращает true, если мышь побеждена.
  hit(power) {
    if (power < this.stats.toughness) {
      this.flash();
      return false;
    }
    this.destroy();
    return true;
  }

  // Мышь добежала до ёлки: укусила и пропала. Король ведёт себя иначе — см. MouseKing.
  onReachTree() {
    this.destroy();
  }

  flash() {
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(80, () => this.active && this.clearTint());
  }

  // TODO(2): быстрая мышь, мышь-толстяк, разные пути к ёлке.
}
