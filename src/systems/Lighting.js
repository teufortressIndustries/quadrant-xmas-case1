// Владелец: Участник 1. Ночное освещение: гостиная в темноте, светят ёлка, камин, герой и свечки мышей.
// Только картинка — на правила игры свет не влияет.
import { CONFIG } from '../config.js';

const SPOT_KEY = 'lightingSpot';
const MOONBEAM_KEY = 'moonbeam';

const SPOT = { size: 256, alpha: 0.9 };
// Луч от луны сквозь окно: края — прямые из луны через нижние углы стекла, поэтому у окна он шириной со стекло.
const MOONBEAM = {
  color: 0xb9d8ff,
  length: 210,     // сколько пикселей свет проходит от окна вдоль каждой прямой из луны
  edgeSoft: 0.2,   // ширина мягкого края в радианах угла от луны
  fadeIn: 0.1, fadeOut: 0.75, // длина затухания у окна и к концу луча в долях длины
  eraseAlpha: 0.28, glowAlpha: 0.16, // лунный свет тусклый: чуть разгоняет темноту и слегка голубит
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
    hearthYOffset: 10, hearthRadius: 52, // сам огонь в топке, на 10 px ниже центра картинки (сказал Джони)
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
    const { moon, windowBottom } = scene.room;
    makeMoonbeamTexture(scene, moon, windowBottom);
    this.moonbeam = scene.make.image({ x: 0, y: windowBottom.y, key: MOONBEAM_KEY, add: false }).setOrigin(0);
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

    this.moonbeam.setAlpha(MOONBEAM.eraseAlpha);
    const masks = [this.moonbeam];
    const glows = [this.moonbeam];
    lights.forEach((light, index) => {
      const stamp = this.prepareStamp(light, index);
      masks.push(stamp);
      if (light.color !== undefined) glows.push(stamp);
    });
    // Рисуем по одному пакету на слой, чтобы не переключать его для каждого пятна.
    this.darkness.erase(masks);
    this.moonbeam.setAlpha(MOONBEAM.glowAlpha);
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

// Точка светится, если угол от луны до неё лежит между углами на правый и левый нижние углы стекла.
// Текстура во всю ширину экрана, от низа окна вниз на длину луча.
function makeMoonbeamTexture(scene, moon, windowBottom) {
  if (scene.textures.exists(MOONBEAM_KEY)) return;
  const { length, edgeSoft, fadeIn, fadeOut, color } = MOONBEAM;
  const angleTo = (x, y) => Math.atan2(y - moon.y, x - moon.x);
  const rightEdge = angleTo(windowBottom.right, windowBottom.y);
  const leftEdge = angleTo(windowBottom.left, windowBottom.y);
  makeTexture(scene, MOONBEAM_KEY, CONFIG.width, length, color, (x, y) => {
    const angle = angleTo(x, windowBottom.y + y);
    const inside = smoothstep(Math.min(angle - rightEdge, leftEdge - angle) / edgeSoft);
    // Путь света от низа окна до точки вдоль прямой из луны — пологие лучи слева гаснут так же быстро, как отвесные.
    const along = y / Math.sin(angle) / length;
    return inside * smoothstep(along / fadeIn) * smoothstep((1 - along) / fadeOut);
  });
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
