// Владелец: Участник 1. Снежное поле — главная механика игры.
// Поле разбито на клетки. В каждой клетке лежит от 0 до 1 снега.
// Игрок забирает снег из клетки под собой, и со временем он снова нападывает.
import { CONFIG } from '../config.js';

export class SnowField {
  constructor(scene) {
    this.size = CONFIG.cellSize;
    this.cols = Math.ceil(CONFIG.width / this.size);
    this.rows = Math.ceil(CONFIG.height / this.size);
    this.cells = new Array(this.cols * this.rows).fill(1);
    this.graphics = scene.add.graphics().setDepth(-1);
    this.draw();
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

    const taken = Math.min(this.cells[i], amount);
    this.cells[i] -= taken;
    return taken;
  }

  update(dt) {
    const regen = CONFIG.snow.regenPerSecond * dt;
    for (let i = 0; i < this.cells.length; i++) {
      this.cells[i] = Math.min(1, this.cells[i] + regen);
    }
    this.draw();
  }

  draw() {
    this.graphics.clear();
    this.cells.forEach((amount, i) => {
      const x = (i % this.cols) * this.size;
      const y = Math.floor(i / this.cols) * this.size;
      this.graphics.fillStyle(0xffffff, amount * 0.9);
      this.graphics.fillRect(x, y, this.size, this.size);
    });
  }

  // TODO(1): лёд — клетки, где игрок скользит (идея для второй части уровня).
}
