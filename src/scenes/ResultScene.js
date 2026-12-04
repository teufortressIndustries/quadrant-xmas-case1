// Владелец: Участник 3. Экран результата: победа/поражение, очки, рекорд, перезапуск.
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { makeButton } from './MenuScene.js';

export class ResultScene extends Phaser.Scene {
  constructor() {
    super('Result');
  }

  init(data) {
    this.win = data.win;
    this.score = data.score;
  }

  create() {
    const cx = CONFIG.width / 2;
    const best = Math.max(this.score, Number(localStorage.getItem('best') || 0));
    localStorage.setItem('best', best);

    this.add.text(cx, 180, t(this.win ? 'win' : 'lose'), { fontSize: '44px', color: '#ffffff' }).setOrigin(0.5);
    this.add.text(cx, 250, `${t('score')}: ${this.score}   ${t('best')}: ${best}`, { fontSize: '28px', color: '#f7dc6f' }).setOrigin(0.5);

    makeButton(this, cx, 360, t('again'), () => this.scene.start('Game'));
    makeButton(this, cx, 440, t('menu'), () => this.scene.start('Menu'));
  }
}
