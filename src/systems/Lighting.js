// Владелец: Участник 1. Ночное освещение: гостиная в темноте, светят ёлка, камин, герой и свечки мышей.
// Только картинка — на правила игры свет не влияет.
import { CONFIG } from '../config.js';
import { FLOOR_TOP } from './Room.js';

const SPOT_KEY = 'lightingSpot';
const MOONLIGHT_KEY = 'moonlight';

const SPOT = { size: 256, alpha: 0.9 };
// Лунный свет — проекция окон на пол. Луна далеко, лучи параллельны: точка пола светлая, если луч от неё к луне
// проходит сквозь стекло. Высота на стене h переходит в расстояние от стены h * stretch, поэтому пятно повторяет
// окно (арку и раму), вытянутое от стены, и начинается не у самого плинтуса.
const MOONLIGHT = {
  color: 0xb9d8ff,
  stretch: 2,        // насколько вытягивается проекция окна по полу
  slant: -0.1,       // луна чуть правее центра — пятна немного уходят влево
  softNear: 0.8,     // размытие края у стены и вдали, в пикселях стены
  softFar: 3,
  softDistance: 160, // на каком расстоянии от стены край становится самым мягким
  fade: 0.45,        // насколько слабее свет у дальнего края пятна
  eraseAlpha: 0.42, glowAlpha: 0.22, // лунный свет тусклый: чуть разгоняет темноту и слегка голубит
};

export const LIGHT_SOURCES = {
  treeColor: 0xffd27f,
  treePulse: { amount: 0.025, periodMs: 3400 },
  treeReflections: [
    // Смещения и радиусы в пикселях, периоды мерцания в миллисекундах.
    { x: -73, y: 33, radius: 57, color: 0xff5555, periodMs: 2500, phase: 0 },
    { x: 67, y: 13, radius: 54, color: 0x5cc4ff, periodMs: 3100, phase: 2 },
    { x: 32, y: 66, radius: 51, color: 0x55e68a, periodMs: 3900, phase: 4 },
  ],
  fireplaceGlow: {
    color: 0xff8c3a,
    yOffset: 68, // пятно света на полу перед камином
    hearthYOffset: 10, hearthRadius: 52, // сам огонь в топке, на 10 px ниже центра картинки камина
    squashY: 0.44,
    flicker: { amount: 0.11, periodMs: 460 },
    flutter: { amount: 0.06, periodMs: 870, phase: 2 }, // второе колебание огня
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
    // Штампы нужны только для рисования в текстуры, сами на экран не выводятся.
    this.stamps = [];

    // Темнота — полупрозрачный слой поверх уровня. Свет «стирает» в нём мягкие дырки.
    this.darkness = scene.add.renderTexture(0, 0, CONFIG.width, CONFIG.height).setOrigin(0).setDepth(7);

    // Отблески огня — полупрозрачные цветные пятна поверх темноты: снег рядом с огнём тёплый.
    this.glow = scene.add.renderTexture(0, 0, CONFIG.width, CONFIG.height).setOrigin(0).setDepth(7);
    this.glow.setAlpha(CONFIG.light.glowAlpha);
  }

  // Без color источник только осветляет сцену, без цветного отблеска.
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
    // Рисуем по одному пакету на слой, чтобы не переключать его для каждого пятна.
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
  // У гирлянды свой спрайт, но без PNG ей подойдёт такое же мягкое пятно.
  if (!scene.textures.exists('light')) {
    scene.textures.createCanvas('light', size, size).draw(0, 0, mask.getSourceImage());
  }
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

// Текстура во всю ширину пола: для каждой точки ищем, через какое место стены прошёл луч, и смотрим, стекло ли там.
// Считается один раз при старте сцены.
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

// Сколько света пропускает окно в точке стены: 1 — стекло, 0 — стена или рама, на краях плавно.
function glassLight(win, x, y, soft) {
  const half = win.width / 2;
  const dx = Math.abs(x - win.x);
  const archCenterY = win.top + half;
  // Расстояние до края стекла внутрь: стороны, низ и арка сверху.
  let inside = Math.min(half - dx, win.bottom - y);
  if (y < archCenterY) inside = Math.min(inside, half - Math.hypot(dx, y - archCenterY));
  let light = smoothstep(inside / soft + 0.5);
  if (light === 0) return 0;
  // Тени рамы: вертикальная перекладина по центру и горизонтальные.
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
