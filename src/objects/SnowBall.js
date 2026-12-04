// Владелец: Участник 1. Снежный ком — главный предмет игры.
// Пока Щелкунчик катит ком по снегу, ком собирает снег и растёт.
// После удара ком катится сам: по снегу быстро тормозит, по льду летит далеко.
import { CONFIG } from '../config.js';

const PIXELS_PER_SIZE = 10; // радиус кома в пикселях при размере 1
const TEXTURE_RADIUS = 16;  // радиус картинки 'snowball'

const GROW_PULSE_STEP = 0.25; // каждые +0.25 размера ком делает короткую «пружинку»
const PULSE_SCALE = 1.12;     // во сколько раз ком раздувается на пике «пружинки»
const PULSE_HALF_MS = 60;     // половина «пружинки» (туда + обратно = 120 мс)

const WALL_RING_COLOR = 0x5dade2;    // голубое кольцо — можно строить стену
const WALL_TEXT_COLOR = '#85c1e9';
const WALL_ICON = '🧱';
const SNOWMAN_RING_COLOR = 0xf7dc6f; // золотое кольцо — можно строить снеговика
const SNOWMAN_TEXT_COLOR = '#f7dc6f';
const SNOWMAN_ICON = '⛄\uFE0F';     // \uFE0F — цветной эмодзи вместо мелкого монохромного глифа

const SPRAY_MIN_SPEED = 200; // ниже этой скорости ком не поднимает боковые брызги
const SPRAY_EVERY_MS = 90;   // пауза между брызгами (не чаще раза в 80 мс)

export class SnowBall extends Phaser.GameObjects.Image {
  constructor(scene, x, y) {
    super(scene, x, y, 'snowball');
    scene.add.existing(this);

    this.size = CONFIG.ball.minSize;
    this.velocity = new Phaser.Math.Vector2(0, 0);
    this.rolling = false; // false — ком у Щелкунчика, true — катится сам после удара
    this.kills = 0;       // сколько мышей сбил одним ударом (для «Страйка»)
    this.trailElapsedMs = 0; // сколько прошло с последней точки следа
    this.sprayElapsedMs = 0; // сколько прошло с последних боковых брызг
    this.pulseScale = 1;     // временный множитель размера для «пружинки»
    this.pulseTween = null;
    this.lastPulseSize = this.size;
    this.wallReached = this.size >= CONFIG.build.wallMinSize;
    this.snowmanReached = this.size >= CONFIG.build.snowmanMinSize;
    this.applySize();
  }

  get radius() {
    return this.size * PIXELS_PER_SIZE;
  }

  applySize() {
    this.setScale((this.radius / TEXTURE_RADIUS) * this.pulseScale);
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
    this.checkGrowPulse();
    this.checkBuildThresholds();
  }

  // Каждые +0.25 роста даём короткую «пружинку», чтобы набор снега чувствовался.
  checkGrowPulse() {
    if (this.size < this.lastPulseSize) {
      this.lastPulseSize = this.size;
      return;
    }
    if (this.size - this.lastPulseSize < GROW_PULSE_STEP) return;
    this.lastPulseSize = this.size;
    this.playPulse();
  }

  // Останавливаем прошлый твин, чтобы «пружинки» не накапливались друг поверх друга.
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

  // Подсказываем игроку, когда ком впервые дорос до стены или снеговика.
  // Показываем только у кома в руках: из уже толкнутого кома построить нельзя.
  checkBuildThresholds() {
    if (this.rolling) return;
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
    this.emitSpray(dt);

    const onIce = snowField.isIce(this.x, this.y);
    const friction = onIce ? CONFIG.kick.iceFriction : CONFIG.kick.snowFriction;
    this.velocity.scale(Math.exp(-friction * dt));
    this.gather(dt, snowField);

    const outside = !Phaser.Geom.Rectangle.Contains(this.scene.cameras.main.worldView, this.x, this.y);
    if (outside || this.velocity.length() < CONFIG.kick.stopSpeed) this.destroy();
  }

  // Пока ком летит быстро, по бокам от него изредка разлетаются снежные брызги.
  emitSpray(dt) {
    const speed = this.velocity.length();
    if (speed < SPRAY_MIN_SPEED) return;

    this.sprayElapsedMs += dt * 1000;
    if (this.sprayElapsedMs < SPRAY_EVERY_MS) return;
    this.sprayElapsedMs = 0;

    // Перпендикуляр к направлению движения — точки слева и справа от края кома.
    const sideX = (-this.velocity.y / speed) * this.radius;
    const sideY = (this.velocity.x / speed) * this.radius;
    this.scene.effects.spray(this.x + sideX, this.y + sideY);
    this.scene.effects.spray(this.x - sideX, this.y - sideY);
  }

  // При уничтожении (постройка, удар о мышь, остановка) гасим твин «пружинки», чтобы он не трогал мёртвый ком.
  destroy(fromScene) {
    if (this.pulseTween) {
      this.pulseTween.stop();
      this.pulseTween = null;
    }
    super.destroy(fromScene);
  }
}
