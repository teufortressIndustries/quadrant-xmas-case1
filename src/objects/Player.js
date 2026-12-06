import { CONFIG } from '../config.js';

const FRAMES_PER_DIRECTION = 5;

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'player8dir', 4 * FRAMES_PER_DIRECTION);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setScale(CONFIG.room.playerScale);
    this.body.updateFromGameObject();
    this.setCollideWorldBounds(true);

    this.facing = new Phaser.Math.Vector2(0, -1);
    this.keys = scene.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.walkRow = 4;
  }

  update(dt, snowField, stick) {
    const k = this.keys;
    const direction = new Phaser.Math.Vector2(
      (k.D.isDown || k.RIGHT.isDown) - (k.A.isDown || k.LEFT.isDown),
      (k.S.isDown || k.DOWN.isDown) - (k.W.isDown || k.UP.isDown),
    ).normalize();
    if (direction.lengthSq() === 0 && stick) direction.copy(stick);
    const hasInput = direction.lengthSq() > 0;
    if (hasInput) this.facing.copy(direction);

    const grip = snowField.isIce(this.x, this.y) ? CONFIG.player.iceGrip : CONFIG.player.grip;
    const blend = 1 - Math.exp(-grip * dt);
    const velocity = this.body.velocity;
    this.setVelocity(
      Phaser.Math.Linear(velocity.x, direction.x * CONFIG.player.speed, blend),
      Phaser.Math.Linear(velocity.y, direction.y * CONFIG.player.speed, blend),
    );
    this.updateWalkAnim(hasInput);
  }

  updateWalkAnim(hasInput) {
    const { x, y } = this.body.velocity;
    if (x * x + y * y > CONFIG.player.moveThreshold ** 2) {
      // Сектора считаются от направления вниз, чтобы номер совпал со строкой спрайтшита.
      const sector = Math.round(Math.atan2(x, y) / (Math.PI / 4));
      this.walkRow = Math.abs(sector);
      this.setFlipX(sector < 0 && this.walkRow < 4);
    }
    if (hasInput) {
      this.play('nutcracker-walk-' + this.walkRow, true);
    } else {
      if (this.anims.isPlaying) this.stop();
      this.setFrame(this.walkRow * FRAMES_PER_DIRECTION);
    }
  }

  isMoving() {
    return this.body.speed > CONFIG.player.moveThreshold;
  }

  frontPoint(distance) {
    return { x: this.x + this.facing.x * distance, y: this.y + this.facing.y * distance };
  }
}
