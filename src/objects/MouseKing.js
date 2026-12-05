// Владелец: Участник 2. Босс — семиглавый Мышиный король, как в сказке Гофмана.
// У него 7 корон. Каждый удар большим комом сбивает одну корону.
import { CONFIG } from '../config.js';
import { Mouse } from './Mouse.js';

export class MouseKing extends Mouse {
  constructor(scene, x, y) {
    super(scene, x, y, 'king', CONFIG.king);
    this.crowns = CONFIG.king.crowns;
    this.angry = false;
    this.slamming = false;
    this.summonCooldownMs = this.stats.summonIntervalMs;
    this.slamCooldownMs = this.stats.slamIntervalMs;
    this.crownsGraphics = scene.add.graphics().setDepth(8); // над ночной темнотой (глубина 7)
    this.on('destroy', () => {
      if (this.crownsGraphics?.active) this.crownsGraphics.destroy();
    });
    this.renderCrowns();
    this.updateCrownsPosition();
  }

  get playfieldMinY() {
    // Оставляем запас сверху под короны и высокий спрайт босса, чтобы он не наползал на стену.
    return CONFIG.mouseMoves.spawnTopY + 24;
  }

  get playfieldPad() {
    return Math.min(this.radius, 36);
  }

  get isAngry() {
    return this.crowns <= this.stats.angryCrowns;
  }

  get moveSpeed() {
    return (this.angry ? this.stats.angrySpeed : this.stats.speed) * this.speedMult;
  }

  get summonIntervalMs() {
    return this.angry ? this.stats.angrySummonIntervalMs : this.stats.summonIntervalMs;
  }

  get stepSpeed() {
    return CONFIG.mouseAnim.stepSpeed * (this.angry ? CONFIG.mouseAnim.angryStepMult : 1);
  }

  get canFlee() {
    return false;
  }

  // Король эффектно падает сверху с отскоком, тряской камеры и облаком снега.
  playSpawnAnim() {
    const { kingDropHeight, kingDropMs, kingLandShakeMs, kingLandShakeIntensity, kingLandPuff } = CONFIG.mouseAnim;
    const targetY = this.y;
    this.spawning = true;
    this.setVelocity(0, 0);
    if (this.body) this.body.enable = false; // во время падения с высоты хитбокс отключён
    this.y = targetY - kingDropHeight;
    this.setFlipX(CONFIG.tree.x < this.x); // король нарисован сбоку и смотрит вправо — к ёлке поворачиваем зеркалом
    this.updateCrownsPosition();

    this.scene.tweens.add({
      targets: this,
      y: targetY,
      duration: kingDropMs,
      ease: 'Bounce.easeOut',
      onComplete: () => {
        if (!this.active || !this.scene || this.dying) return;
        this.spawning = false;
        if (this.body) {
          this.body.reset(this.x, targetY);
          this.body.enable = true;
        }
        this.lastPos.set(this.x, this.y);
        this.updateCrownsPosition();
        this.scene.cameras.main.shake(kingLandShakeMs, kingLandShakeIntensity);
        this.scene.effects.puff(this.x, this.y, kingLandPuff);
        this.scene.sounds?.play('treeHit');
        this.scene.freeze(CONFIG.effects.strikeFreezeMs);
        this.spawnShockwave(this.stats.slamRadius, 0xf4d03f);
      },
    });
  }

  update(target, snowField, dt) {
    if (this.dying) return;
    if (this.spawning || this.slamming) {
      this.updateCrownsPosition();
      return;
    }

    super.update(target, snowField, dt);
    this.smashBlockingWalls(dt);
    this.updateCrownsPosition();
    this.updateSummon(dt);
    this.updateSlam(dt);
  }

  // Прыжковая атака по площади: подпрыгивает, зависает на миг и с грохотом падает, вызывая волну.
  updateSlam(dt) {
    this.slamCooldownMs -= dt * 1000;
    if (this.slamCooldownMs > 0) return;

    this.slamCooldownMs = this.angry ? this.stats.angrySlamIntervalMs : this.stats.slamIntervalMs;
    this.startSlam();
  }

  startSlam() {
    const { slamJumpHeight, slamJumpMs, slamHangMs, slamDropMs } = this.stats;
    const groundY = this.y;
    this.slamming = true;
    this.setVelocity(0, 0);
    if (this.body) this.body.enable = false; // в прыжке король не должен задевать ёлку телом

    this.scene.tweens.add({
      targets: this,
      y: groundY - slamJumpHeight,
      scaleX: this.baseScale * 0.9,
      scaleY: this.baseScale * 1.15,
      duration: slamJumpMs,
      ease: 'Quad.easeOut',
      onComplete: () => {
        if (!this.active || !this.scene || this.dying) return;
        this.scene.time.delayedCall(slamHangMs, () => this.finishSlamDrop(groundY, slamDropMs));
      },
    });
  }

  finishSlamDrop(groundY, slamDropMs) {
    if (!this.active || !this.scene || this.dying) return;
    this.scene.tweens.add({
      targets: this,
      y: groundY,
      scaleX: this.baseScale * 1.25,
      scaleY: this.baseScale * 0.78,
      duration: slamDropMs,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        if (!this.active || !this.scene || this.dying) return;
        this.setScale(this.baseScale);
        this.slamming = false;
        if (this.body) {
          this.body.reset(this.x, groundY);
          this.body.enable = true;
        }
        this.lastPos.set(this.x, this.y);
        this.slamImpact();
      },
    });
  }

  // Ударная волна при приземлении: тряска, кольцо волны, лёд вместо снега и урон постройкам.
  slamImpact() {
    const { slamRadius, slamDamage } = this.stats;
    this.scene.cameras.main.shake(260, 0.014);
    this.scene.effects.puff(this.x, this.y, 28);
    this.scene.sounds?.play('treeHit');
    this.scene.snow.melt(this.x, this.y, slamRadius);

    const waveColor = this.angry ? 0xff6666 : 0xf4d03f;
    this.spawnShockwave(slamRadius, waveColor);

    for (const wall of this.activeWalls().slice()) {
      if (!wall || !wall.active) continue;
      if (this.distanceToWall(wall) <= slamRadius) {
        const { x, y } = wall;
        wall.damage(slamDamage);
        if (!wall.active) this.scene.effects.puff(x, y, 14);
      }
    }
  }

  spawnShockwave(radius, color) {
    const wave = this.scene.add.circle(this.x, this.y, 16).setStrokeStyle(4, color, 0.9).setDepth(8);
    this.scene.tweens.add({
      targets: wave,
      scale: radius / 16,
      alpha: 0,
      duration: 320,
      ease: 'Quad.easeOut',
      onComplete: () => {
        if (wave.active) wave.destroy();
      },
    });
  }

  // Если стенок слишком много и обойти нельзя — король таранит и ломает преграды перед собой.
  smashBlockingWalls(dt) {
    if (this.breakThroughTimer <= 0) return;
    const reachPad = CONFIG.mouseMoves.kingSmashReach;
    const reach = this.radius + reachPad;
    for (const wall of this.activeWalls().slice()) {
      if (!wall || !wall.active) continue;
      if (this.distanceToWall(wall) < reach) {
        const { x, y } = wall;
        wall.damage(this.stats.smashPerSecond * dt);
        if (!wall.active) {
          this.scene.effects.puff(x, y, 16);
          this.scene.cameras.main.shake(120, 0.008);
        }
      }
    }
  }

  // Таймер по dt вместо addEvent, чтобы при гибели короля не оставалось лишних событий.
  updateSummon(dt) {
    this.summonCooldownMs -= dt * 1000;
    if (this.summonCooldownMs > 0) return;

    this.summonCooldownMs = this.summonIntervalMs;
    this.scene.events.emit('kingSummons', this.x, this.y);
  }

  // При остатке ≤ angryCrowns корон король краснеет, ускоряется и чаще зовёт помощников.
  becomeAngry() {
    this.angry = true;
    this.baseTint = 0xff6666;
    this.setTint(this.baseTint);
    this.summonCooldownMs = Math.min(this.summonCooldownMs, this.stats.angrySummonIntervalMs);
    this.slamCooldownMs = Math.min(this.slamCooldownMs, this.stats.angrySlamIntervalMs);
    this.scene.cameras.main.shake(300, 0.01);
    this.scene.events.emit('kingAngry');
  }

  hit(power, source = null) {
    if (this.dying || this.spawning) return false;
    if (power < this.stats.toughness) {
      this.flash();
      return false;
    }

    this.crowns--;
    this.renderCrowns();
    if (!this.angry && this.isAngry) this.becomeAngry();
    this.flash();
    this.scene.cameras.main.shake(200, 0.015);
    this.scene.events.emit('crownLost', this.x, this.y);
    if (this.crowns > 0) return false;

    this.crownsGraphics.clear();
    this.routMinions();
    this.knockBack(source);
    return true;
  }

  // После гибели короля оставшиеся мыши разбегаются, чтобы не кусали ёлку после победы.
  routMinions() {
    for (const mouse of this.scene.mice?.getChildren().slice() ?? []) {
      if (mouse && mouse !== this && mouse.active && !mouse.dying) {
        mouse.knockBack(this);
      }
    }
  }

  // Король ударил ёлку и отскочил назад — его можно победить только комом.
  onReachTree(tree) {
    if (this.dying || !this.body) return;
    const aim = this.targetPoint(tree);
    const away = new Phaser.Math.Vector2(this.x - aim.x, this.y - aim.y);
    if (away.lengthSq() < 1) away.set(1, 0);
    else away.normalize();

    const { bounceDistance, bounceSpeed } = this.stats;
    // Учитываем реальный размер хитбокса ёлки и короля, чтобы после отскока они не пересекались.
    const hw = tree.body ? tree.body.halfWidth : tree.displayWidth / 2;
    const hh = tree.body ? tree.body.halfHeight : tree.displayHeight / 2;
    const minSafe = Math.hypot(hw, hh) + this.radius + 30;
    const dist = Math.max(bounceDistance, minSafe);
    const pad = this.playfieldPad;
    const tx = Phaser.Math.Clamp(aim.x + away.x * dist, pad, CONFIG.width - pad);
    const ty = Phaser.Math.Clamp(aim.y + away.y * dist, this.playfieldMinY, CONFIG.height - pad);
    this.body.reset(tx, ty);
    this.setVelocity(away.x * bounceSpeed, away.y * bounceSpeed);
  }

  // Перерисовываем полоску и короны только при старте и потере короны, а не каждый кадр.
  renderCrowns() {
    const g = this.crownsGraphics;
    const total = CONFIG.king.crowns;
    const step = 14;
    const segW = 11;
    const startX = -((total - 1) * (step / 2));

    g.clear();
    g.fillStyle(0x1b2631, 0.8);
    g.fillRoundedRect(startX - segW / 2 - 3, -5, (total - 1) * step + segW + 6, 11, 3);

    for (let i = 0; i < total; i++) {
      const slotX = startX + i * step;
      const alive = i < this.crowns;
      g.fillStyle(alive ? 0xe74c3c : 0x4d5656, 1);
      g.fillRect(slotX - segW / 2, -3, segW, 7);
      this.drawCrown(g, slotX, -8, alive);
    }
  }

  // Прячем полоску, пока король падает сверху, чтобы она не зависала поверх HUD.
  updateCrownsPosition() {
    const centerX = Phaser.Math.Clamp(this.x, 54, CONFIG.width - 54);
    const baseY = Math.max(32, this.y - 42);
    this.crownsGraphics.setPosition(centerX, baseY);
    this.crownsGraphics.setVisible(this.y >= CONFIG.mouseMoves.spawnTopY - 20);
  }

  drawCrown(g, cx, bottomY, alive) {
    g.fillStyle(alive ? 0xf4d03f : 0x2c3e50, alive ? 1 : 0.35);
    g.lineStyle(1.5, alive ? 0x1b2631 : 0x7f8c8d, alive ? 1 : 0.55);
    g.beginPath();
    g.moveTo(cx - 6, bottomY);
    g.lineTo(cx - 6, bottomY - 9);
    g.lineTo(cx - 2, bottomY - 5);
    g.lineTo(cx, bottomY - 12);
    g.lineTo(cx + 2, bottomY - 5);
    g.lineTo(cx + 6, bottomY - 9);
    g.lineTo(cx + 6, bottomY);
    g.closePath();
    g.fillPath();
    g.strokePath();
  }
}
