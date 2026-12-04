// Владелец: Участник 2. Мышь из армии Мышиного короля: идёт к ёлке.
import { CONFIG } from '../config.js';

export class Mouse extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture = 'mouse', stats = CONFIG.mouse) {
    super(scene, x, y, texture);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.stats = stats;
    this.hp = stats.hp;
  }

  update(target) {
    this.scene.physics.moveToObject(this, target, this.stats.speed);
  }

  // Получить урон. Возвращает true, если мышь побеждена.
  hit(damage) {
    this.hp -= damage;
    if (this.hp <= 0) {
      this.destroy();
      return true;
    }
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(80, () => this.active && this.clearTint());
    return false;
  }

  // TODO(2): мыши обходят ёлку по кругу, а не идут строго по прямой.
}
