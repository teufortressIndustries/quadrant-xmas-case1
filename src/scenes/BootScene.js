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

    // TODO(3): положить звуки в assets/audio и загрузить их здесь. Ключи, которые ждёт игра:
    // 'music', 'kick', 'build', 'hit', 'treeHit'.
    // this.load.audio('music', 'assets/audio/music.mp3');
  }

  create() {
    makeTexture(this, 'player', 28, 40, (g) => g.fillStyle(0xc0392b).fillRect(0, 0, 28, 40));
    makeTexture(this, 'mouse', 24, 24, (g) => g.fillStyle(0x95a5a6).fillCircle(12, 12, 12));
    makeTexture(this, 'candleMouse', 24, 24, (g) => {
      g.fillStyle(0x7f8c8d).fillCircle(12, 12, 12);
      g.fillStyle(0xf39c12).fillCircle(12, 12, 5);
    });
    makeTexture(this, 'king', 56, 56, (g) => g.fillStyle(0x4d5656).fillCircle(28, 28, 28));
    makeTexture(this, 'snowball', 32, 32, (g) => {
      g.fillStyle(0xf8f9f9).fillCircle(16, 16, 16);
      g.lineStyle(2, 0xb3b6b7).strokeCircle(16, 16, 15);
      g.fillStyle(0xd5dbdb).fillCircle(10, 11, 3).fillCircle(21, 18, 2).fillCircle(13, 23, 2); // пятна видно при вращении
    });
    makeTexture(this, 'flake', 8, 8, (g) => g.fillStyle(0xffffff).fillCircle(4, 4, 4));
    makeTexture(this, 'wall', 32, 32, (g) => g.fillStyle(0xd6eaf8).fillRoundedRect(0, 0, 32, 32, 6));
    makeTexture(this, 'snowman', 32, 44, (g) => {
      g.fillStyle(0xf8f9f9).fillCircle(16, 30, 14).fillCircle(16, 10, 10);
      g.fillStyle(0xe67e22).fillTriangle(16, 9, 16, 13, 24, 11);
    });
    makeTexture(this, 'fireplace', 72, 52, (g) => {
      g.fillStyle(0x7b3f2a).fillRect(0, 0, 72, 52);   // кирпич
      g.fillStyle(0x1b1b1b).fillRect(14, 16, 44, 36); // топка
      g.fillStyle(0xff8c3a).fillTriangle(22, 52, 36, 22, 50, 52);
      g.fillStyle(0xffd27f).fillTriangle(29, 52, 36, 34, 43, 52);
    });
    makeTexture(this, 'tree', 64, 80, (g) => g.fillStyle(0x1e8449).fillTriangle(32, 0, 0, 80, 64, 80));

    this.scene.start('Menu');
  }
}

function makeTexture(scene, key, width, height, draw) {
  if (scene.textures.exists(key)) return;

  const g = scene.make.graphics({ add: false });
  draw(g);
  g.generateTexture(key, width, height);
  g.destroy();
}
