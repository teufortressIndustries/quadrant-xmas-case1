// Владелец: Участник 4 (арт) и Участник 3 (звук).
// Загрузка картинок и звуков. Пока настоящих файлов нет, рисуем простые
// фигуры-заглушки, чтобы игра работала уже сейчас.

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    // TODO(4): положить картинки в assets/sprites и загрузить их здесь, например:
    // this.load.image('player', 'assets/sprites/nutcracker.png');
    // Если картинка с таким ключом загружена, заглушка ниже не создаётся.

    // TODO(3): положить звуки в assets/audio и загрузить их здесь, например:
    // this.load.audio('music', 'assets/audio/music.mp3');
    // this.load.audio('throw', 'assets/audio/throw.wav');
  }

  create() {
    makePlaceholder(this, 'player', 0xc0392b, 28, 40, 'rect');
    makePlaceholder(this, 'mouse', 0x95a5a6, 24, 24, 'circle');
    makePlaceholder(this, 'king', 0x5d6d7e, 56, 56, 'circle');
    makePlaceholder(this, 'snowball', 0xffffff, 16, 16, 'circle');
    makePlaceholder(this, 'tree', 0x1e8449, 64, 80, 'triangle');

    this.scene.start('Menu');
  }
}

function makePlaceholder(scene, key, color, width, height, shape) {
  if (scene.textures.exists(key)) return;

  const g = scene.make.graphics({ add: false });
  g.fillStyle(color);
  if (shape === 'circle') g.fillCircle(width / 2, height / 2, width / 2);
  if (shape === 'rect') g.fillRect(0, 0, width, height);
  if (shape === 'triangle') g.fillTriangle(width / 2, 0, 0, height, width, height);
  g.generateTexture(key, width, height);
  g.destroy();
}
