// Владелец: Участник 2. Быстрая мышь: маленькая и юркая, появляется со 2-й волны.
import { CONFIG } from '../config.js';
import { Mouse } from './Mouse.js';

const DEFAULT_FAST = {
  speed: 95,
  grip: 7,
  iceGrip: 0.75,
  toughness: 0.6,
  damage: 1,
  gnawPerSecond: 0.8,
  score: 15,
  wobble: 0.3,
};

export class FastMouse extends Mouse {
  constructor(scene, x, y) {
    const hasTex = scene.textures.exists('fastMouse');
    const stats = CONFIG.fastMouse || DEFAULT_FAST;
    super(scene, x, y, hasTex ? 'fastMouse' : 'mouse', stats);

    // Пока в BootScene нет отдельного спрайта, уменьшаем и подкрашиваем обычную мышь.
    if (!hasTex) {
      this.baseTint = 0xf5b041;
      this.setTint(this.baseTint);
      this.setScale(0.75);
    }
  }
}
