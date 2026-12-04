// Владелец: Участник 1. Снежное поле — основа всех механик снега.
// Пол гостиной разбит на клетки. В каждой клетке:
//   snow — сколько лежит снега (от 0 до 1), его собирает катящийся ком;
//   ice  — сколько секунд ещё держится лёд (0 — льда нет).
// Свечки мышей топят снег, и на его месте сразу схватывается лёд.
// Лёд со временем исчезает, после этого на пол снова нападывает снег.
import { CONFIG } from '../config.js';

export class SnowField {
  constructor(scene) {
    this.size = CONFIG.cellSize;
    this.cols = Math.ceil(CONFIG.width / this.size);
    this.rows = Math.ceil(CONFIG.height / this.size);
    this.snow = new Array(this.cols * this.rows).fill(1);
    this.ice = new Array(this.cols * this.rows).fill(0);
    this.graphics = scene.add.graphics().setDepth(-1);
  }

  indexAt(x, y) {
    const col = Math.floor(x / this.size);
    const row = Math.floor(y / this.size);
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return -1;
    return row * this.cols + col;
  }

  // Забирает до `amount` снега из клетки в точке (x, y). Возвращает, сколько удалось взять.
  take(x, y, amount) {
    const i = this.indexAt(x, y);
    if (i === -1) return 0;

    const taken = Math.min(this.snow[i], amount);
    this.snow[i] -= taken;
    return taken;
  }

  isIce(x, y) {
    const i = this.indexAt(x, y);
    return i !== -1 && this.ice[i] > 0;
  }

  // Растапливает снег в круге и превращает эти клетки в лёд.
  melt(x, y, radius) {
    for (let i = 0; i < this.snow.length; i++) {
      const cellX = (i % this.cols + 0.5) * this.size;
      const cellY = (Math.floor(i / this.cols) + 0.5) * this.size;
      if (Phaser.Math.Distance.Between(x, y, cellX, cellY) > radius) continue;

      if (this.snow[i] > 0.1) this.ice[i] = CONFIG.snow.iceSeconds;
      this.snow[i] = 0;
    }
  }

  update(dt) {
    const regen = CONFIG.snow.regenPerSecond * dt;
    for (let i = 0; i < this.snow.length; i++) {
      if (this.ice[i] > 0) {
        this.ice[i] = Math.max(0, this.ice[i] - dt);
      } else {
        this.snow[i] = Math.min(1, this.snow[i] + regen);
      }
    }
    this.draw();
  }

  draw() {
    this.graphics.clear();
    for (let i = 0; i < this.snow.length; i++) {
      const x = (i % this.cols) * this.size;
      const y = Math.floor(i / this.cols) * this.size;
      if (this.ice[i] > 0) {
        this.graphics.fillStyle(0xaed6f1, 0.85);
      } else {
        this.graphics.fillStyle(0xffffff, this.snow[i] * 0.9);
      }
      this.graphics.fillRect(x, y, this.size, this.size);
    }
  }
}
