// Владелец: Участник 4. Загружает спрайты, шрифты и звуки.
// Все картинки — готовые PNG из assets/sprites, в игре они 1 к 1, без растягивания.

import { loadFonts } from '../ui/Fonts.js';
import { setCrisp } from '../ui/Decor.js';
import { CONFIG } from '../config.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    loadFonts(this); // шрифты меню — один раз на всю игру
    this.load.image('player', 'assets/sprites/nutcracker.png');
    this.load.spritesheet('player8dir', 'assets/sprites/nutcracker-8dir.png', { frameWidth: 40, frameHeight: 52 });
    this.load.image('mouse', 'assets/sprites/mouse.png');
    this.load.spritesheet('mouseWalk', 'assets/sprites/mouse-walk.png', { frameWidth: 24, frameHeight: 24 });
    this.load.image('candleMouse', 'assets/sprites/candle-mouse.png');
    this.load.spritesheet('candleMouseWalk', 'assets/sprites/candle-mouse-walk.png', { frameWidth: 28, frameHeight: 24 });
    this.load.image('fastMouse', 'assets/sprites/fast-mouse.png');
    this.load.spritesheet('fastMouseWalk', 'assets/sprites/fast-mouse-walk.png', { frameWidth: 24, frameHeight: 24 });
    this.load.image('fatMouse', 'assets/sprites/fat-mouse.png');
    this.load.spritesheet('fatMouseWalk', 'assets/sprites/fat-mouse-walk.png', { frameWidth: 36, frameHeight: 40 });
    this.load.image('king', 'assets/sprites/mouse-king.png');
    this.load.image('snowball', 'assets/sprites/snowball.png');
    this.load.image('flake', 'assets/sprites/flake.png');
    this.loadAllies();
    this.load.image('slipper', 'assets/sprites/slipper.png');
    this.load.image('tree', 'assets/sprites/christmas-tree.png');
    this.load.image('gifts', 'assets/sprites/gifts.png');
    this.load.image('mouseHole', 'assets/sprites/mouse-hole.png');
    this.load.image('room', 'assets/sprites/room.png');
    this.load.image('rug', 'assets/sprites/rug.png');
    this.load.image('window', 'assets/sprites/window.png');
    this.load.spritesheet('clock', 'assets/sprites/clock-sheet.png', { frameWidth: 36, frameHeight: 78 });
    this.load.spritesheet('fireplace', 'assets/sprites/fireplace-sheet.png', { frameWidth: 72, frameHeight: 52 });
    this.load.image('light', 'assets/sprites/light.png');
    this.load.image('prince', 'assets/sprites/prince.png');
    this.load.image('comic1', 'assets/sprites/comic-midnight.png');
    this.load.image('comic2', 'assets/sprites/comic-mice-approach.png');
    this.load.image('comic3', 'assets/sprites/comic-nutcracker-awakes.png');

    this.load.audio('music', 'assets/audio/music.mp3');
    this.load.audio('kick', 'assets/audio/kick.mp3');
    this.load.audio('build', 'assets/audio/build.mp3');
    this.load.audio('hit', 'assets/audio/hit.mp3');
    this.load.audio('treeHit', 'assets/audio/treeHit.mp3');
    this.load.audio('win', 'assets/audio/win.mp3');
    this.load.audio('lose', 'assets/audio/lose.mp3');
  }

  create() {
    this.makeSpritesCrisp();
    this.createPlayerAnimations();
    this.createAllyAnimations();
    this.createRoomAnimations();
    this.scene.start('Menu');
  }

  createPlayerAnimations() {
    // Первый кадр каждой строки — стойка, за ним четыре кадра шага.
    for (let row = 0; row < 5; row++) {
      const first = row * 5 + 1;
      this.anims.create({
        key: 'nutcracker-walk-' + row,
        frames: this.anims.generateFrameNumbers('player8dir', { start: first, end: first + 3 }),
        frameRate: CONFIG.player.walkFps, repeat: -1,
      });
    }
  }

  // Пиксель-арт: при увеличении экрана берём ближайший пиксель, а не размываем соседние.
  // Мягкое пятно света (light) рисуется с размытием — так свет выглядит плавным.
  makeSpritesCrisp() {
    for (const key of this.textures.getTextureKeys()) {
      if (key !== 'light') setCrisp(this, key);
    }
  }

  loadAllies() {
    const path = 'assets/sprites/';
    this.load.image('snowman', path + 'snowman.png');
    this.load.image('snowman-half', path + 'snowman-half.png');
    this.load.image('snowman-broken', path + 'snowman-broken.png');
    this.load.image('snowLeopard', path + 'snow-leopard.png');
    this.load.image('marie', path + 'marie.png');
    this.load.spritesheet('snowLeopardWalk', path + 'snow-leopard-walk.png', {
      frameWidth: 48, frameHeight: 32,
    });
    this.load.spritesheet('marieThrow', path + 'marie-sheet.png', {
      frameWidth: 32, frameHeight: 44,
    });
    for (const { art } of CONFIG.structures.wall) {
      this.load.image(art, path + art + '.png');
      this.load.image(art + '-vertical', path + art + '-vertical.png');
    }
    for (const { art, width, height } of CONFIG.structures.snowman) {
      this.load.spritesheet(art, path + art + '-sheet.png', {
        frameWidth: width, frameHeight: height,
      });
    }
  }

  createAllyAnimations() {
    const { idleFps, throwFps } = CONFIG.snowman;
    for (const { art } of CONFIG.structures.snowman) {
      this.anims.create({
        key: art + '-idle', frames: this.anims.generateFrameNumbers(art, { frames: [0, 1] }),
        frameRate: idleFps, repeat: -1,
      });
      this.anims.create({
        key: art + '-throw', frames: this.anims.generateFrameNumbers(art, { frames: [2] }),
        frameRate: throwFps,
      });
    }
    this.anims.create({
      key: 'snowLeopardRun',
      frames: this.anims.generateFrameNumbers('snowLeopardWalk', { start: 0, end: 3 }),
      frameRate: CONFIG.snowLeopard.runFps, repeat: -1,
    });
  }

  // Огонь в камине и маятник часов — крутятся всю игру.
  createRoomAnimations() {
    this.anims.create({
      key: 'fireplace-burn', frames: this.anims.generateFrameNumbers('fireplace'),
      frameRate: CONFIG.fireplace.fps, repeat: -1,
    });
    this.anims.create({
      key: 'clock-swing', frames: this.anims.generateFrameNumbers('clock'),
      frameRate: CONFIG.room.clockFps, repeat: -1,
    });
  }
}

