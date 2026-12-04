// Владелец: Участник 1. Снежная стена из кома. Мыши не проходят сквозь неё и грызут её,
// свечки её топят. Чем больше был ком, тем прочнее стена.
import { CONFIG } from '../config.js';

export class SnowWall extends Phaser.Physics.Arcade.Image {
  constructor(scene, x, y, size, texture = 'wall') {
    super(scene, x, y, texture);
    scene.add.existing(this);
    this.setScale(0.5 + size * 0.35);
    scene.physics.add.existing(this, true); // true — неподвижное тело; создаём после масштаба

    this.maxHp = size * CONFIG.build.wallHpPerSize;
    this.hp = this.maxHp;
  }

  damage(amount) {
    this.hp -= amount;
    this.setAlpha(0.4 + 0.6 * Math.max(0, this.hp / this.maxHp));
    if (this.hp <= 0) this.destroy();
  }

  // У стены своего поведения нет. Метод нужен, чтобы сцена обновляла все постройки одинаково.
  update() {}
}
