// Владелец: Участник 1. Снежный ком — главный предмет игры.
// Пока Щелкунчик катит ком по снегу, ком собирает снег и растёт.
// После удара ком катится сам: по снегу быстро тормозит, по льду летит далеко.
import { CONFIG } from '../config.js';
import { SnowBallSurface } from './SnowBallSurface.js';

const PIXELS_PER_SIZE = 10; // радиус кома в пикселях при размере 1
const TEXTURE_RADIUS = 16;  // радиус картинки кома (SnowBallSurface рисует её 32×32)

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
    this.surface = new SnowBallSurface(scene);
    this.setTexture(this.surface.key);

    this.size = CONFIG.ball.minSize;
    this.velocity = new Phaser.Math.Vector2(0, 0);
    this.rolling = false; // false — ком у Щелкунчика, true — катится сам после удара
    this.stopped = false; // true — остановился на полу, тает и ждёт, пока его подберут
    this.kills = 0;       // сколько мышей сбил одним ударом (для «Страйка»)
    this.strikeAwarded = false; // «Страйк» за этот бросок уже засчитан
    this.trailElapsedMs = 0; // сколько прошло с последней точки следа
    this.sprayElapsedMs = 0; // сколько прошло с последних боковых брызг
    this.pulseScale = 1;     // временный множитель размера для «пружинки»
    this.pulseTween = null;
    this.lastPulseSize = this.size;
    this.wallReached = this.size >= CONFIG.build.wallMinSize;
    this.snowmanReached = this.size >= CONFIG.build.snowmanMinSize;
    this.orbitAngle = null; // текущий угол кома вокруг героя — сглаживаем при поворотах
    this.applySize();
  }

  get radius() {
    return this.size * PIXELS_PER_SIZE;
  }

  // Брошенный ком бьёт сильнее за счёт разгона — средний ком с броска пробивает толстяка и короля.
  get hitPower() {
    return this.rolling ? this.size * CONFIG.kick.powerMult : this.size;
  }

  // Ком в руках немного осыпается при давке мыши, а брошенный летит навылет.
  shrink(amount) {
    this.size = Math.max(CONFIG.ball.minSize, this.size - amount);
    this.applySize();
    this.checkBuildThresholds();
  }

  // Присоединяет снег от подобранного на полу кома.
  absorb(amount) {
    this.size = Phaser.Math.Clamp(this.size + amount, CONFIG.ball.minSize, CONFIG.ball.maxSize);
    this.applySize();
    this.checkGrowPulse();
    this.checkBuildThresholds();
  }

  // Рассыпает снег из кома обратно на пол, чтобы бросок не сжигал снег впустую.
  scatterSnow() {
    this.scene.snow.deposit(this.x, this.y, this.radius * CONFIG.kick.scatterRadiusMult);
    this.scene.effects.puff(this.x, this.y, 12);
  }

  applySize() {
    this.setScale((this.radius / TEXTURE_RADIUS) * this.pulseScale);
  }

  // Ком у Щелкунчика: плавно огибает героя по дуге при поворотах и растёт, пока герой идёт.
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

  // Двигает ком и прокатывает его поверхность в ту же сторону: за оборот — длина окружности.
  moveTo(x, y) {
    this.surface.roll(x - this.x, y - this.y, this.radius);
    this.lastStep = { x: x - this.x, y: y - this.y }; // по нему ком сгребает снег в стороны
    this.setPosition(x, y);
  }

  // Собирает снег под собой. На голом полу подтаивает, на льду не меняется.
  gather(dt, snowField) {
    if (snowField.isIce(this.x, this.y)) return;

    const boost = this.scene.quick ? CONFIG.quick.growFaster : 1; // в быстром раунде ком набирается быстрее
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

  // Подсказываем игроку, когда ком дорос до стены или снеговика (снова — если ком уменьшился и подрос).
  // Показываем только у кома в руках: из уже толкнутого кома построить нельзя.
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

  // Ком после удара катится сам и постепенно тормозит; остановившись — лежит и тает, пока его не подберут.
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

    // За экран ком не улетает: края комнаты ловит GameScene.hitRoomEdges.
    if (this.velocity.length() < CONFIG.kick.stopSpeed) {
      this.rolling = false;
      this.stopped = true;
      this.velocity.set(0, 0);
      this.setAlpha(0.85);
    }
  }

  // Ближайшая к центру кома точка постройки — если ком её касается, иначе null.
  touchPoint(body) {
    const point = new Phaser.Math.Vector2(
      Phaser.Math.Clamp(this.x, body.left, body.right),
      Phaser.Math.Clamp(this.y, body.top, body.bottom),
    );
    return Phaser.Math.Distance.BetweenPoints(this, point) < this.radius ? point : null;
  }

  // Край комнаты, которого ком касается изнутри: точка на краю и направление обратно в комнату. Иначе null.
  edgeTouch(bounds) {
    const r = this.radius;
    if (this.x - r < bounds.left) return { point: { x: bounds.left, y: this.y }, normal: { x: 1, y: 0 } };
    if (this.x + r > bounds.right) return { point: { x: bounds.right, y: this.y }, normal: { x: -1, y: 0 } };
    if (this.y - r < bounds.top) return { point: { x: this.x, y: bounds.top }, normal: { x: 0, y: 1 } };
    if (this.y + r > bounds.bottom) return { point: { x: this.x, y: bounds.bottom }, normal: { x: 0, y: -1 } };
    return null;
  }

  // Медленный ком отскакивает: скорость отражается от стороны постройки или края комнаты и немного гасится.
  // У края комнаты сторона известна заранее (inward), у постройки — считаем от точки касания к центру кома.
  bounceOff(point, inward) {
    const normal = inward
      ? new Phaser.Math.Vector2(inward.x, inward.y)
      : new Phaser.Math.Vector2(this.x - point.x, this.y - point.y);
    // Центр кома уже внутри постройки — отталкиваем назад, откуда он прилетел.
    if (normal.lengthSq() === 0) normal.set(-this.velocity.x, -this.velocity.y);
    normal.normalize();
    const along = this.velocity.dot(normal);
    if (along < 0) this.velocity.subtract(normal.clone().scale(2 * along));
    this.velocity.scale(CONFIG.kick.bounceKeep);
    this.moveTo(point.x + normal.x * (this.radius + 1), point.y + normal.y * (this.radius + 1));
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
    this.surface.destroy(); // картинка кома своя у каждого — убираем её после самого кома
  }
}
