// Владелец: Участник 1. Ночное освещение: гостиная в темноте, светят ёлка, камин, герой и свечки мышей.
// Только картинка — на правила игры свет не влияет.
import { CONFIG } from '../config.js';

const SPOT_KEY = 'lightingSpot';
const MOONBEAM_KEY = 'moonbeam';

export class Lighting {
  constructor(scene) {
    this.scene = scene;
    makeSpotTextures(scene);
    const originX = makeMoonbeamTexture(scene);
    const { x, y } = scene.room.moonbeamOrigin;
    this.moonbeam = scene.make.image({ x, y, key: MOONBEAM_KEY, add: false }).setOrigin(originX, 0);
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
    const { nightColor, darkness, moonbeam } = CONFIG.light;
    this.darkness.clear().fill(nightColor, darkness);
    this.glow.clear();

    this.moonbeam.setAlpha(moonbeam.eraseAlpha);
    const masks = [this.moonbeam];
    const glows = [this.moonbeam];
    lights.forEach((light, index) => {
      const stamp = this.prepareStamp(light, index);
      masks.push(stamp);
      if (light.color !== undefined) glows.push(stamp);
    });
    // Рисуем по одному пакету на слой, чтобы не переключать его для каждого пятна.
    this.darkness.erase(masks);
    this.moonbeam.setAlpha(moonbeam.glowAlpha);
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
    const scale = light.radius * 2 / CONFIG.light.spotSize;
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
  const light = CONFIG.light;
  const size = light.spotSize;
  const half = size / 2;
  const mask = makeTexture(scene, SPOT_KEY, size, size, 0xffffff, (x, y) => {
    const distance = Math.hypot(x - half, y - half) / half;
    return light.spotAlpha * smoothstep(1 - distance);
  });
  // У гирлянды свой спрайт, но без PNG ей подойдёт такое же мягкое пятно.
  if (!scene.textures.exists('light')) {
    scene.textures.createCanvas('light', size, size).draw(0, 0, mask.getSourceImage());
  }
  const colors = [
    light.treeColor, light.fireplaceGlow.color, light.candleColor, light.kingColor,
    ...light.treeReflections.map((reflection) => reflection.color),
  ];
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

// Центр трапеции уходит в сторону, а ширина растёт по мере удаления от окна.
function makeMoonbeamTexture(scene) {
  const beam = CONFIG.light.moonbeam;
  const widest = Math.max(beam.startWidth, beam.endWidth);
  const width = widest + Math.abs(beam.drift);
  const startX = widest / 2 + Math.max(0, -beam.drift);
  if (!scene.textures.exists(MOONBEAM_KEY)) {
    makeTexture(scene, MOONBEAM_KEY, width, beam.height, beam.color, (x, y) => {
      const along = y / beam.height;
      const centerX = startX + beam.drift * along;
      const halfWidth = Phaser.Math.Linear(beam.startWidth, beam.endWidth, along) / 2;
      const edge = smoothstep((1 - Math.abs(x - centerX) / halfWidth) / beam.edgeFade);
      return edge * smoothstep(along / beam.fadeIn) * smoothstep((1 - along) / beam.fadeOut);
    });
  }
  return startX / width;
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
