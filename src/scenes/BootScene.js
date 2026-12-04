// Владелец: Участник 4 (арт) и Участник 3 (звук).
// Загрузка картинок и звуков. Пока настоящих файлов нет, рисуем простые
// фигуры-заглушки, чтобы игра работала уже сейчас.

import { drawSprites } from '../art/SpriteArt.js';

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
    this.load.audio('music', 'assets/audio/music.mp3');
  }

  create() {
    drawSprites(this);

    this.scene.start('Menu');
  }
}

