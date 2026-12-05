// Владелец: Участник 1. Снежный барс — союзник из самого большого кома.
import { CONFIG } from '../config.js';

const REST_TOLERANCE = 4;

export class SnowLeopard extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'snowLeopard');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setCollideWorldBounds(true);

    this.dashesLeft = CONFIG.snowLeopard.dashes;
    this.cooldownMs = 0;
    this.dashing = false;
    this.hitMice = new Set();
    this.dashKills = 0;
  }

  preUpdate(time, delta) {
    if (this.scene.paused || this.scene.frozenMs > 0) return;
    super.preUpdate(time, delta);
  }

  update(dt, mice) {
    if (this.dashing) {
      this.slide(dt);
      return;
    }

    this.cooldownMs = Math.max(0, this.cooldownMs - dt * 1000);
    const target = this.findTarget(mice.getChildren());
    const { dashRange, dashSpeed, runSpeed, returnSpeed } = CONFIG.snowLeopard;
    const tree = this.scene.tree;
    const x = target ? target.x : tree.x;
    const y = target ? target.y : tree.y + (tree.displayHeight + this.height) / 2;
    const direction = new Phaser.Math.Vector2(x - this.x, y - this.y);
    const distance = direction.length();
    direction.normalize();

    if (target && distance <= dashRange && this.cooldownMs === 0) {
      this.startDash(direction, dashSpeed);
    } else if (!target && distance <= REST_TOLERANCE) {
      this.setVelocity(0, 0);
      this.anims.stop();
      this.setTexture('snowLeopard');
    } else {
      this.run(dt, direction, target ? runSpeed : returnSpeed);
    }
  }

  findTarget(mice) {
    let nearest = null;
    let nearestDistance = Infinity;
    for (const mouse of mice) {
      if (!mouse.active || mouse.dying || mouse.spawning) continue;
      if (mouse.stats.toughness > CONFIG.snowLeopard.power) continue;
      const distance = Phaser.Math.Distance.BetweenPoints(this, mouse);
      if (distance >= nearestDistance) continue;
      nearest = mouse;
      nearestDistance = distance;
    }
    return nearest;
  }

  run(dt, direction, speed) {
    const { grip } = CONFIG.snowLeopard;
    const blend = 1 - Math.exp(-grip * dt);
    const velocity = this.body.velocity;
    this.setVelocity(
      Phaser.Math.Linear(velocity.x, direction.x * speed, blend),
      Phaser.Math.Linear(velocity.y, direction.y * speed, blend),
    );

    if (Math.abs(velocity.x) > 0.05) this.setFlipX(velocity.x < 0);
    this.play('snowLeopardRun', true);
  }

  startDash(direction, speed) {
    this.dashing = true;
    this.dashKills = 0;
    this.anims.stop();
    this.setTexture('snowLeopardWalk', 4);
    this.setVelocity(direction.x * speed, direction.y * speed);
    if (direction.x !== 0) this.setFlipX(direction.x < 0);
  }

  // Рывок даёт начальный толчок, дальше скорость гасит покрытие пола: на льду дольше.
  slide(dt) {
    const { snowFriction, iceFriction, stopSpeed, dashCooldownMs } = CONFIG.snowLeopard;
    const friction = this.scene.snow.isIce(this.x, this.y) ? iceFriction : snowFriction;
    const velocity = this.body.velocity.scale(Math.exp(-friction * dt));
    if (velocity.length() >= stopSpeed) return;

    this.setVelocity(0, 0);
    this.dashing = false;
    this.hitMice.clear();
    this.cooldownMs = dashCooldownMs;
    this.spendDashes(1);
  }

  hitMouse(mouse) {
    if (!this.dashing || !mouse.active || mouse.dying || mouse.spawning || this.hitMice.has(mouse)) return;
    this.hitMice.add(mouse);
    const { x, y, stats } = mouse;
    if (!mouse.hit(CONFIG.snowLeopard.power)) return;

    this.scene.addScore(stats.score, x, y);
    this.scene.stats.kills++;
    this.dashKills++;
    if (this.dashKills === 2) this.scene.effects.puff(x, y, 20);
  }

  spendDashes(amount) {
    this.dashesLeft -= amount;
    if (this.dashesLeft > 0) return;

    this.scene.effects.puff(this.x, this.y, 22);
    this.destroy();
  }
}
