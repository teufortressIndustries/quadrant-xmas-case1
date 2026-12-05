// Владелец: Участник 2. Мышь-толстяк: медленная, крепкая и быстро грызёт стены.
import { CONFIG } from '../config.js';
import { Mouse } from './Mouse.js';

export class FatMouse extends Mouse {
  constructor(scene, x, y) {
    const hasTex = scene.textures.exists('fatMouse');
    super(scene, x, y, hasTex ? 'fatMouse' : 'mouse', CONFIG.fatMouse);

    // Пока своего спрайта нет — увеличиваем и красим обычную мышь.
    if (!hasTex) this.setBaseScale(1.6);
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
