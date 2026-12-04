// Владелец: Участник 1. Щелкунчик: ходит и скользит по льду. Ком катится перед ним.
import { CONFIG } from '../config.js';

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'player');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setScale(CONFIG.room.playerScale);
    this.body.updateFromGameObject();
    this.setCollideWorldBounds(true);

    this.facing = new Phaser.Math.Vector2(0, -1); // куда смотрит — туда катится ком
    this.keys = scene.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
  }

  // stick — направление экранного джойстика (на телефоне); клавиатура важнее.
  update(dt, snowField, stick) {
    const k = this.keys;
    const direction = new Phaser.Math.Vector2(
      (k.D.isDown || k.RIGHT.isDown) - (k.A.isDown || k.LEFT.isDown),
      (k.S.isDown || k.DOWN.isDown) - (k.W.isDown || k.UP.isDown),
    ).normalize();
    if (direction.lengthSq() === 0 && stick) direction.copy(stick);
    if (direction.lengthSq() > 0) this.facing.copy(direction);

    // Скорость меняется не мгновенно, а плавно. На льду — очень медленно, поэтому герой скользит.
    const grip = snowField.isIce(this.x, this.y) ? CONFIG.player.iceGrip : CONFIG.player.grip;
    const blend = 1 - Math.exp(-grip * dt);
    const velocity = this.body.velocity;
    this.setVelocity(
      Phaser.Math.Linear(velocity.x, direction.x * CONFIG.player.speed, blend),
      Phaser.Math.Linear(velocity.y, direction.y * CONFIG.player.speed, blend),
    );
  }

  isMoving() {
    return this.body.speed > 20;
  }

  // Точка перед героем на расстоянии `distance` — там катится ком.
  frontPoint(distance) {
    return { x: this.x + this.facing.x * distance, y: this.y + this.facing.y * distance };
  }
}
