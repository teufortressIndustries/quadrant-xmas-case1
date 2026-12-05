// Владелец: Участник 2. Мышь из армии Мышиного короля: идёт к ёлке, обходит стены и скользит на льду.
import { CONFIG } from '../config.js';

const AVOID_ANGLES = [0.55, 1.05, 1.55, 2.05]; // углы обхода стен: ~32°, 60°, 89°, 117°

export class Mouse extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture = 'mouse', stats = CONFIG.mouse) {
    super(scene, x, y, texture);
    // Сохраняем ширину исходного кадра, чтобы при смене текстуры на анимацию шага радиус не плавал.
    this.hitWidth = this.width;
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.stats = stats;
    this.dying = false;
    this.spawning = false;
    this.fleeing = false;
    this.baseTint = null;
    this.setBaseScale(stats.scale ?? 1); // картинки мышей мелкие, на полу их рисуем крупнее
    this.speedMult = 1;
    this.stepTime = Math.random() * Math.PI * 2;
    this.wobbleTime = 0;
    this.wobblePhase = Math.random() * Math.PI * 2;
    this.strafeDir = Math.random() < 0.5 ? -1 : 1;
    this.avoidSide = 0;         // зафиксированная сторона обхода (-1 или 1), чтобы не дёргаться
    this.stuckTimer = 0;
    this.breakThroughTimer = 0; // если застряла — идёт напролом и ломает стену
    this.lastPos = new Phaser.Math.Vector2(x, y);
    this.initWalkAnim(scene, texture, stats);
  }

  // Настраивает ориентацию спрайта и покадровую походку, если для этого вида загружен лист бега.
  initWalkAnim(scene, texture, stats) {
    const walkKey = `${texture}Walk`;
    const isFallbackMouse = texture === 'mouse' && stats !== CONFIG.mouse;
    this.walkAnimKey = !isFallbackMouse && scene.textures.exists(walkKey) ? walkKey : null;
    if (this.walkAnimKey && !scene.anims.exists(this.walkAnimKey)) {
      scene.anims.create({
        key: this.walkAnimKey,
        frames: scene.anims.generateFrameNumbers(this.walkAnimKey),
        frameRate: stats.walkFps || CONFIG.mouse.walkFps,
        repeat: -1,
      });
    }
  }

  get radius() {
    return (this.hitWidth * this.baseScale) / 2;
  }

  get moveSpeed() {
    return this.stats.speed * this.speedMult;
  }

  get stepSpeed() {
    return CONFIG.mouseAnim.stepSpeed;
  }

  get canFlee() {
    return true;
  }

  get playfieldMinY() {
    return CONFIG.mouseMoves.spawnTopY;
  }

  get playfieldPad() {
    return Math.min(this.radius, 18);
  }

  setBaseScale(scale) {
    this.baseScale = scale;
    this.setScale(scale);
  }

  // Выпрыгивает из нуля до своего размера, чтобы не возникать из воздуха.
  playSpawnAnim() {
    this.spawning = true;
    this.lastPos.set(this.x, this.y);
    // Все мыши нарисованы сбоку и смотрят вправо — к ёлке разворачиваем зеркалом, а не поворотом.
    this.setFlipX(CONFIG.tree.x < this.x);
    this.setScale(0);
    this.scene.tweens.add({
      targets: this,
      scaleX: this.baseScale,
      scaleY: this.baseScale,
      duration: CONFIG.mouseAnim.spawnMs,
      ease: 'Back.easeOut',
      onComplete: () => {
        if (!this.active) return;
        this.spawning = false;
      },
    });
  }

  // Плавно поворачивает к цели, огибая стены. На льду сцепления мало, и мышь проскальзывает мимо.
  update(target, snowField, dt) {
    if (this.dying) return;

    const dir = this.steerDirection(target, dt);
    const onIce = snowField.isIce(this.x, this.y);
    const fleeGripMult = CONFIG.mouseMoves.fleeGripMult;
    const grip = onIce ? this.stats.iceGrip : this.stats.grip * (this.fleeing ? fleeGripMult : 1);
    const blend = 1 - Math.exp(-grip * dt);
    const velocity = this.body.velocity;
    const speed = this.moveSpeed * (this.fleeing ? CONFIG.mouseMoves.fleeSpeedMult : 1);
    this.setVelocity(
      Phaser.Math.Linear(velocity.x, dir.x * speed, blend),
      Phaser.Math.Linear(velocity.y, dir.y * speed, blend),
    );
    this.animateStep(dt, dir);
    this.clampToPlayfield();
  }

  // Не даёт мышам (и скользящему на льду королю) выбегать на верхнюю стену и за края экрана.
  clampToPlayfield() {
    if (this.spawning || this.dying || !this.body?.enable) return;
    const pad = this.playfieldPad;
    const minX = pad;
    const maxX = CONFIG.width - pad;
    const minY = this.playfieldMinY;
    const maxY = CONFIG.height - pad;
    const nx = Phaser.Math.Clamp(this.x, minX, maxX);
    const ny = Phaser.Math.Clamp(this.y, minY, maxY);
    if (nx === this.x && ny === this.y) return;

    let { x: vx, y: vy } = this.body.velocity;
    if ((nx === minX && vx < 0) || (nx === maxX && vx > 0)) vx = 0;
    if ((ny === minY && vy < 0) || (ny === maxY && vy > 0)) vy = 0;
    this.body.reset(nx, ny);
    this.setVelocity(vx, vy);
  }

  // Поворачивает мышь носом по ходу движения (спрайт нарисован носом вниз) и добавляет покачивание шага.
  animateStep(dt, dir) {
    if (this.spawning) return;
    const { stepSquash, stepTilt } = CONFIG.mouseAnim;
    this.stepTime += dt * this.stepSpeed;
    const wave = Math.sin(this.stepTime);
    const squash = wave * stepSquash;
    this.setScale(this.baseScale * (1 + squash), this.baseScale * (1 - squash));

    const v = this.body.velocity;
    const vx = v.lengthSq() > 4 ? v.x : dir.x;
    if (this.walkAnimKey) this.play(this.walkAnimKey, true);
    if (Math.abs(vx) > 0.05) this.setFlipX(vx < 0);
    this.angle = wave * stepTilt;
  }

  // Берём центр реального хитбокса ёлки, чтобы мыши шли, кусали и обходили ком вокруг основания.
  targetPoint(target = this.scene?.tree) {
    const body = target?.body;
    if (body) return { x: (body.left + body.right) / 2, y: (body.top + body.bottom) / 2 };
    return target || CONFIG.tree;
  }

  // Направляет к ёлке: заранее обходит стены по одной стороне; если прохода нет — идёт напролом.
  steerDirection(target, dt) {
    const aim = this.targetPoint(target);
    const toTarget = new Phaser.Math.Vector2(aim.x - this.x, aim.y - this.y);
    const dist = toTarget.length();
    if (dist < 1) return new Phaser.Math.Vector2(0, 0);

    const dir = toTarget.scale(1 / dist);
    const flank = this.flankBallDirection(dir, aim);
    this.fleeing = Boolean(flank);
    if (flank) {
      this.avoidSide = 0;
      return flank;
    }

    const detour = this.findDetourDirection(dir, dist, dt);
    if (detour) return detour;

    // Возле ёлки покачивание затухает, чтобы мыши не проскальзывали мимо цели.
    this.wobbleTime += dt;
    const wobbleAmp = Math.min(1, dist / 120) * this.stats.wobble;
    const wobble = Math.sin(this.wobbleTime * 3.5 + this.wobblePhase) * wobbleAmp;
    const perp = new Phaser.Math.Vector2(-dir.y, dir.x).scale(wobble);
    return dir.add(perp).normalize();
  }

  // Ищет свободный обход стен; если путь наглухо закрыт или мышь застряла — возвращает null (напролом).
  findDetourDirection(dir, distToTree, dt) {
    const walls = this.activeWalls();
    if (walls.length === 0) {
      this.avoidSide = 0;
      this.stuckTimer = 0;
      return null;
    }

    if (this.breakThroughTimer > 0) {
      this.breakThroughTimer = Math.max(0, this.breakThroughTimer - dt);
      return null;
    }

    const lookDist = Math.min(distToTree, this.radius + CONFIG.mouseMoves.lookAhead);
    if (this.isPathClear(dir, lookDist, walls)) {
      this.avoidSide = 0;
      this.stuckTimer = 0;
      this.lastPos.set(this.x, this.y);
      return null;
    }

    if (this.updateStuck(dt)) return null;
    return this.pickOpenAngle(dir, lookDist, walls);
  }

  // Выбирает ближайший свободный угол, придерживаясь уже выбранной стороны обхода.
  pickOpenAngle(dir, lookDist, walls) {
    const sides = this.avoidSide !== 0 ? [this.avoidSide, -this.avoidSide] : [this.strafeDir, -this.strafeDir];
    const cand = dir.clone();
    for (const angle of AVOID_ANGLES) {
      for (const side of sides) {
        cand.copy(dir).rotate(angle * side);
        if (this.isPathClear(cand, lookDist, walls)) {
          this.avoidSide = side;
          return cand;
        }
      }
    }
    this.breakThroughTimer = CONFIG.mouseMoves.breakThroughSeconds;
    this.avoidSide = 0;
    return null;
  }

  isPathClear(dir, lookDist, walls) {
    const pad = CONFIG.mouseMoves.wallPad;
    const absX = Math.abs(dir.x);
    const absY = Math.abs(dir.y);
    for (const wall of walls) {
      if (!wall || !wall.active) continue;
      // Берём реальный хитбокс постройки, чтобы учитывать вертикальные стены и смещённый центр снеговика.
      const body = wall.body;
      const cx = body ? body.center.x : wall.x;
      const cy = body ? body.center.y : wall.y;
      const hw = body ? body.halfWidth : wall.displayWidth / 2;
      const hh = body ? body.halfHeight : wall.displayHeight / 2;
      const dx = cx - this.x;
      const dy = cy - this.y;
      const ahead = dx * dir.x + dy * dir.y;
      const extentAhead = hw * absX + hh * absY;
      if (ahead <= 0 || ahead - extentAhead > lookDist) continue;

      const sideDist = Math.abs(dx * -dir.y + dy * dir.x);
      const extentSide = hw * absY + hh * absX;
      if (sideDist < this.radius + extentSide + pad) return false;
    }
    return true;
  }

  // Расстояние от центра мыши до ближайшей точки хитбокса стены (учитывает вертикальные стены и снеговиков).
  distanceToWall(wall) {
    const body = wall.body;
    if (!body) return Math.max(0, Phaser.Math.Distance.BetweenPoints(this, wall) - wall.displayWidth / 2);
    const nearX = Phaser.Math.Clamp(this.x, body.left, body.right);
    const nearY = Phaser.Math.Clamp(this.y, body.top, body.bottom);
    return Phaser.Math.Distance.Between(this.x, this.y, nearX, nearY);
  }

  // Если мышь почти не продвинулась за stuckSeconds — прекращаем обход и идём ломать стену.
  updateStuck(dt) {
    const minMove = CONFIG.mouseMoves.stuckMinMove;
    const moved = Phaser.Math.Distance.Between(this.x, this.y, this.lastPos.x, this.lastPos.y);
    if (moved > minMove) {
      this.lastPos.set(this.x, this.y);
      this.stuckTimer = 0;
      return false;
    }
    this.stuckTimer += dt;
    if (this.stuckTimer < CONFIG.mouseMoves.stuckSeconds) return false;

    this.stuckTimer = 0;
    this.avoidSide = 0;
    this.breakThroughTimer = CONFIG.mouseMoves.breakThroughSeconds;
    return true;
  }

  activeWalls() {
    return this.scene.structures?.getChildren() ?? [];
  }

  // Оббегает ком в руках Щелкунчика по касательной к ёлке — даже если герой стоит на месте.
  flankBallDirection(dir, aim = this.targetPoint()) {
    if (!this.canFlee) return null;
    const { carried } = this.scene;
    const { fleeBallSize, fleeRadius, fleeTreeZone, fleeStrength } = CONFIG.mouseMoves;
    if (!carried?.active || carried.size < fleeBallSize) return null;
    if (Phaser.Math.Distance.Between(carried.x, carried.y, aim.x, aim.y) < fleeTreeZone) return null;

    const away = new Phaser.Math.Vector2(this.x - carried.x, this.y - carried.y);
    const dist = away.length();
    if (dist < 1 || dist > fleeRadius) return null;

    const awayNorm = away.scale(1 / dist);
    const ballAhead = -(awayNorm.x * dir.x + awayNorm.y * dir.y);
    if (ballAhead < -0.25 && dist > carried.radius + this.radius + 35) return null;

    // Выбираем сторону обхода, которая ведёт ближе к ёлке (по центру — личную сторону мыши).
    const cross = -awayNorm.y * dir.x + awayNorm.x * dir.y;
    const side = Math.abs(cross) > 0.15 ? Math.sign(cross) : this.strafeDir;
    const tangent = new Phaser.Math.Vector2(-awayNorm.y * side, awayNorm.x * side);
    const push = (1 - dist / fleeRadius) * fleeStrength;
    // Если ком прямо по курсу — не тянем вперёд в него, а резко уходим в обход.
    const forward = Math.max(0, 0.7 - Math.max(0, ballAhead) * 0.9);

    const move = dir.clone().scale(forward).add(tangent.scale(1.6)).add(awayNorm.scale(push));
    return move.lengthSq() > 0 ? move.normalize() : null;
  }

  // Удар силой `power` (размер кома). Возвращает true, если мышь побеждена.
  hit(power, source = null) {
    if (this.dying) return false;
    this.flash();
    if (power < this.stats.toughness) return false;
    this.knockBack(source);
    return true;
  }

  // Убирает мышь из группы до конца анимации, чтобы ком не засчитал двойное попадание.
  knockBack(source = null) {
    if (this.dying) return;
    const dir = this.knockbackDirection(source);
    this.dying = true;
    this.scene.tweens.killTweensOf(this);
    if (this.body) this.body.enable = false;
    this.setVelocity(0, 0);
    if (this.walkAnimKey) this.stop();
    this.shadow?.setVisible(false);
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
    const aim = this.targetPoint();
    const away = new Phaser.Math.Vector2(this.x - aim.x, this.y - aim.y);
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

  // Мышь добежала до ёлки: прыгает к ней, кусает и исчезает. Король ведёт себя иначе — см. MouseKing.
  onReachTree(tree) {
    if (this.dying) return;
    this.dying = true;
    this.scene.tweens.killTweensOf(this);
    if (this.body) this.body.enable = false;
    this.setVelocity(0, 0);
    if (this.walkAnimKey) this.stop();
    this.shadow?.setVisible(false);
    this.scene.mice?.remove(this, false, false);

    const aim = this.targetPoint(tree);
    const toTree = new Phaser.Math.Vector2(aim.x - this.x, aim.y - this.y);
    const dir = toTree.lengthSq() > 0 ? toTree.normalize() : new Phaser.Math.Vector2(0, 0);
    const { biteDistance, biteScale, biteMs, biteFadeMs } = CONFIG.mouseAnim;

    this.scene.tweens.add({
      targets: this,
      x: this.x + dir.x * biteDistance,
      y: this.y + dir.y * biteDistance,
      scaleX: this.baseScale * biteScale,
      scaleY: this.baseScale * biteScale,
      duration: biteMs,
      ease: 'Quad.easeOut',
      onComplete: () => {
        if (!this.active) return;
        this.scene.tweens.add({
          targets: this,
          alpha: 0,
          duration: biteFadeMs,
          onComplete: () => this.active && this.destroy(),
        });
      },
    });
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
