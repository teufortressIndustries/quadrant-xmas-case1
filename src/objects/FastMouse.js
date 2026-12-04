// Владелец: Участник 2. Быстрая мышь: маленькая и юркая, появляется со 2-й волны.
import { CONFIG } from '../config.js';
import { Mouse } from './Mouse.js';

export class FastMouse extends Mouse {
  constructor(scene, x, y) {
    const hasTex = scene.textures.exists('fastMouse');
    super(scene, x, y, hasTex ? 'fastMouse' : 'mouse', CONFIG.fastMouse);

    // Быстрая мышь меньше обычной. Если своего спрайта нет — ещё и подкрашиваем обычную мышь.
    this.setBaseScale(0.75);
    if (!hasTex) {
      this.baseTint = 0xf5b041;
      this.setTint(this.baseTint);
    }
  }
}
