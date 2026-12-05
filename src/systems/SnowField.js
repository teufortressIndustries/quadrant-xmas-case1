// Владелец: Участник 1. Снежное поле — основа всех механик снега.
// Пол гостиной разбит на клетки. В каждой клетке:
//   snow — сколько лежит снега (от 0 до 1), его собирает катящийся ком;
//   ice  — сколько секунд ещё держится лёд (0 — льда нет).
// Свечки мышей топят снег, и на его месте сразу схватывается лёд.
// Лёд со временем исчезает, после этого на пол снова нападывает снег.
import { CONFIG } from '../config.js';

const SNOW_STYLE = {
  alphaMax: CONFIG.room.snowAlphaMax,
  shadeMin: -2, // лёгкая неровность, чтобы снег не был пластиковым, но и не рябил клетками
  shadeMax: 2,
  shadeStride: 7,
  colors: [0xf3f9ff, 0xf7fbff],
  iceAlpha: CONFIG.room.iceAlpha,
  iceColor: 0xaed6f1,
  glintEvery: 29, // клетки мелкие, поэтому блик реже и фиксированного размера в пикселях
  glintColor: 0xffffff,
  glintOffset: 5,
  glintAlpha: 0.8,
};
const SNOW_DEPTH = -1;
const REDRAW_SECONDS = 0.05; // как часто перерисовывать снег (20 раз в секунду)

export class SnowField {
  constructor(scene) {
    this.size = CONFIG.cellSize;
    this.cols = Math.ceil(CONFIG.width / this.size);
    this.rows = Math.ceil(CONFIG.height / this.size);
    this.snow = new Array(this.cols * this.rows).fill(1);
    this.ice = new Array(this.cols * this.rows).fill(0);
    this.snowColors = this.snow.map((_, i) => {
      const shadeRange = SNOW_STYLE.shadeMax - SNOW_STYLE.shadeMin + 1;
      const shade = SNOW_STYLE.shadeMin + (i * SNOW_STYLE.shadeStride % shadeRange);
      const tint = Phaser.Display.Color.ValueToColor(SNOW_STYLE.colors[i % SNOW_STYLE.colors.length]);
      return Phaser.Display.Color.GetColor(
        Phaser.Math.Clamp(tint.red + shade, 0, 255),
        Phaser.Math.Clamp(tint.green + shade, 0, 255),
        Phaser.Math.Clamp(tint.blue + shade, 0, 255),
      );
    });
    // Клетки рисуем «кистью» graphics в готовую картинку picture и только время от времени:
    // перерисовка 2400 клеток на каждом кадре заметно нагружает видеокарту.
    this.graphics = scene.make.graphics({ add: false });
    this.picture = scene.add.renderTexture(0, 0, CONFIG.width, CONFIG.height).setOrigin(0).setDepth(SNOW_DEPTH);
    this.redrawIn = 0;
  }

  indexAt(x, y) {
    const col = Math.floor(x / this.size);
    const row = Math.floor(y / this.size);
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return -1;
    return row * this.cols + col;
  }

  // Забирает до `amount` снега из квадрата gatherSize под комом, поровну из каждой клетки.
  // Полный квадрат — одна единица снега (раньше так было с одной клеткой 32×32).
  take(x, y, amount) {
    const cells = this.cellsUnder(x, y, CONFIG.snow.gatherSize);
    const unitsPerCell = (this.size / CONFIG.snow.gatherSize) ** 2;
    let taken = 0;
    for (const i of cells) {
      const part = Math.min(this.snow[i] * unitsPerCell, amount / cells.length);
      this.snow[i] -= part / unitsPerCell;
      taken += part;
    }
    return taken;
  }

  // Индексы клеток квадрата side×side с центром в (x, y); клетки за краем поля пропускаются.
  cellsUnder(x, y, side) {
    const count = Math.max(1, Math.round(side / this.size));
    const left = Math.round((x - side / 2) / this.size);
    const top = Math.round((y - side / 2) / this.size);
    const cells = [];
    for (let row = top; row < top + count; row++) {
      for (let col = left; col < left + count; col++) {
        if (col >= 0 && row >= 0 && col < this.cols && row < this.rows) cells.push(row * this.cols + col);
      }
    }
    return cells;
  }

  // Сколько снега в точке; на льду и за краем поля — 0. По этому решаем, остаётся ли след.
  snowAt(x, y) {
    const i = this.indexAt(x, y);
    if (i === -1 || this.ice[i] > 0) return 0;
    return this.snow[i];
  }

  isIce(x, y) {
    const i = this.indexAt(x, y);
    return i !== -1 && this.ice[i] > 0;
  }

  // Растапливает снег в круге и превращает эти клетки в лёд.
  // keepIce — для камина: он греет постоянно, снег под ним не успевает нападать, но лёд должен держаться.
  melt(x, y, radius, keepIce = false) {
    const left = Math.max(0, Math.ceil((x - radius) / this.size - 0.5));
    const right = Math.min(this.cols - 1, Math.floor((x + radius) / this.size - 0.5));
    const top = Math.max(0, Math.ceil((y - radius) / this.size - 0.5));
    const bottom = Math.min(this.rows - 1, Math.floor((y + radius) / this.size - 0.5));
    const radiusSquared = radius * radius;

    for (let row = top; row <= bottom; row++) {
      const dy = (row + 0.5) * this.size - y;
      for (let col = left; col <= right; col++) {
        const dx = (col + 0.5) * this.size - x;
        if (dx * dx + dy * dy > radiusSquared) continue;

        const i = row * this.cols + col;
        if (keepIce || this.snow[i] > CONFIG.snow.meltThreshold) {
          this.ice[i] = CONFIG.snow.iceSeconds;
        }
        this.snow[i] = 0;
      }
    }
  }

  // Рассыпает снег в круге (когда брошенный ком останавливается или разбивается).
  deposit(x, y, radius) {
    const left = Math.max(0, Math.ceil((x - radius) / this.size - 0.5));
    const right = Math.min(this.cols - 1, Math.floor((x + radius) / this.size - 0.5));
    const top = Math.max(0, Math.ceil((y - radius) / this.size - 0.5));
    const bottom = Math.min(this.rows - 1, Math.floor((y + radius) / this.size - 0.5));
    const radiusSquared = radius * radius;

    for (let row = top; row <= bottom; row++) {
      const dy = (row + 0.5) * this.size - y;
      for (let col = left; col <= right; col++) {
        const dx = (col + 0.5) * this.size - x;
        if (dx * dx + dy * dy > radiusSquared) continue;

        const i = row * this.cols + col;
        this.ice[i] = 0;
        this.snow[i] = 1;
      }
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
      if (this.ice[i] > 0) {
        g.fillStyle(SNOW_STYLE.iceColor, SNOW_STYLE.iceAlpha).fillRect(x - half, y - half, this.size, this.size);
        if (i % SNOW_STYLE.glintEvery === 0) this.drawIceGlint(g, x, y);
        return;
      }
      if (this.snow[i] <= 0) return; // голый пол — рисовать нечего
      const alpha = Phaser.Math.Linear(0, SNOW_STYLE.alphaMax, this.snow[i]);
      g.fillStyle(this.snowColor(i), alpha).fillRect(x - half, y - half, this.size, this.size);
    });
    this.forEachCell((i, x, y) => {
      const snowEdge = this.snow[i] > 0.6 && this.hasNeighbour(i, (n) => this.snow[i] - this.snow[n] > 0.3);
      if (snowEdge) {
        const alpha = Phaser.Math.Linear(0, SNOW_STYLE.alphaMax, this.snow[i]);
        drawBlob(g.fillStyle(this.snowColor(i), alpha), x, y, half, bump);
      }
    });
    this.forEachCell((i, x, y) => {
      const iceEdge = this.ice[i] > 0 && this.hasNeighbour(i, (n) => this.ice[n] === 0);
      if (iceEdge) drawBlob(g.fillStyle(SNOW_STYLE.iceColor, SNOW_STYLE.iceAlpha), x, y, half, bump);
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
    return (col > 0 && test(i - 1))
      || (col + 1 < this.cols && test(i + 1))
      || (i >= this.cols && test(i - this.cols))
      || (i + this.cols < this.snow.length && test(i + this.cols));
  }

  // Чем больше снега, тем цвет ближе к белому; без снега виден деревянный пол.
  snowColor(i) {
    return this.snowColors[i];
  }

  drawIceGlint(g, x, y) {
    const offset = SNOW_STYLE.glintOffset;
    g.fillStyle(SNOW_STYLE.glintColor, SNOW_STYLE.glintAlpha);
    g.fillRect(x - offset, y, offset * 2, 2);
    g.fillRect(x - 1, y - offset, 2, offset * 2);
  }
}

// «Сугроб» — крест из двух прямоугольников шириной в клетку (half — половина клетки), вылезающий на r.
// Похож на клетку со срезанными углами; соседние сугробы смыкаются без щелей.
// Прямоугольник для видеокарты — два треугольника, а круг пришлось бы каждый раз резать на десятки.
function drawBlob(g, x, y, half, r) {
  g.fillRect(x - r, y - half, r * 2, half * 2);
  g.fillRect(x - half, y - r, half * 2, r * 2);
}
