// Владелец: Участник 1. Щелкунчик: ходит и скользит по льду. Ком катится перед ним.
import { CONFIG } from '../config.js';

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'playerWalk', 12);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.baseScale = CONFIG.room.playerScale;
    this.setScale(this.baseScale);
    this.body.updateFromGameObject();
    this.setCollideWorldBounds(true);

    this.facing = new Phaser.Math.Vector2(0, -1); // куда смотрит — туда катится ком
    this.keys = scene.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.walkTime = 0;
    this.idleFrame = 12;
  }

  // stick — направление экранного джойстика (на телефоне); клавиатура важнее.
  update(dt, snowField, stick) {
    const k = this.keys;
    const direction = new Phaser.Math.Vector2(
      (k.D.isDown || k.RIGHT.isDown) - (k.A.isDown || k.LEFT.isDown),
      (k.S.isDown || k.DOWN.isDown) - (k.W.isDown || k.UP.isDown),
    ).normalize();
    if (direction.lengthSq() === 0 && stick) direction.copy(stick);
    const hasInput = direction.lengthSq() > 0;
    if (hasInput) this.facing.copy(direction);

    // Скорость меняется не мгновенно, а плавно. На льду — очень медленно, поэтому герой скользит.
    const grip = snowField.isIce(this.x, this.y) ? CONFIG.player.iceGrip : CONFIG.player.grip;
    const blend = 1 - Math.exp(-grip * dt);
    const velocity = this.body.velocity;
    this.setVelocity(
      Phaser.Math.Linear(velocity.x, direction.x * CONFIG.player.speed, blend),
      Phaser.Math.Linear(velocity.y, direction.y * CONFIG.player.speed, blend),
    );
    this.updateWalkAnim(dt, hasInput);
  }

  // Плавное покачивание и лёгкие «подпрыгивания» в такт шагам (зависит от скорости).
  // На льду без нажатия герой скользит стоя — выравнивается обратно.
  updateWalkAnim(dt, hasInput) {
    const direction = this.getFacingDirection();
    const idleFrame = { down: 0, left: 4, right: 8, up: 12 }[direction];
    const speedRatio = Math.min(1, this.body.speed / CONFIG.player.speed);
    if (hasInput && speedRatio > 0.05) {
      const animation = `player-walk-${direction}`;
      if (this.anims.currentAnim?.key !== animation) this.play(animation);
      this.idleFrame = null;
      const { walkSpeed, walkBob, walkTilt } = CONFIG.player;
      this.walkTime += dt * walkSpeed * (0.4 + 0.6 * speedRatio);
      const wave = Math.sin(this.walkTime);
      const bob = Math.abs(wave) * walkBob * speedRatio;
      this.setScale(this.baseScale * (1 - bob), this.baseScale * (1 + bob));
      this.angle = wave * walkTilt * speedRatio;
      return;
    }

    if (this.anims.isPlaying || this.idleFrame !== idleFrame) {
      this.anims.stop();
      this.setTexture('playerWalk', idleFrame);
      this.idleFrame = idleFrame;
    }

    const settle = 1 - Math.exp(-12 * dt);
    this.setScale(
      Phaser.Math.Linear(this.scaleX, this.baseScale, settle),
      Phaser.Math.Linear(this.scaleY, this.baseScale, settle),
    );
    this.angle = Phaser.Math.Linear(this.angle, 0, settle);
  }

  getFacingDirection() {
    if (Math.abs(this.facing.x) > Math.abs(this.facing.y)) return this.facing.x < 0 ? 'left' : 'right';
    return this.facing.y < 0 ? 'up' : 'down';
  }

  isMoving() {
    return this.body.speed > 20;
  }

  // Точка перед героем на расстоянии `distance` — там катится ком.
  frontPoint(distance) {
    return { x: this.x + this.facing.x * distance, y: this.y + this.facing.y * distance };
  }
}
