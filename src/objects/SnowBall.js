// Владелец: Участник 1. Снежный ком — главный предмет игры.
// Пока Щелкунчик катит ком по снегу, ком собирает снег и растёт.
// После удара ком катится сам: по снегу быстро тормозит, по льду летит далеко.
import { CONFIG } from '../config.js';

const PIXELS_PER_SIZE = 10; // радиус кома в пикселях при размере 1
const TEXTURE_RADIUS = 16;  // радиус картинки 'snowball'

export class SnowBall extends Phaser.GameObjects.Image {
  constructor(scene, x, y) {
    super(scene, x, y, 'snowball');
    scene.add.existing(this);

    this.size = CONFIG.ball.minSize;
    this.velocity = new Phaser.Math.Vector2(0, 0);
    this.rolling = false; // false — ком у Щелкунчика, true — катится сам после удара
    this.kills = 0;       // сколько мышей сбил одним ударом (для «Страйка»)
    this.trailElapsedMs = 0; // сколько прошло с последней точки следа
    this.applySize();
  }

  get radius() {
    return this.size * PIXELS_PER_SIZE;
  }

  applySize() {
    this.setScale(this.radius / TEXTURE_RADIUS);
  }

  // Ком у Щелкунчика: держится перед ним и растёт, пока герой идёт.
  followPlayer(player, dt, snowField) {
    const point = player.frontPoint(player.displayHeight / 2 + this.radius);
    this.moveTo(point.x, point.y);
    if (player.isMoving()) this.gather(dt, snowField);
  }

  // Двигает ком и поворачивает картинку: за один оборот ком проходит длину своей окружности.
  moveTo(x, y) {
    const distance = Phaser.Math.Distance.Between(this.x, this.y, x, y);
    this.rotation += distance / this.radius;
    this.setPosition(x, y);
  }

  // Собирает снег под собой. На голом полу подтаивает, на льду не меняется.
  gather(dt, snowField) {
    if (snowField.isIce(this.x, this.y)) return;

    const taken = snowField.take(this.x, this.y, CONFIG.ball.growPerSecond * dt);
    if (taken > 0) {
      this.size += taken * CONFIG.ball.growthFactor;
    } else {
      this.size -= CONFIG.ball.floorMeltPerSecond * dt;
    }
    this.size = Phaser.Math.Clamp(this.size, CONFIG.ball.minSize, CONFIG.ball.maxSize);
    this.applySize();
  }

  kick(targetX, targetY) {
    this.rolling = true;
    this.velocity.set(targetX - this.x, targetY - this.y).normalize().scale(CONFIG.kick.speed);
  }

  // Ком после удара катится сам и постепенно тормозит.
  roll(dt, snowField) {
    this.moveTo(this.x + this.velocity.x * dt, this.y + this.velocity.y * dt);
    this.trailElapsedMs += dt * 1000;
    if (this.trailElapsedMs >= CONFIG.trail.everyMs) {
      this.trailElapsedMs = 0;
      this.scene.effects.trail(this.x, this.y);
    }

    const onIce = snowField.isIce(this.x, this.y);
    const friction = onIce ? CONFIG.kick.iceFriction : CONFIG.kick.snowFriction;
    this.velocity.scale(Math.exp(-friction * dt));
    this.gather(dt, snowField);

    const outside = !Phaser.Geom.Rectangle.Contains(this.scene.cameras.main.worldView, this.x, this.y);
    if (outside || this.velocity.length() < CONFIG.kick.stopSpeed) this.destroy();
  }
}
