// Владелец: Участник 3. Экран результата: победа/поражение, очки, рекорд, финал с принцем, перезапуск.
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { makeButton } from '../ui/Button.js';
import { TITLE_FONT, TEXT_FONT, TEXT_RES } from '../ui/Fonts.js';
import { addBackground, addFallingSnow } from '../ui/Decor.js';
import { Sound } from '../systems/Sound.js';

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
    this.cameras.main.fadeIn(400, 0, 0, 0);
    const oldBest = Number(localStorage.getItem('best') || 0);
    const best = Math.max(this.score, oldBest);
    localStorage.setItem('best', best);

    addBackground(this, 'menuBg', { overlay: 'center' });
    addFallingSnow(this);
    new Sound(this).play(this.win ? 'win' : 'lose');

    const top = this.win ? 90 : 190;
    this.add.text(cx, top, t(this.win ? 'win' : 'lose'), {
      fontFamily: TITLE_FONT, fontSize: '48px', color: '#fdf3d0', stroke: '#3a0d14', strokeThickness: 6, resolution: TEXT_RES,
    }).setOrigin(0.5);
    this.add.text(cx, top + 65, `${t('score')}: ${this.score}   ${t('best')}: ${best}`, {
      fontFamily: TEXT_FONT, fontSize: '28px', color: '#f7dc6f', stroke: '#000000', strokeThickness: 4, resolution: TEXT_RES,
    }).setOrigin(0.5);

    if (this.score > oldBest && this.score > 0) {
      const badge = this.add.text(cx, top + 105, t('newBest'), {
        fontFamily: TEXT_FONT, fontSize: '24px', color: '#f5b041', stroke: '#000000', strokeThickness: 4, resolution: TEXT_RES,
      }).setOrigin(0.5);
      this.tweens.add({ targets: badge, scale: 1.1, duration: 600, yoyo: true, repeat: -1 });
    }

    if (this.win) this.showPrince(cx);

    makeButton(this, cx, 490, t('again'), () => this.scene.start('Game'));
    makeButton(this, cx, 570, t('menu'), () => this.scene.start('Menu'));
  }

  showPrince(cx) {
    const key = this.textures.exists('prince') ? 'prince' : 'player';
    const img = this.add.image(cx, 290, key).setAlpha(0);
    const targetScale = 140 / img.height;
    img.setScale(0);
    this.tweens.add({ targets: img, alpha: 1, scale: targetScale, duration: 800, ease: 'Back.easeOut' });

    this.add.text(cx, 400, t('princeStory'), {
      fontFamily: TEXT_FONT,
      fontSize: '22px',
      color: '#fdebd0',
      resolution: TEXT_RES,
      stroke: '#000000',
      strokeThickness: 4,
      align: 'center',
      wordWrap: { width: 760 },
    }).setOrigin(0.5);
  }
}
