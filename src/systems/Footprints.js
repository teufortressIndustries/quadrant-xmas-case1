import { CONFIG } from '../config.js';

const PRINT_DEPTH = -0.9; // над снегом, но под стеной и тенями

export class Footprints {
  constructor(scene) {
    this.scene = scene;
    this.prints = [];
    this.lastStep = new WeakMap();
    this.graphics = scene.add.graphics().setDepth(PRINT_DEPTH);
  }

  update(dt, walkers) {
    walkers.forEach((walker) => this.track(walker));
    this.fade(dt);
    this.draw();
  }

  track(walker) {
    if (!walker?.active || walker.dying || walker.spawning || walker.dashing) return;
    const last = this.lastStep.get(walker);
    if (!last) {
      this.lastStep.set(walker, { x: walker.x, y: walker.y, foot: 1 });
      return;
    }
    const dx = walker.x - last.x;
    const dy = walker.y - last.y;
    const shape = this.shapeOf(walker);
    const dist = Math.hypot(dx, dy);
    if (dist < shape.step) return;

    const side = last.foot * shape.spread;
    const x = walker.x - (dy / dist) * side;
    const y = walker.y + walker.displayHeight * shape.feetY + (dx / dist) * side;
    if (this.scene.snow.snowAt(x, y) >= CONFIG.footprints.minSnow) {
      this.prints.push({ x, y, w: shape.w, h: shape.h, pair: shape.pair, age: 0 });
    }
    this.lastStep.set(walker, { x: walker.x, y: walker.y, foot: -last.foot });
  }

  shapeOf(walker) {
    const { player, leopard, mouse } = CONFIG.footprints;
    if (walker === this.scene.player) return player;
    if (walker === this.scene.leopard) return leopard;
    const paw = Math.max(2, Math.round(walker.displayWidth * mouse.pawRatio));
    return { ...mouse, w: paw, h: paw, step: walker.displayWidth * mouse.stepRatio };
  }

  fade(dt) {
    const { lifeSeconds, maxPrints } = CONFIG.footprints;
    this.prints.forEach((print) => { print.age += dt; });
    this.prints = this.prints.filter((print) => print.age < lifeSeconds).slice(-maxPrints);
  }

  draw() {
    const { color, alpha, lifeSeconds } = CONFIG.footprints;
    const g = this.graphics.clear();
    for (const print of this.prints) {
      const a = alpha * (1 - print.age / lifeSeconds);
      if (!print.pair) {
        drawDent(g, print.x, print.y, print.w, print.h, color, a);
        continue;
      }
      drawDent(g, print.x - print.w, print.y, print.w, print.h, color, a);
      drawDent(g, print.x + print.w, print.y, print.w, print.h, color, a);
    }
  }
}

// Верхняя полоска темнее, чтобы ямка читалась как углубление в снегу.
function drawDent(g, x, y, w, h, color, alpha) {
  const left = Math.round(x - w / 2);
  const top = Math.round(y - h / 2);
  g.fillStyle(color, alpha * 0.55).fillRect(left, top, w, h);
  g.fillStyle(color, alpha).fillRect(left, top, w, 1);
}
