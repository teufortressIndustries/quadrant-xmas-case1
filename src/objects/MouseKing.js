// Владелец: Участник 2. Босс — семиглавый Мышиный король, как в сказке Гофмана.
// У него 7 корон. Каждый удар большим комом сбивает одну корону.
import { CONFIG } from '../config.js';
import { Mouse } from './Mouse.js';

export class MouseKing extends Mouse {
  constructor(scene, x, y) {
    super(scene, x, y, 'king', CONFIG.king);
    this.crowns = CONFIG.king.crowns;
    this.crownsGraphics = scene.add.graphics().setDepth(5);
    this.on('destroy', () => this.crownsGraphics.destroy());
  }

  update(target, snowField, dt) {
    super.update(target, snowField, dt);
    this.drawCrowns();
  }

  hit(power) {
    this.flash();
    if (power < this.stats.toughness) return false;

    this.crowns--;
    this.scene.cameras.main.shake(200, 0.015);
    this.scene.events.emit('crownLost', this.x, this.y);
    if (this.crowns > 0) return false;

    this.destroy();
    return true;
  }

  // Король ударил ёлку и отскочил назад — его можно победить только комом.
  onReachTree(tree) {
    const away = new Phaser.Math.Vector2(this.x - tree.x, this.y - tree.y).normalize();
    this.setPosition(tree.x + away.x * 130, tree.y + away.y * 130);
    this.setVelocity(away.x * 200, away.y * 200);
  }

  drawCrowns() {
    const g = this.crownsGraphics;
    const startX = this.x - (this.crowns - 1) * 7;
    g.clear();
    g.fillStyle(0xf4d03f);
    for (let i = 0; i < this.crowns; i++) {
      g.fillTriangle(startX + i * 14 - 5, this.y - 36, startX + i * 14 + 5, this.y - 36, startX + i * 14, this.y - 46);
    }
  }

  // TODO(2): раз в несколько секунд король зовёт двух мышей-помощников.
}
