// Владелец: Участник 1. Снежное поле — основа всех механик снега.
// Пол гостиной разбит на клетки. В каждой клетке:
//   snow — сколько лежит снега (от 0 до 1), его собирает катящийся ком;
//   ice  — сколько секунд ещё держится лёд (0 — льда нет).
// Свечки мышей топят снег, и на его месте сразу схватывается лёд.
// Лёд со временем исчезает, после этого на пол снова нападывает снег.
import { CONFIG } from '../config.js';
import { getSnowQuality } from './SnowQuality.js';

const SNOW_COLORS = [[243, 249, 255], [247, 251, 255], [245, 249, 253]];
const ICE_COLOR = [174, 214, 241];
const TEXTURE_KEY = 'snow-field';
const SNOW_DEPTH = -1;
const REDRAW_SECONDS = 0.05;
const GLINT_GRID = 16; // блики привязаны к полу и сохраняют размер при смене качества
const GLINT_EVERY = 29;
const WHITE = [255, 255, 255];
const SHADOW_COLOR = [150, 172, 208]; // в тени снег голубовато-серый, как вечером
const LIGHT_STRENGTH = 0.9; // насколько заметны свет и тень на склонах валиков и стенках следа
const LIGHT_MIX = 0.6;      // сколько света или тени подмешивать к цвету снега
const GRAIN = 0.6;          // рыхлость: насколько неровно редеет снег у края следа
const PILE_ALPHA = 0.95;    // валик плотнее ровного снега
const PILE_WHITEN = 0.5;    // и белее: свежий рыхлый снег

export class SnowField {
  constructor(scene) {
    // Для механики всегда берём самую мелкую клетку: один маршрут даёт одинаковый ком и следы.
    this.size = CONFIG.snowQuality.levels.high;
    this.cols = Math.ceil(CONFIG.width / this.size);
    this.rows = Math.ceil(CONFIG.height / this.size);
    this.snow = new Float64Array(this.cols * this.rows).fill(1);
    this.ice = new Float64Array(this.snow.length);
    // Постоянная неровность клеток: край следа и валики выходят комковатыми, а не по линейке.
    this.lumps = new Float32Array(this.snow.length).map((_, i) => noise(i % this.cols, Math.floor(i / this.cols)));
    this.pixelSize = CONFIG.snowQuality.levels[getSnowQuality()];
    this.createPicture(scene);
    this.draw();
    this.timeSinceDraw = 0;
    this.dirty = false;
  }

  createPicture(scene) {
    const width = Math.ceil(CONFIG.width / this.pixelSize);
    const height = Math.ceil(CONFIG.height / this.pixelSize);
    this.texture = scene.textures.createCanvas(TEXTURE_KEY, width, height);
    this.texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
    this.context = this.texture.getContext();
    this.pixels = this.context.createImageData(width, height);
    this.grain = new Float32Array(width * height).map((_, i) => noise(i % width, Math.floor(i / width)));
    scene.add.image(0, 0, TEXTURE_KEY).setOrigin(0).setScale(this.pixelSize).setDepth(SNOW_DEPTH);
    this.glints = scene.add.graphics().setDepth(SNOW_DEPTH);
    scene.events.once('shutdown', () => scene.textures.remove(TEXTURE_KEY));
  }

  indexAt(x, y) {
    const col = Math.floor(x / this.size);
    const row = Math.floor(y / this.size);
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return -1;
    return row * this.cols + col;
  }

  // Полный квадрат под комом даёт единицу снега. На границе учитываем только накрытую площадь.
  take(x, y, amount) {
    const side = CONFIG.snow.gatherSize;
    const left = Math.max(0, x - side / 2);
    const top = Math.max(0, y - side / 2);
    const right = Math.min(CONFIG.width, x + side / 2);
    const bottom = Math.min(CONFIG.height, y + side / 2);
    if (right <= left || bottom <= top || amount <= 0) return 0;

    const area = side * side;
    const density = amount * area / ((right - left) * (bottom - top));
    let taken = 0;
    for (let row = Math.floor(top / this.size); row < Math.ceil(bottom / this.size); row++) {
      const height = overlap(top, bottom, row, this.size);
      for (let col = Math.floor(left / this.size); col < Math.ceil(right / this.size); col++) {
        const i = row * this.cols + col;
        const covered = height * overlap(left, right, col, this.size);
        const removed = Math.min(this.snow[i], density) * covered;
        this.snow[i] -= removed / (this.size * this.size);
        taken += removed / area;
      }
    }
    if (taken > 0) this.dirty = true;
    return taken;
  }

  // Катящийся ком расчищает полосу под собой и сгребает снег в стороны: по краям следа встают рыхлые валики.
  // (stepX, stepY) — куда ком сдвинулся за кадр, halfWidth — половина ширины следа.
  plough(x, y, stepX, stepY, halfWidth) {
    const step = Math.hypot(stepX, stepY);
    if (step < 0.01 || step > halfWidth) return; // стоит на месте или перескочил (подобрали заново)
    const along = { x: stepX / step, y: stepY / step };
    const patch = halfWidth / 2; // пятно, которым ком давит на снег, по ходу движения
    const share = Math.min(1, CONFIG.snow.plough * step / (patch * 2));
    const ridge = [];
    let pushed = 0;
    this.forEachInCircle(x, y, halfWidth + CONFIG.snow.ridgeWidth, (i, dx, dy) => {
      if (Math.abs(dx * along.x + dy * along.y) > patch || this.ice[i] > 0) return;
      const across = Math.abs(dx * along.y - dy * along.x) / halfWidth; // 0 — середина следа, 1 — его край
      if (across > 1) {
        // Валик выше у самого следа и комковатый: у каждой клетки своя доля.
        const fade = 1 - (across - 1) * halfWidth / CONFIG.snow.ridgeWidth;
        ridge.push({ i, weight: Math.max(0, fade) * (0.4 + this.lumps[i]) });
        return;
      }
      // У края следа ком снимает снег не дочиста и неровно — остаются рыхлые клочки.
      const edge = across > 0.7 ? this.lumps[i] : 1;
      const removed = this.snow[i] * share * edge;
      this.snow[i] -= removed;
      pushed += removed;
    });
    this.pileUp(ridge, pushed);
  }

  // Раскладывает сгребённый снег по клеткам валика по их весу, но не выше CONFIG.snow.pileMax.
  pileUp(cells, amount) {
    const total = cells.reduce((sum, cell) => sum + cell.weight, 0);
    if (total <= 0 || amount <= 0) return;
    for (const { i, weight } of cells) {
      this.snow[i] = Math.min(CONFIG.snow.pileMax, this.snow[i] + amount * weight / total);
    }
    this.dirty = true;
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
    this.forEachInCircle(x, y, radius, (i) => {
      if (keepIce || this.snow[i] > CONFIG.snow.meltThreshold) {
        if (this.ice[i] === 0) this.dirty = true;
        this.ice[i] = CONFIG.snow.iceSeconds;
      }
      if (this.snow[i] > 0) this.dirty = true;
      this.snow[i] = 0;
    });
  }

  // Рассыпает снег в круге (когда брошенный ком останавливается или разбивается).
  deposit(x, y, radius) {
    this.forEachInCircle(x, y, radius, (i) => {
      if (this.ice[i] > 0 || this.snow[i] < 1) this.dirty = true;
      this.ice[i] = 0;
      this.snow[i] = 1;
    });
  }

  forEachInCircle(x, y, radius, visit) {
    const left = Math.max(0, Math.ceil((x - radius) / this.size - 0.5));
    const right = Math.min(this.cols - 1, Math.floor((x + radius) / this.size - 0.5));
    const top = Math.max(0, Math.ceil((y - radius) / this.size - 0.5));
    const bottom = Math.min(this.rows - 1, Math.floor((y + radius) / this.size - 0.5));
    const radiusSquared = radius * radius;

    for (let row = top; row <= bottom; row++) {
      const dy = (row + 0.5) * this.size - y;
      for (let col = left; col <= right; col++) {
        const dx = (col + 0.5) * this.size - x;
        if (dx * dx + dy * dy <= radiusSquared) visit(row * this.cols + col, dx, dy);
      }
    }
  }

  update(dt) {
    for (let i = 0; i < this.snow.length; i++) {
      let snowSeconds = dt;
      if (this.ice[i] > 0) {
        snowSeconds = dt - this.ice[i];
        this.ice[i] = Math.max(0, this.ice[i] - dt);
        if (this.ice[i] > 0) continue;
        this.dirty = true;
      }
      if (this.snow[i] > 1) {
        this.snow[i] = Math.max(1, this.snow[i] - CONFIG.snow.settlePerSecond * snowSeconds); // валик оседает
        this.dirty = true;
      } else if (this.snow[i] < 1) {
        this.snow[i] = Math.min(1, this.snow[i] + CONFIG.snow.regenPerSecond * snowSeconds);
        this.dirty = true;
      }
    }
    this.timeSinceDraw += dt;
    if (!this.dirty || this.timeSinceDraw < REDRAW_SECONDS) return;
    this.draw();
    this.timeSinceDraw = 0;
    this.dirty = false;
  }

  // Один пиксель маски хранит цвет и прозрачность. При растяжении фильтр смягчает края.
  draw() {
    const { width, height, data } = this.pixels;
    const pixel = [0, 0, 0, 0];
    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        const offset = (row * width + col) * 4;
        this.paintPixel(col, row, pixel);
        data[offset] = pixel[0];
        data[offset + 1] = pixel[1];
        data[offset + 2] = pixel[2];
        data[offset + 3] = pixel[3];
      }
    }
    this.context.putImageData(this.pixels, 0, 0);
    this.texture.refresh();
    this.drawGlints();
  }

  // Цвет пикселя: лёд ровный; снег светлеет на склонах к свету (сверху слева) и синеет в тени,
  // а там, где его мало (край следа), редеет неровно, как рыхлый.
  paintPixel(col, row, out) {
    const x = (col + 0.5) * this.pixelSize;
    const y = (row + 0.5) * this.pixelSize;
    const i = this.indexAt(x, y);
    if (this.ice[i] > 0) {
      setPixel(out, ICE_COLOR, CONFIG.room.iceAlpha);
      return;
    }
    const d = Math.max(this.pixelSize, this.size);
    const slope = this.heightAt(x + d, y) - this.heightAt(x - d, y) + this.heightAt(x, y + d) - this.heightAt(x, y - d);
    const light = Phaser.Math.Clamp(slope * LIGHT_STRENGTH, -1, 1);
    const base = SNOW_COLORS[(col + row * 2) % SNOW_COLORS.length];
    const snow = this.snow[i];
    const pile = Math.max(0, snow - 1) / (CONFIG.snow.pileMax - 1); // валик белее ровного снега
    const tint = light > 0 ? WHITE : SHADOW_COLOR;
    const mix = Math.abs(light) * LIGHT_MIX;
    for (let c = 0; c < 3; c++) {
      const fresh = base[c] + (255 - base[c]) * pile * PILE_WHITEN;
      out[c] = fresh + (tint[c] - fresh) * mix;
    }
    out[3] = 255 * this.snowAlpha(snow, this.grain[row * this.pixels.width + col]);
  }

  // Прозрачность снега: ровный снег — snowAlphaMax, валик плотнее, тонкий слой — с рыхлыми дырочками.
  snowAlpha(snow, grain) {
    const { snowAlphaMax } = CONFIG.room;
    if (snow > 1) return Phaser.Math.Linear(snowAlphaMax, PILE_ALPHA, (snow - 1) / (CONFIG.snow.pileMax - 1));
    const loose = 4 * snow * (1 - snow); // рыхлость сильнее всего там, где снега половина
    return Phaser.Math.Clamp(snow + (grain - 0.5) * GRAIN * loose, 0, 1) * snowAlphaMax;
  }

  // Высота снега для света и тени: лёд — пол, за краем поля — ровный снег.
  heightAt(x, y) {
    const i = this.indexAt(x, y);
    if (i === -1) return 1;
    return this.ice[i] > 0 ? 0 : this.snow[i];
  }

  drawGlints() {
    const g = this.glints.clear().fillStyle(0xffffff, 0.8);
    const cols = Math.ceil(CONFIG.width / GLINT_GRID);
    const rows = Math.ceil(CONFIG.height / GLINT_GRID);
    for (let i = 0; i < rows * cols; i += GLINT_EVERY) {
      const x = (i % cols + 0.5) * GLINT_GRID;
      const y = (Math.floor(i / cols) + 0.5) * GLINT_GRID;
      if (!this.isIce(x, y)) continue;
      g.fillRect(x - 5, y, 10, 2);
      g.fillRect(x - 1, y - 5, 2, 10);
    }
  }
}

function setPixel(out, color, alpha) {
  out[0] = color[0];
  out[1] = color[1];
  out[2] = color[2];
  out[3] = 255 * alpha;
}

// Постоянный «шум» 0..1 для каждого пикселя: рыхлый край не мерцает от кадра к кадру.
function noise(col, row) {
  const n = Math.sin(col * 12.9898 + row * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

function overlap(start, end, cell, size) {
  return Math.min(end, (cell + 1) * size) - Math.max(start, cell * size);
}
