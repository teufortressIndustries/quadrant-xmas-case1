import { CONFIG } from '../config.js';
import { SnowBallSurface } from './SnowBallSurface.js';

const PIXELS_PER_SIZE = 10;
const TEXTURE_RADIUS = 16;

const GROW_PULSE_STEP = 0.25;
const PULSE_SCALE = 1.12;
const PULSE_HALF_MS = 60;

const WALL_RING_COLOR = 0x5dade2;
const WALL_TEXT_COLOR = '#85c1e9';
const WALL_ICON = '🧱';
const SNOWMAN_RING_COLOR = 0xf7dc6f;
const SNOWMAN_TEXT_COLOR = '#f7dc6f';
const SNOWMAN_ICON = '⛄\uFE0F'; // variation selector для цветного эмодзи

const SPRAY_MIN_SPEED = 200;
const SPRAY_EVERY_MS = 90;

export class SnowBall extends Phaser.GameObjects.Image {
  constructor(scene, x, y) {
    const surface = new SnowBallSurface(scene);
    super(scene, x, y, surface.key);
    scene.add.existing(this);
    this.surface = surface;

    this.size = CONFIG.ball.minSize;
    this.velocity = new Phaser.Math.Vector2(0, 0);
    this.rolling = false;
    this.stopped = false;
    this.kills = 0;
    this.strikeAwarded = false;
    this.trailElapsedMs = 0;
    this.sprayElapsedMs = 0;
    this.pulseScale = 1;
    this.pulseTween = null;
    this.lastPulseSize = this.size;
    this.wallReached = this.size >= CONFIG.build.wallMinSize;
    this.snowmanReached = this.size >= CONFIG.build.snowmanMinSize;
    this.orbitAngle = null;
    this.applySize();
  }

  get radius() {
    return this.size * PIXELS_PER_SIZE;
  }

  get hitPower() {
    return this.rolling ? this.size * CONFIG.kick.powerMult : this.size;
  }

  shrink(amount) {
    this.size = Math.max(CONFIG.ball.minSize, this.size - amount);
    this.applySize();
    this.checkBuildThresholds();
  }

  absorb(amount) {
    this.size = Phaser.Math.Clamp(this.size + amount, CONFIG.ball.minSize, CONFIG.ball.maxSize);
    this.applySize();
    this.checkGrowPulse();
    this.checkBuildThresholds();
  }

  scatterSnow() {
    this.scene.snow.deposit(this.x, this.y, this.radius * CONFIG.kick.scatterRadiusMult);
    this.scene.effects.puff(this.x, this.y, 12);
  }

  applySize() {
    this.setScale((this.radius / TEXTURE_RADIUS) * this.pulseScale);
  }

  followPlayer(player, dt, snowField) {
    const targetAngle = Math.atan2(player.facing.y, player.facing.x);
    if (this.orbitAngle === null) {
      this.orbitAngle = targetAngle;
    } else {
      const diff = Phaser.Math.Angle.Wrap(targetAngle - this.orbitAngle);
      this.orbitAngle += diff * (1 - Math.exp(-CONFIG.ball.turnSpeed * dt));
    }

    const offset = player.displayHeight / 2 + this.radius;
    this.moveTo(
      player.x + Math.cos(this.orbitAngle) * offset,
      player.y + Math.sin(this.orbitAngle) * offset,
    );
    if (player.isMoving()) this.gather(dt, snowField);
  }

  moveTo(x, y) {
    this.surface.roll(x - this.x, y - this.y, this.radius);
    this.lastStep = { x: x - this.x, y: y - this.y };
    this.setPosition(x, y);
  }

  gather(dt, snowField) {
    if (snowField.isIce(this.x, this.y)) return;

    const boost = this.scene.quick ? CONFIG.quick.growFaster : 1;
    const taken = snowField.take(this.x, this.y, CONFIG.ball.growPerSecond * boost * dt);
    if (this.lastStep) snowField.plough(this.x, this.y, this.lastStep.x, this.lastStep.y, this.radius);
    if (taken > 0) {
      this.size += taken * CONFIG.ball.growthFactor;
    } else {
      this.size -= CONFIG.ball.floorMeltPerSecond * dt;
    }
    this.size = Phaser.Math.Clamp(this.size, CONFIG.ball.minSize, CONFIG.ball.maxSize);
    this.applySize();
    this.checkGrowPulse();
    this.checkBuildThresholds();
  }

  checkGrowPulse() {
    if (this.size < this.lastPulseSize) {
      this.lastPulseSize = this.size;
      return;
    }
    if (this.size - this.lastPulseSize < GROW_PULSE_STEP) return;
    this.lastPulseSize = this.size;
    this.playPulse();
  }

  playPulse() {
    if (!this.active || !this.scene) return;
    if (this.pulseTween) this.pulseTween.stop();
    this.pulseScale = 1;
    this.pulseTween = this.scene.tweens.add({
      targets: this,
      pulseScale: PULSE_SCALE,
      duration: PULSE_HALF_MS,
      yoyo: true,
      ease: 'Sine.easeOut',
      onUpdate: () => {
        if (this.active) this.applySize();
      },
      onComplete: () => {
        this.pulseScale = 1;
        this.pulseTween = null;
        if (this.active) this.applySize();
      },
    });
  }

  checkBuildThresholds() {
    if (this.size < CONFIG.build.wallMinSize) this.wallReached = false;
    if (this.size < CONFIG.build.snowmanMinSize) this.snowmanReached = false;
    if (this.rolling || this.stopped) return;
    if (!this.wallReached && this.size >= CONFIG.build.wallMinSize) {
      this.wallReached = true;
      this.announceThreshold(WALL_RING_COLOR, WALL_ICON, WALL_TEXT_COLOR);
    }
    if (!this.snowmanReached && this.size >= CONFIG.build.snowmanMinSize) {
      this.snowmanReached = true;
      this.announceThreshold(SNOWMAN_RING_COLOR, SNOWMAN_ICON, SNOWMAN_TEXT_COLOR);
    }
  }

  announceThreshold(ringColor, icon, textColor) {
    this.scene.effects.ring(this.x, this.y, this.radius, ringColor);
    this.scene.effects.floatText(this.x, this.y - this.radius, icon, textColor);
  }

  kick(targetX, targetY) {
    this.kills = 0;
    this.strikeAwarded = false;
    this.rolling = true;
    this.velocity.set(targetX - this.x, targetY - this.y).normalize().scale(CONFIG.kick.speed);
  }

  roll(dt, snowField) {
    if (this.stopped) {
      this.size -= CONFIG.kick.stoppedMeltPerSecond * dt;
      if (this.size < CONFIG.ball.minSize) {
        this.scatterSnow();
        this.destroy();
        return;
      }
      this.applySize();
      return;
    }

    this.moveTo(this.x + this.velocity.x * dt, this.y + this.velocity.y * dt);
    this.trailElapsedMs += dt * 1000;
    if (this.trailElapsedMs >= CONFIG.trail.everyMs) {
      this.trailElapsedMs = 0;
      this.scene.effects.trail(this.x, this.y);
    }
    this.emitSpray(dt);

    const onIce = snowField.isIce(this.x, this.y);
    const friction = onIce ? CONFIG.kick.iceFriction : CONFIG.kick.snowFriction;
    this.velocity.scale(Math.exp(-friction * dt));
    this.gather(dt, snowField);

    if (this.velocity.length() < CONFIG.kick.stopSpeed) {
      this.rolling = false;
      this.stopped = true;
      this.velocity.set(0, 0);
      this.setAlpha(0.85);
    }
  }

  touchPoint(body) {
    const point = new Phaser.Math.Vector2(
      Phaser.Math.Clamp(this.x, body.left, body.right),
      Phaser.Math.Clamp(this.y, body.top, body.bottom),
    );
    return Phaser.Math.Distance.BetweenPoints(this, point) < this.radius ? point : null;
  }

  edgeTouch(bounds) {
    const r = this.radius;
    if (this.x - r < bounds.left) return { point: { x: bounds.left, y: this.y }, normal: { x: 1, y: 0 } };
    if (this.x + r > bounds.right) return { point: { x: bounds.right, y: this.y }, normal: { x: -1, y: 0 } };
    if (this.y - r < bounds.top) return { point: { x: this.x, y: bounds.top }, normal: { x: 0, y: 1 } };
    if (this.y + r > bounds.bottom) return { point: { x: this.x, y: bounds.bottom }, normal: { x: 0, y: -1 } };
    return null;
  }

  bounceOff(point, inward) {
    const normal = inward
      ? new Phaser.Math.Vector2(inward.x, inward.y)
      : new Phaser.Math.Vector2(this.x - point.x, this.y - point.y);
    // Если центр кома уже внутри постройки, толкаем обратно по направлению прилёта.
    if (normal.lengthSq() === 0) normal.set(-this.velocity.x, -this.velocity.y);
    normal.normalize();
    const along = this.velocity.dot(normal);
    if (along < 0) this.velocity.subtract(normal.clone().scale(2 * along));
    this.velocity.scale(CONFIG.kick.bounceKeep);
    this.moveTo(point.x + normal.x * (this.radius + 1), point.y + normal.y * (this.radius + 1));
  }

  emitSpray(dt) {
    const speed = this.velocity.length();
    if (speed < SPRAY_MIN_SPEED) return;

    this.sprayElapsedMs += dt * 1000;
    if (this.sprayElapsedMs < SPRAY_EVERY_MS) return;
    this.sprayElapsedMs = 0;

    const sideX = (-this.velocity.y / speed) * this.radius;
    const sideY = (this.velocity.x / speed) * this.radius;
    this.scene.effects.spray(this.x + sideX, this.y + sideY);
    this.scene.effects.spray(this.x - sideX, this.y - sideY);
  }

  destroy(fromScene) {
    if (this.pulseTween) {
      this.pulseTween.stop();
      this.pulseTween = null;
    }
    super.destroy(fromScene);
    this.surface.destroy();
  }
}
