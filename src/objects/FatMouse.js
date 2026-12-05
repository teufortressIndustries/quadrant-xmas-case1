// Владелец: Участник 2. Мышь-толстяк: медленная, крепкая и быстро грызёт стены.
import { CONFIG } from '../config.js';
import { Mouse } from './Mouse.js';

export class FatMouse extends Mouse {
  constructor(scene, x, y) {
    const hasTex = scene.textures.exists('fatMouse');
    super(scene, x, y, hasTex ? 'fatMouse' : 'mouse', CONFIG.fatMouse);

    // Свой спрайт fatMouse (36×32) рисуется в масштаб 1; пока его нет — увеличиваем и красим обычную мышь.
    this.setBaseScale(hasTex ? 1 : 1.6);
    if (!hasTex) {
      this.baseTint = 0xc39bd3;
      this.setTint(this.baseTint);
    }
  }

  // Толстяк тяжёлый и бесстрашный — не разбегается от кома, чтобы по нему было удобно попадать.
  get canFlee() {
    return false;
  }
}
