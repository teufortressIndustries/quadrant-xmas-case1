// Владелец: Участник 1. Щелкунчик: ходит, лепит снежок из сугроба под ногами.
import { CONFIG } from '../config.js';

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'player');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setCollideWorldBounds(true);

    this.charge = 0; // размер снежка в руках
    this.keys = scene.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE');
  }

  update(dt, snowField) {
    const k = this.keys;
    const direction = new Phaser.Math.Vector2(
      (k.D.isDown || k.RIGHT.isDown) - (k.A.isDown || k.LEFT.isDown),
      (k.S.isDown || k.DOWN.isDown) - (k.W.isDown || k.UP.isDown),
    ).normalize();

    const scooping = k.SPACE.isDown;
    const speed = CONFIG.player.speed * (scooping ? CONFIG.player.scoopSpeedFactor : 1);
    this.setVelocity(direction.x * speed, direction.y * speed);

    if (scooping && this.charge < CONFIG.snow.maxCharge) {
      const wanted = CONFIG.snow.scoopPerSecond * dt;
      this.charge += snowField.take(this.x, this.y, wanted);
      this.charge = Math.min(this.charge, CONFIG.snow.maxCharge);
    }
  }

  // Отдаёт снежок для броска. Если снега слишком мало — возвращает 0.
  takeSnowball() {
    if (this.charge < CONFIG.snowball.minSize) return 0;

    const size = this.charge;
    this.charge = 0;
    return size;
  }

  // TODO(1): катать большой снежок перед собой и ставить его как стену.
}
