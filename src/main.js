// Владелец: Участник 1. Точка входа: настройки игры и список сцен.
import { CONFIG } from './config.js';
import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { IntroScene } from './scenes/IntroScene.js';
import { GameScene } from './scenes/GameScene.js';
import { ResultScene } from './scenes/ResultScene.js';

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: CONFIG.width,
  height: CONFIG.height,
  backgroundColor: '#5b3a29', // деревянный пол гостиной — виден там, где нет снега
  physics: { default: 'arcade' },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  roundPixels: true, // спрайты стоят ровно на пикселях — пиксель-арт не расплывается при движении
  // Первая сцена в списке запускается автоматически.
  scene: [BootScene, MenuScene, IntroScene, GameScene, ResultScene],
});
