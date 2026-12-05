// Владелец: Участник 2. Босс — семиглавый Мышиный король, как в сказке Гофмана.
// У него 7 корон. Каждый удар большим комом сбивает одну корону.
import { CONFIG } from '../config.js';
import { Mouse } from './Mouse.js';

export class MouseKing extends Mouse {
  constructor(scene, x, y) {
    super(scene, x, y, 'king', CONFIG.king);
    this.setBaseScale(CONFIG.king.scale);
    this.crowns = CONFIG.king.crowns;
    this.angry = false;
    this.summonCooldownMs = this.stats.summonIntervalMs;
    this.crownsGraphics = scene.add.graphics().setDepth(8); // над ночной темнотой (глубина 7)
    this.on('destroy', () => this.crownsGraphics.destroy());
  }

  get isAngry() {
    return this.crowns <= this.stats.angryCrowns;
  }

  get moveSpeed() {
    return this.angry ? this.stats.angrySpeed : this.stats.speed;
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
    this.y = targetY - kingDropHeight;
    this.drawCrowns();

    this.scene.tweens.add({
      targets: this,
      y: targetY,
      duration: kingDropMs,
      ease: 'Bounce.easeOut',
      onComplete: () => {
        if (!this.active) return;
        this.spawning = false;
        this.lastPos.set(this.x, this.y);
        this.scene.cameras.main.shake(kingLandShakeMs, kingLandShakeIntensity);
        this.scene.effects.puff(this.x, this.y, kingLandPuff);
      },
    });
  }

  update(target, snowField, dt) {
    if (this.dying) return;
    if (this.spawning) {
      this.drawCrowns();
      return;
    }

    super.update(target, snowField, dt);
    this.smashBlockingWalls(dt);
    this.drawCrowns();
    this.updateSummon(dt);
  }

  // Если стенок слишком много и обойти нельзя — король таранит и ломает преграды перед собой.
  smashBlockingWalls(dt) {
    if (this.breakThroughTimer <= 0) return;
    const reach = this.radius + 26;
    for (const wall of this.activeWalls()) {
      if (!wall.active) continue;
      if (Phaser.Math.Distance.BetweenPoints(this, wall) < reach + wall.displayWidth / 2) {
        wall.damage(this.stats.smashPerSecond * dt);
        if (!wall.active) {
          this.scene.effects.puff(wall.x, wall.y, 16);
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
    this.scene.cameras.main.shake(300, 0.01);
    this.scene.events.emit('kingAngry');
  }

  hit(power, source = null) {
    if (this.dying) return false;
    if (power < this.stats.toughness) {
      this.flash();
      return false;
    }

    this.crowns--;
    if (!this.angry && this.isAngry) this.becomeAngry();
    this.flash();
    this.scene.cameras.main.shake(200, 0.015);
    this.scene.events.emit('crownLost', this.x, this.y);
    if (this.crowns > 0) return false;

    this.crownsGraphics.clear();
    this.knockBack(source);
    return true;
  }

  // Король ударил ёлку и отскочил назад — его можно победить только комом.
  onReachTree(tree) {
    const away = new Phaser.Math.Vector2(this.x - tree.x, this.y - tree.y).normalize();
    const { bounceDistance, bounceSpeed } = this.stats;
    this.body.reset(tree.x + away.x * bounceDistance, tree.y + away.y * bounceDistance);
    this.setVelocity(away.x * bounceSpeed, away.y * bounceSpeed);
  }

  // Полоска из 7 делений и крупные короны с контуром, чтобы сразу видеть остаток здоровья.
  drawCrowns() {
    const g = this.crownsGraphics;
    const total = CONFIG.king.crowns;
    const step = 14;
    const segW = 11;
    const centerX = Phaser.Math.Clamp(this.x, 54, CONFIG.width - 54);
    const baseY = Math.max(32, this.y - 42);
    const startX = centerX - (total - 1) * (step / 2);

    g.clear();
    g.fillStyle(0x1b2631, 0.8);
    g.fillRoundedRect(startX - segW / 2 - 3, baseY - 5, (total - 1) * step + segW + 6, 11, 3);

    for (let i = 0; i < total; i++) {
      const slotX = startX + i * step;
      const alive = i < this.crowns;
      g.fillStyle(alive ? 0xe74c3c : 0x4d5656, 1);
      g.fillRect(slotX - segW / 2, baseY - 3, segW, 7);
      this.drawCrown(g, slotX, baseY - 8, alive);
    }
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
