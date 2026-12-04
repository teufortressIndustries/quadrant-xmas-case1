// Владелец: Участник 2. Мышь из армии Мышиного короля: идёт к ёлке, обходит стены и скользит на льду.
import { CONFIG } from '../config.js';

export class Mouse extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture = 'mouse', stats = CONFIG.mouse) {
    super(scene, x, y, texture);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.stats = stats;
    this.dying = false;
    this.spawning = false;
    this.fleeing = false;
    this.baseTint = null;
    this.baseScale = 1;
    this.stepTime = Math.random() * Math.PI * 2;
    this.wobbleTime = 0;
    this.wobblePhase = Math.random() * Math.PI * 2;
    this.strafeDir = Math.random() < 0.5 ? -1 : 1;
    this.avoidTimer = 0;
    this.avoidDir = new Phaser.Math.Vector2();
    this.hasWalkAnim = texture === 'mouse' && this.usesWalkAnim && scene.textures.exists('mouseWalk');
    if (this.hasWalkAnim && !scene.anims.exists('mouseWalk')) {
      scene.anims.create({
        key: 'mouseWalk',
        frames: scene.anims.generateFrameNumbers('mouseWalk'),
        frameRate: CONFIG.mouse.walkFps,
        repeat: -1,
      });
    }
  }

  get radius() {
    return (this.width * this.baseScale) / 2;
  }

  get moveSpeed() {
    return this.stats.speed;
  }

  get stepSpeed() {
    return CONFIG.mouseAnim.stepSpeed;
  }

  get canFlee() {
    return true;
  }

  get usesWalkAnim() {
    return true;
  }

  setBaseScale(scale) {
    this.baseScale = scale;
    this.setScale(scale);
  }

  // Выпрыгивает из нуля до своего размера, чтобы не возникать из воздуха.
  playSpawnAnim() {
    this.spawning = true;
    if (this.hasWalkAnim) {
      this.setFlipX(CONFIG.tree.x < this.x);
    } else {
      this.angle = Phaser.Math.RadToDeg(Math.atan2(CONFIG.tree.y - this.y, CONFIG.tree.x - this.x)) - 90;
    }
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
    const grip = snowField.isIce(this.x, this.y) ? this.stats.iceGrip : this.stats.grip;
    const blend = 1 - Math.exp(-grip * dt);
    const velocity = this.body.velocity;
    const speed = this.moveSpeed * (this.fleeing ? CONFIG.mouseMoves.fleeSpeedMult : 1);
    this.setVelocity(
      Phaser.Math.Linear(velocity.x, dir.x * speed, blend),
      Phaser.Math.Linear(velocity.y, dir.y * speed, blend),
    );
    this.animateStep(dt, dir);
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
    const vy = v.lengthSq() > 4 ? v.y : dir.y;
    if (this.hasWalkAnim) {
      this.play('mouseWalk', true);
      if (Math.abs(vx) > 0.05) this.setFlipX(vx < 0);
      this.angle = wave * stepTilt;
    } else {
      const facing = Phaser.Math.RadToDeg(Math.atan2(vy, vx)) - 90;
      this.angle = facing + wave * stepTilt;
    }
  }

  // Направляет к ёлке: при столкновении со стеной уводит вбок, на открытом месте слегка покачивает.
  steerDirection(target, dt) {
    const toTarget = new Phaser.Math.Vector2(target.x - this.x, target.y - this.y);
    const dist = toTarget.length();
    if (dist < 1) return new Phaser.Math.Vector2(0, 0);

    const dir = toTarget.scale(1 / dist);
    const flee = this.fleeDirection();
    this.fleeing = Boolean(flee);
    if (flee) {
      return dir.add(flee.scale(CONFIG.mouseMoves.fleeStrength)).normalize();
    }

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

  // Если Щелкунчик бежит с подросшим комом, мышь отходит в сторону — это делает полезнее броски и снеговиков.
  fleeDirection() {
    if (!this.canFlee) return null;
    const { carried, player } = this.scene;
    const { fleeBallSize, fleeRadius } = CONFIG.mouseMoves;
    if (!carried?.active || !player?.isMoving() || carried.size < fleeBallSize) return null;

    const away = new Phaser.Math.Vector2(this.x - carried.x, this.y - carried.y);
    const dist = away.length();
    if (dist < 1 || dist > fleeRadius) return null;

    // Не убегаем за край комнаты, чтобы мышь не потерялась за экраном.
    const pad = 28;
    if (this.x < pad && away.x < 0) away.x = 0;
    if (this.x > CONFIG.width - pad && away.x > 0) away.x = 0;
    if (this.y < pad && away.y < 0) away.y = 0;
    if (this.y > CONFIG.height - pad && away.y > 0) away.y = 0;
    return away.lengthSq() > 0 ? away.normalize() : null;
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
    this.scene.tweens.killTweensOf(this);
    if (this.body) this.body.enable = false;
    this.setVelocity(0, 0);
    if (this.hasWalkAnim) this.stop();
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

  // Мышь добежала до ёлки: прыгает к ней, кусает и исчезает. Король ведёт себя иначе — см. MouseKing.
  onReachTree(tree) {
    if (this.dying) return;
    this.dying = true;
    this.scene.tweens.killTweensOf(this);
    if (this.body) this.body.enable = false;
    this.setVelocity(0, 0);
    if (this.hasWalkAnim) this.stop();
    this.shadow?.setVisible(false);
    this.scene.mice?.remove(this, false, false);

    const toTree = new Phaser.Math.Vector2(tree.x - this.x, tree.y - this.y);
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
