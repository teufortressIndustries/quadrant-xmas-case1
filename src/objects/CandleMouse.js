// Владелец: Участник 2. Мышь со свечкой: на своём пути топит снег (он становится льдом)
// и растапливает снежные стены и снеговиков. Её следы — ледяные дорожки для «боулинга».
import { CONFIG } from '../config.js';
import { Mouse } from './Mouse.js';

export class CandleMouse extends Mouse {
  constructor(scene, x, y) {
    super(scene, x, y, 'candleMouse', CONFIG.candleMouse);
  }

  update(target, snowField, dt) {
    if (this.dying) return;
    super.update(target, snowField, dt);
    this.scene.meltAround(this.x, this.y, this.stats.meltRadius, dt);
  }
}
