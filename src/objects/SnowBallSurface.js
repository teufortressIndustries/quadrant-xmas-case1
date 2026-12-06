const SIZE = 32;
const LUMPS = 46;
const LUMP_ANGLE = 0.2;
const LIGHT = normalize([-0.45, -0.6, 0.66]);
const AMBIENT = 0.3;
const HIGHLIGHT = 0.985;
const RIM = 0.88;
const COLORS = {
  snow: [240, 247, 255],
  packed: [214, 228, 246],
  fresh: [255, 255, 255],
  shadow: [112, 142, 192],
  rim: [84, 112, 160],
  highlight: [255, 255, 255],
};

let nextId = 0;

export class SnowBallSurface {
  constructor(scene) {
    this.textures = scene.textures;
    this.key = `snowballSurface${nextId++}`;
    this.texture = scene.textures.createCanvas(this.key, SIZE, SIZE);
    this.lumps = Array.from({ length: LUMPS }, (_, i) => spherePoint(i, LUMPS));
    this.draw();
  }

  // Поворачиваем комки вокруг поперечной оси на угол distance / radius, чтобы шар именно катился.
  roll(dx, dy, radius) {
    const distance = Math.hypot(dx, dy);
    if (distance === 0) return;
    const axis = [-dy / distance, dx / distance, 0];
    const angle = distance / radius;
    this.lumps = this.lumps.map((lump) => rotate(lump, axis, angle));
    this.draw();
  }

  draw() {
    const ctx = this.texture.getContext();
    const image = ctx.createImageData(SIZE, SIZE);
    const half = SIZE / 2;
    const lumpEdge = Math.cos(LUMP_ANGLE);
    for (let py = 0; py < SIZE; py++) {
      for (let px = 0; px < SIZE; px++) {
        const x = (px + 0.5 - half) / half;
        const y = (py + 0.5 - half) / half;
        const distanceSquared = x * x + y * y;
        if (distanceSquared > 1) continue;
        const point = [x, y, Math.sqrt(1 - distanceSquared)];
        const lump = this.lumps.findIndex((center) => dot(center, point) > lumpEdge);
        const color = pixelColor(point, distanceSquared, lump);
        const i = (py * SIZE + px) * 4;
        image.data.set([...color, 255], i);
      }
    }
    ctx.putImageData(image, 0, 0);
    this.texture.refresh();
  }

  destroy() {
    this.textures.remove(this.key);
  }
}

function pixelColor(point, distanceSquared, lump) {
  if (distanceSquared > RIM) return COLORS.rim;
  const facing = dot(point, LIGHT);
  if (facing > HIGHLIGHT) return COLORS.highlight;
  let base = COLORS.snow;
  if (lump !== -1) base = lump % 3 === 0 ? COLORS.fresh : COLORS.packed;
  const light = AMBIENT + (1 - AMBIENT) * Math.max(0, facing);
  return base.map((channel, k) => Math.round(COLORS.shadow[k] + (channel - COLORS.shadow[k]) * light));
}

// Равномерное распределение точек по сфере (спираль Фибоначчи).
function spherePoint(index, count) {
  const y = 1 - (2 * (index + 0.5)) / count;
  const ring = Math.sqrt(1 - y * y);
  const angle = index * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(angle) * ring, y, Math.sin(angle) * ring];
}

// Формула Родрига: поворот вектора вокруг оси на угол.
function rotate(v, axis, angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const cross = [
    axis[1] * v[2] - axis[2] * v[1],
    axis[2] * v[0] - axis[0] * v[2],
    axis[0] * v[1] - axis[1] * v[0],
  ];
  const along = dot(axis, v) * (1 - cos);
  return normalize(v.map((value, k) => value * cos + cross[k] * sin + axis[k] * along));
}

function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function normalize(v) {
  const length = Math.hypot(v[0], v[1], v[2]);
  return v.map((value) => value / length);
}
