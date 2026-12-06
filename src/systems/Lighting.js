import { CONFIG } from '../config.js';
import { FLOOR_TOP } from './Room.js';

const SPOT_KEY = 'lightingSpot';
const MOONLIGHT_KEY = 'moonlight';

const SPOT = { size: 256, alpha: 0.9 };
// Проекция окон на пол от параллельных лучей луны (высота h на стене -> h * stretch по полу).
const MOONLIGHT = {
  color: 0xb9d8ff,
  stretch: 2,
  slant: -0.1,
  softNear: 0.8,
  softFar: 3,
  softDistance: 160,
  fade: 0.45,
  eraseAlpha: 0.42, glowAlpha: 0.22,
};

export const LIGHT_SOURCES = {
  treeColor: 0xffd27f,
  treePulse: { amount: 0.025, periodMs: 3400 },
  treeReflections: [
    { x: -73, y: 33, radius: 57, color: 0xff5555, periodMs: 2500, phase: 0 },
    { x: 67, y: 13, radius: 54, color: 0x5cc4ff, periodMs: 3100, phase: 2 },
    { x: 32, y: 66, radius: 51, color: 0x55e68a, periodMs: 3900, phase: 4 },
  ],
  fireplaceGlow: {
    color: 0xff8c3a,
    yOffset: 68,
    hearthYOffset: 10, hearthRadius: 52,
    squashY: 0.44,
    flicker: { amount: 0.11, periodMs: 460 },
    flutter: { amount: 0.06, periodMs: 870, phase: 2 },
  },
  candleColor: 0xffa040,
  kingColor: 0xff3b3b,
  windowSquashY: 0.48,
};

export class Lighting {
  constructor(scene) {
    this.scene = scene;
    makeSpotTextures(scene);
    makeMoonlightTexture(scene, scene.room.windows);
    this.moonlight = scene.make.image({ x: 0, y: FLOOR_TOP, key: MOONLIGHT_KEY, add: false }).setOrigin(0);
    this.stamps = [];

    this.darkness = scene.add.renderTexture(0, 0, CONFIG.width, CONFIG.height).setOrigin(0).setDepth(7);
    this.glow = scene.add.renderTexture(0, 0, CONFIG.width, CONFIG.height).setOrigin(0).setDepth(7);
    this.glow.setAlpha(CONFIG.light.glowAlpha);
  }

  update(lights) {
    const { nightColor, darkness } = CONFIG.light;
    this.darkness.clear().fill(nightColor, darkness);
    this.glow.clear();

    this.moonlight.setAlpha(MOONLIGHT.eraseAlpha);
    const masks = [this.moonlight];
    const glows = [this.moonlight];
    lights.forEach((light, index) => {
      const stamp = this.prepareStamp(light, index);
      masks.push(stamp);
      if (light.color !== undefined) glows.push(stamp);
    });
    // Батчим отрисовку по слоям, чтобы не переключать renderTexture на каждом источнике.
    this.darkness.erase(masks);
    this.moonlight.setAlpha(MOONLIGHT.glowAlpha);
    this.glow.draw(glows);
  }

  prepareStamp(light, index) {
    const key = spotKey(light.color);
    let stamp = this.stamps[index];
    if (!stamp) {
      stamp = this.scene.make.image({ key, add: false });
      this.stamps[index] = stamp;
    } else if (stamp.texture.key !== key) {
      stamp.setTexture(key);
    }
    const scale = light.radius * 2 / SPOT.size;
    return stamp.setPosition(light.x, light.y)
      .setScale(scale, scale * (light.squashY ?? 1))
      .setAlpha(light.alpha ?? 1);
  }
}

function spotKey(color) {
  return color === undefined ? SPOT_KEY : `${SPOT_KEY}-${color}`;
}

function makeSpotTextures(scene) {
  if (scene.textures.exists(SPOT_KEY)) return;
  const { size, alpha } = SPOT;
  const half = size / 2;
  const mask = makeTexture(scene, SPOT_KEY, size, size, 0xffffff, (x, y) => {
    const distance = Math.hypot(x - half, y - half) / half;
    return alpha * smoothstep(1 - distance);
  });
  const { treeColor, fireplaceGlow, candleColor, kingColor, treeReflections } = LIGHT_SOURCES;
  const colors = [treeColor, fireplaceGlow.color, candleColor, kingColor,
    ...treeReflections.map((reflection) => reflection.color)];
  for (const color of new Set(colors)) {
    const texture = scene.textures.createCanvas(spotKey(color), size, size);
    const ctx = texture.getContext();
    const { red, green, blue } = Phaser.Display.Color.ValueToColor(color);
    ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
    ctx.fillRect(0, 0, size, size);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(mask.getSourceImage(), 0, 0);
    texture.refresh();
  }
}

function makeMoonlightTexture(scene, windows) {
  if (scene.textures.exists(MOONLIGHT_KEY)) return;
  const { stretch, slant, softNear, softFar, softDistance, fade, color } = MOONLIGHT;
  const highest = FLOOR_TOP - Math.min(...windows.map((win) => win.top));
  makeTexture(scene, MOONLIGHT_KEY, CONFIG.width, CONFIG.height - FLOOR_TOP, color, (x, y) => {
    const height = y / stretch;
    const wallX = x - slant * y;
    const wallY = FLOOR_TOP - height;
    const soft = softNear + (softFar - softNear) * Math.min(1, y / softDistance);
    const lit = Math.max(...windows.map((win) => glassLight(win, wallX, wallY, soft)));
    return lit * (1 - fade * Math.min(1, height / highest));
  });
}

function glassLight(win, x, y, soft) {
  const half = win.width / 2;
  const dx = Math.abs(x - win.x);
  const archCenterY = win.top + half;
  let inside = Math.min(half - dx, win.bottom - y);
  if (y < archCenterY) inside = Math.min(inside, half - Math.hypot(dx, y - archCenterY));
  let light = smoothstep(inside / soft + 0.5);
  if (light === 0) return 0;
  light *= smoothstep((dx - 1) / soft + 0.5);
  for (const barY of win.bars) light *= smoothstep((Math.abs(y - barY) - 1) / soft + 0.5);
  return light;
}

function makeTexture(scene, key, width, height, color, alphaAt) {
  const texture = scene.textures.createCanvas(key, width, height);
  const ctx = texture.getContext();
  const image = ctx.createImageData(width, height);
  const { red, green, blue } = Phaser.Display.Color.ValueToColor(color);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      image.data[i] = red;
      image.data[i + 1] = green;
      image.data[i + 2] = blue;
      image.data[i + 3] = 255 * alphaAt(x + 0.5, y + 0.5);
    }
  }
  ctx.putImageData(image, 0, 0);
  texture.refresh();
  return texture;
}

function smoothstep(value) {
  const t = Phaser.Math.Clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}
