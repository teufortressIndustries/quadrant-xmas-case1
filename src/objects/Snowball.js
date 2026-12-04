// Владелец: Участник 1. Брошенный снежок. Чем больше снега — тем крупнее и сильнее.
import { CONFIG } from '../config.js';

export class Snowball extends Phaser.Physics.Arcade.Image {
  constructor(scene, x, y, size) {
    super(scene, x, y, 'snowball');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.damage = Math.ceil(size);
    this.pierce = size >= CONFIG.snowball.pierceSize;
    this.setScale(0.6 + size * 0.6);
  }

  launch(targetX, targetY) {
    this.scene.physics.moveTo(this, targetX, targetY, CONFIG.snowball.speed);
    this.scene.time.delayedCall(CONFIG.snowball.lifetimeMs, () => {
      if (this.active) this.destroy();
    });
  }
}
