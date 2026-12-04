// Владелец: Участник 2. Мышь из армии Мышиного короля: идёт к ёлке, обходит стены и скользит на льду.
import { CONFIG } from '../config.js';

export class Mouse extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture = 'mouse', stats = CONFIG.mouse) {
    super(scene, x, y, texture);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.stats = stats;
    this.dying = false;
    this.baseTint = null;
    this.wobbleTime = 0;
    this.wobblePhase = Math.random() * Math.PI * 2;
    this.strafeDir = Math.random() < 0.5 ? -1 : 1;
    this.avoidTimer = 0;
    this.avoidDir = new Phaser.Math.Vector2();
  }

  get radius() {
    return this.displayWidth / 2;
  }

  get moveSpeed() {
    return this.stats.speed;
  }

  // Плавно поворачивает к цели, огибая стены. На льду сцепления мало, и мышь проскальзывает мимо.
  update(target, snowField, dt) {
    if (this.dying) return;

    const dir = this.steerDirection(target, dt);
    const grip = snowField.isIce(this.x, this.y) ? this.stats.iceGrip : this.stats.grip;
    const blend = 1 - Math.exp(-grip * dt);
    const velocity = this.body.velocity;
    const speed = this.moveSpeed;
    this.setVelocity(
      Phaser.Math.Linear(velocity.x, dir.x * speed, blend),
      Phaser.Math.Linear(velocity.y, dir.y * speed, blend),
    );
  }

  // Направляет к ёлке: при столкновении со стеной уводит вбок, на открытом месте слегка покачивает.
  steerDirection(target, dt) {
    const toTarget = new Phaser.Math.Vector2(target.x - this.x, target.y - this.y);
    const dist = toTarget.length();
    if (dist < 1) return new Phaser.Math.Vector2(0, 0);

    const dir = toTarget.scale(1 / dist);
    this.updateWallAvoidance(target, dt);
    if (this.avoidTimer > 0) {
      return dir.add(this.avoidDir.clone().scale(CONFIG.mouseMoves.avoidStrength)).normalize();
    }

    // Возле ёлки покачивание затухает, чтобы мыши не проскальзывали мимо цели.
    this.wobbleTime += dt;
    const wobbleAmp = Math.min(1, dist / 120) * this.stats.wobble;
    const wobble = Math.sin(this.wobbleTime * 3.5 + this.wobblePhase) * wobbleAmp;
    const perp = new Phaser.Math.Vector2(-dir.y, dir.x).scale(wobble);
    return dir.add(perp).normalize();
  }

  // Держит обходное направление на короткое время, чтобы мышь огибала угол стены, а не застревала.
  updateWallAvoidance(target, dt) {
    const b = this.body.blocked;
    const hitX = b.left || b.right;
    const hitY = b.up || b.down;
    if (!hitX && !hitY) {
      this.avoidTimer = Math.max(0, this.avoidTimer - dt);
      return;
    }

    this.avoidTimer = CONFIG.mouseMoves.avoidSeconds;
    if (hitX && hitY) {
      this.avoidDir.set(b.left ? 1 : -1, b.up ? 1 : -1).normalize();
      return;
    }
    const sx = hitY ? (Math.abs(target.x - this.x) > 8 ? Math.sign(target.x - this.x) : this.strafeDir) : 0;
    const sy = hitX ? (Math.abs(target.y - this.y) > 8 ? Math.sign(target.y - this.y) : this.strafeDir) : 0;
    this.avoidDir.set(sx, sy).normalize();
  }

  // Удар силой `power` (размер кома). Возвращает true, если мышь побеждена.
  hit(power, source = null) {
    if (this.dying) return false;
    if (power < this.stats.toughness) {
      this.flash();
      return false;
    }
    this.knockBack(source);
    return true;
  }

  // Убирает мышь из группы до конца анимации, чтобы ком не засчитал двойное попадание.
  knockBack(source = null) {
    if (this.dying) return;
    const dir = this.knockbackDirection(source);
    this.dying = true;
    if (this.body) this.body.enable = false;
    this.setVelocity(0, 0);
    this.scene.mice?.remove(this, false, false);

    this.scene.tweens.add({
      targets: this,
      x: this.x + dir.x * CONFIG.mouseMoves.knockbackDistance,
      y: this.y + dir.y * CONFIG.mouseMoves.knockbackDistance,
      angle: dir.x >= 0 ? 360 : -360,
      alpha: 0,
      duration: CONFIG.mouseMoves.knockbackMs,
      ease: 'Cubic.easeOut',
      onComplete: () => this.active && this.destroy(),
    });
  }

  knockbackDirection(source) {
    const hitSource = source || this.findTouchingBall();
    if (hitSource?.velocity?.lengthSq() > 0) {
      return hitSource.velocity.clone().normalize();
    }
    if (hitSource && (hitSource.x !== this.x || hitSource.y !== this.y)) {
      return new Phaser.Math.Vector2(this.x - hitSource.x, this.y - hitSource.y).normalize();
    }
    if (this.body?.velocity.lengthSq() > 0) {
      return new Phaser.Math.Vector2(-this.body.velocity.x, -this.body.velocity.y).normalize();
    }
    const away = new Phaser.Math.Vector2(this.x - CONFIG.tree.x, this.y - CONFIG.tree.y);
    return away.lengthSq() > 0 ? away.normalize() : new Phaser.Math.Vector2(1, 0);
  }

  findTouchingBall() {
    const balls = [this.scene.carried, ...(this.scene.balls || [])].filter((b) => b && b.active);
    let closest = null;
    let bestDist = Infinity;
    for (const ball of balls) {
      const dist = Phaser.Math.Distance.BetweenPoints(ball, this);
      if (dist < ball.radius + this.radius + 16 && dist < bestDist) {
        bestDist = dist;
        closest = ball;
      }
    }
    return closest;
  }

  // Мышь добежала до ёлки: укусила и пропала. Король ведёт себя иначе — см. MouseKing.
  onReachTree() {
    this.destroy();
  }

  flash() {
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(80, () => {
      if (!this.active) return;
      if (this.baseTint !== null) this.setTint(this.baseTint);
      else this.clearTint();
    });
  }
}
