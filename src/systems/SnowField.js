// Владелец: Участник 1. Снежное поле — основа всех механик снега.
// Пол гостиной разбит на клетки. В каждой клетке:
//   snow — сколько лежит снега (от 0 до 1), его собирает катящийся ком;
//   ice  — сколько секунд ещё держится лёд (0 — льда нет).
// Свечки мышей топят снег, и на его месте сразу схватывается лёд.
// Лёд со временем исчезает, после этого на пол снова нападывает снег.
import { CONFIG } from '../config.js';

const FLOOR = Phaser.Display.Color.ValueToColor(0x5b3a29); // как фон игры в main.js
const SNOW = Phaser.Display.Color.ValueToColor(0xffffff);
const ICE_COLOR = 0xaed6f1;
const REDRAW_SECONDS = 0.05; // как часто перерисовывать снег (глазу хватает 20 раз в секунду)

export class SnowField {
  constructor(scene) {
    this.size = CONFIG.cellSize;
    this.cols = Math.ceil(CONFIG.width / this.size);
    this.rows = Math.ceil(CONFIG.height / this.size);
    this.snow = new Array(this.cols * this.rows).fill(1);
    this.ice = new Array(this.cols * this.rows).fill(0);
    // Клетки рисуем «кистью» graphics в готовую картинку picture и только время от времени:
    // перерисовка 600 клеток на каждом кадре заметно нагружает видеокарту.
    this.graphics = scene.make.graphics({ add: false });
    this.picture = scene.add.renderTexture(0, 0, CONFIG.width, CONFIG.height).setOrigin(0).setDepth(-1);
    this.redrawIn = 0;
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
    this.forEachCell((i, cellX, cellY) => {
      if (Phaser.Math.Distance.Between(x, y, cellX, cellY) > radius) return;

      if (this.snow[i] > 0.1) this.ice[i] = CONFIG.snow.iceSeconds;
      this.snow[i] = 0;
    });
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
    this.redrawIn -= dt;
    if (this.redrawIn > 0) return;
    this.redrawIn = REDRAW_SECONDS;
    this.draw();
    this.picture.clear().draw(this.graphics);
  }

  // Три слоя: ровная подложка, «сугробы» на краях тропинок и такие же края у льда.
  // Сугроб заходит на соседние клетки, поэтому края выходят мягкими, а не квадратными.
  // Рисуем их только на краях: внутри сплошного снега или льда они ничего не меняют, а время тратят.
  draw() {
    const g = this.graphics.clear();
    const half = this.size / 2;
    const bump = this.size * 0.8; // насколько сугроб выходит за свою клетку

    this.forEachCell((i, x, y) => {
      g.fillStyle(this.ice[i] > 0 ? ICE_COLOR : this.snowColor(i)).fillRect(x - half, y - half, this.size, this.size);
    });
    this.forEachCell((i, x, y) => {
      const snowEdge = this.snow[i] > 0.6 && this.hasNeighbour(i, (n) => this.snow[i] - this.snow[n] > 0.3);
      if (snowEdge) drawBlob(g.fillStyle(this.snowColor(i)), x, y, half, bump);
    });
    this.forEachCell((i, x, y) => {
      const iceEdge = this.ice[i] > 0 && this.hasNeighbour(i, (n) => this.ice[n] === 0);
      if (iceEdge) drawBlob(g.fillStyle(ICE_COLOR), x, y, half, bump);
    });
  }

  // Вызывает fn(индекс, x центра, y центра) для каждой клетки.
  forEachCell(fn) {
    for (let i = 0; i < this.snow.length; i++) {
      fn(i, (i % this.cols + 0.5) * this.size, (Math.floor(i / this.cols) + 0.5) * this.size);
    }
  }

  // Есть ли у клетки сосед (слева, справа, сверху, снизу), для которого test(соседа) верно.
  hasNeighbour(i, test) {
    const col = i % this.cols;
    const neighbours = [col > 0 ? i - 1 : -1, col < this.cols - 1 ? i + 1 : -1, i - this.cols, i + this.cols];
    return neighbours.some((n) => n >= 0 && n < this.snow.length && test(n));
  }

  // Чем больше снега, тем цвет ближе к белому; без снега виден деревянный пол.
  snowColor(i) {
    const mixed = Phaser.Display.Color.Interpolate.ColorWithColor(FLOOR, SNOW, 100, this.snow[i] * 90);
    return Phaser.Display.Color.GetColor(mixed.r, mixed.g, mixed.b);
  }
}

// «Сугроб» — крест из двух прямоугольников шириной в клетку (half — половина клетки), вылезающий на r.
// Похож на клетку со срезанными углами; соседние сугробы смыкаются без щелей.
// Прямоугольник для видеокарты — два треугольника, а круг пришлось бы каждый раз резать на десятки.
function drawBlob(g, x, y, half, r) {
  g.fillRect(x - r, y - half, r * 2, half * 2);
  g.fillRect(x - half, y - r, half * 2, r * 2);
}
