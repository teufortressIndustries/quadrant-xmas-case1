// Владелец: Участник 3. Стартовый экран: название, «Играть», выбор языка.
import { CONFIG } from '../config.js';
import { t, nextLanguage } from '../i18n.js';
import { addBackground, addFallingSnow } from '../ui/Decor.js';
import { Sound } from '../systems/Sound.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    const cx = CONFIG.width / 2;
    addBackground(this, 'menuBg');
    addFallingSnow(this);

    const title = this.add.text(cx, 170, t('title'), {
      fontSize: '56px',
      color: '#fdebd0',
      stroke: '#7b241c',
      strokeThickness: 8,
      align: 'center',
      wordWrap: { width: CONFIG.width - 80 },
      shadow: { offsetX: 0, offsetY: 4, color: '#000000', blur: 8, fill: true },
    }).setOrigin(0.5);

    this.tweens.add({ targets: title, scale: 1.05, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // Комикс показываем, если тимлид уже добавил IntroScene в main.js; иначе сразу в бой.
    makeButton(this, cx, 330, t('play'), () => this.scene.start(this.scene.get('Intro') ? 'Intro' : 'Game'));
    makeButton(this, cx, 410, t('language'), () => {
      nextLanguage();
      this.scene.restart();
    });

    new Sound(this).music('music');
  }
}

export function makeButton(scene, x, y, label, onClick) {
  const button = scene.add
    .text(x, y, label, { fontSize: '32px', color: '#ffffff', backgroundColor: '#b03a2e', padding: { x: 24, y: 10 } })
    .setOrigin(0.5)
    .setInteractive({ useHandCursor: true });

  button.on('pointerover', () => button.setBackgroundColor('#cb4335'));
  button.on('pointerout', () => button.setBackgroundColor('#b03a2e'));
  button.on('pointerdown', onClick);
  return button;
}
