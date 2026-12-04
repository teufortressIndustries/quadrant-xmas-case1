// Владелец: Участник 3. Экран результата: победа/поражение, очки, рекорд, финал с принцем, перезапуск.
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { makeButton } from '../ui/Button.js';
import { TITLE_FONT, TEXT_FONT, TEXT_RES } from '../ui/Fonts.js';
import { addLivingRoomBg, addFallingSnow, addMagicSparks, setCrisp } from '../ui/Decor.js';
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

    addLivingRoomBg(this, { darkness: 0.68 });
    addFallingSnow(this);
    if (this.win) addMagicSparks(this, 240, 720);
    new Sound(this).play(this.win ? 'win' : 'lose');

    this.drawCard(cx);

    const top = this.win ? 92 : 185;
    this.add.text(cx, top, t(this.win ? 'win' : 'lose'), {
      fontFamily: TITLE_FONT, fontSize: '46px', color: '#fdf3d0', stroke: '#3a0d14', strokeThickness: 6, resolution: TEXT_RES,
    }).setOrigin(0.5);
    this.add.text(cx, top + 62, `${t('score')}: ${this.score}   ${t('best')}: ${best}`, {
      fontFamily: TEXT_FONT, fontSize: '26px', color: '#f4c95d', stroke: '#000000', strokeThickness: 4, resolution: TEXT_RES,
    }).setOrigin(0.5);

    if (this.score > oldBest && this.score > 0) {
      const badge = this.add.text(cx, top + 100, t('newBest'), {
        fontFamily: TEXT_FONT, fontSize: '22px', color: '#f5b041', stroke: '#000000', strokeThickness: 4, resolution: TEXT_RES,
      }).setOrigin(0.5);
      this.tweens.add({ targets: badge, scale: 1.08, duration: 600, yoyo: true, repeat: -1 });
    }

    if (this.win) this.showPrince(cx);

    makeButton(this, cx, 495, t('again'), () => this.scene.start('Game'));
    makeButton(this, cx, 570, t('menu'), () => this.scene.start('Menu'));
  }

  drawCard(cx) {
    const top = this.win ? 42 : 128;
    const height = this.win ? 405 : 220;
    const g = this.add.graphics();
    g.fillStyle(0x090d1e, 0.82).fillRoundedRect(cx - 350, top, 700, height, 12);
    g.lineStyle(2, 0xf4c95d, 0.65).strokeRoundedRect(cx - 350, top, 700, height, 12);
  }

  showPrince(cx) {
    const key = this.textures.exists('prince') ? 'prince' : 'player';
    setCrisp(this, key);
    this.add.circle(cx, 286, 85, 0xf4c95d, 0.2).setBlendMode(Phaser.BlendModes.ADD);

    const img = this.add.image(cx, 286, key).setAlpha(0);
    const targetScale = 130 / img.height;
    img.setScale(0);
    this.tweens.add({ targets: img, alpha: 1, scale: targetScale, duration: 800, ease: 'Back.easeOut' });

    this.add.text(cx, 396, t('princeStory'), {
      fontFamily: TEXT_FONT,
      fontSize: '21px',
      color: '#fdebd0',
      resolution: TEXT_RES,
      stroke: '#000000',
      strokeThickness: 4,
      align: 'center',
      wordWrap: { width: 650 },
    }).setOrigin(0.5);
  }
}
