// Владелец: Участник 3. Стартовый экран: название, «Играть», выбор языка.
import { CONFIG } from '../config.js';
import { t, nextLanguage } from '../i18n.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    const cx = CONFIG.width / 2;

    this.add.text(cx, 180, t('title'), { fontSize: '48px', color: '#ffffff' }).setOrigin(0.5);

    makeButton(this, cx, 330, t('play'), () => this.scene.start('Game'));
    makeButton(this, cx, 410, t('language'), () => {
      nextLanguage();
      this.scene.restart();
    });

    // TODO(3): фон, падающий снег, музыка меню.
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
