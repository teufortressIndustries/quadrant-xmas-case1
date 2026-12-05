// Владелец: Участник 4. Загружает спрайты, шрифты и звуки.
// Если изображения нет, SpriteArt создаёт простую заглушку.

import { drawSprites } from '../art/SpriteArt.js';
import { loadFonts } from '../ui/Fonts.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    loadFonts(this); // шрифты меню — один раз на всю игру
    this.load.image('player', 'assets/sprites/nutcracker.png');
    this.load.spritesheet('playerWalk', 'assets/sprites/nutcracker-walk.png', { frameWidth: 32, frameHeight: 40 });
    this.load.image('mouse', 'assets/sprites/mouse.png');
    this.load.spritesheet('mouseWalk', 'assets/sprites/mouse-walk.png', { frameWidth: 24, frameHeight: 24 });
    this.load.image('candleMouse', 'assets/sprites/candle-mouse.png');
    this.load.image('fastMouse', 'assets/sprites/fast-mouse.png');
    this.load.image('king', 'assets/sprites/mouse-king.png');
    this.load.image('snowball', 'assets/sprites/snowball.png');
    this.load.image('flake', 'assets/sprites/flake.png');
    this.load.image('wall', 'assets/sprites/snow-wall.png');
    this.load.image('snowman', 'assets/sprites/snowman.png');
    this.load.image('tree', 'assets/sprites/christmas-tree.png');
    this.load.image('gifts', 'assets/sprites/gifts.png');
    this.load.image('mouseHole', 'assets/sprites/mouse-hole.png');
    this.load.image('fireplace', 'assets/sprites/fireplace.png');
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
    drawSprites(this);
    this.createPlayerWalkAnimations();

    this.scene.start('Menu');
  }

  createPlayerWalkAnimations() {
    const directions = ['down', 'left', 'right', 'up'];
    directions.forEach((direction, row) => {
      const key = `player-walk-${direction}`;
      if (this.anims.exists(key)) return;
      this.anims.create({
        key,
        frames: this.anims.generateFrameNumbers('playerWalk', { start: row * 4, end: row * 4 + 3 }),
        frameRate: 10,
        repeat: -1,
      });
    });
  }
}

