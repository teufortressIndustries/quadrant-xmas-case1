// Владелец: Участник 3. Экран результата: победа/поражение, очки, рекорд, финал с принцем, перезапуск.
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { makeButton } from '../ui/Button.js';
import { TITLE_FONT, TEXT_FONT, TEXT_RES } from '../ui/Fonts.js';
import { addLivingRoomBg, addFallingSnow, addMagicSparks, setCrisp } from '../ui/Decor.js';
import { Sound } from '../systems/Sound.js';

const CARD_TEXT_WIDTH = 660; // карточка 700 px минус поля по краям

export class ResultScene extends Phaser.Scene {
  constructor() {
    super('Result');
  }

  init(data) {
    this.win = data.win;
    this.score = data.score;
    this.timeMs = data.timeMs ?? 0;
    this.kills = data.kills ?? 0;
    this.strikes = data.strikes ?? 0;
    this.bestCombo = data.bestCombo ?? 0;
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

    const top = this.win ? 68 : 152;
    const title = this.add.text(cx, top, t(this.win ? 'win' : 'lose'), {
      fontFamily: TITLE_FONT, fontSize: '46px', color: '#fdf3d0', stroke: '#3a0d14', strokeThickness: 6, resolution: TEXT_RES,
    }).setOrigin(0.5);
    // Длинная фраза (например, на казахском) не должна вылезать за карточку шириной 700.
    if (title.width > CARD_TEXT_WIDTH) title.setScale(CARD_TEXT_WIDTH / title.width);
    this.add.text(cx, top + 56, `${t('score')}: ${this.score}   ${t('best')}: ${best}`, {
      fontFamily: TEXT_FONT, fontSize: '26px', color: '#f4c95d', stroke: '#000000', strokeThickness: 4, resolution: TEXT_RES,
    }).setOrigin(0.5);

    if (this.score > oldBest && this.score > 0) {
      const badge = this.add.text(cx, top + 90, t('newBest'), {
        fontFamily: TEXT_FONT, fontSize: '22px', color: '#f5b041', stroke: '#000000', strokeThickness: 4, resolution: TEXT_RES,
      }).setOrigin(0.5);
      this.tweens.add({ targets: badge, scale: 1.08, duration: 600, yoyo: true, repeat: -1 });
    }

    if (this.win) this.showPrince(cx);
    this.showStats(cx, this.win ? 416 : 326);

    makeButton(this, cx, 495, t('again'), () => this.scene.start('Game'));
    makeButton(this, cx, 570, t('menu'), () => this.scene.start('Menu'));
  }

  drawCard(cx) {
    const top = this.win ? 26 : 100;
    const height = this.win ? 428 : 290;
    const g = this.add.graphics();
    g.fillStyle(0x090d1e, 0.82).fillRoundedRect(cx - 350, top, 700, height, 12);
    g.lineStyle(2, 0xf4c95d, 0.65).strokeRoundedRect(cx - 350, top, 700, height, 12);
  }

  showPrince(cx) {
    const key = this.textures.exists('prince') ? 'prince' : 'player';
    setCrisp(this, key);
    this.add.circle(cx, 242, 85, 0xf4c95d, 0.2).setBlendMode(Phaser.BlendModes.ADD);

    const img = this.add.image(cx, 242, key).setAlpha(0);
    const targetScale = 130 / img.height;
    img.setScale(0);
    this.tweens.add({ targets: img, alpha: 1, scale: targetScale, duration: 800, ease: 'Back.easeOut' });

    this.add.text(cx, 346, t('princeStory'), {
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

  showStats(cx, y) {
    const seconds = Math.round(this.timeMs / 1000);
    const line1 = `${t('statTime')}: ${seconds} ${t('sec')}   •   ${t('statKills')}: ${this.kills}`;
    const line2 = `${t('statStrikes')}: ${this.strikes}   •   ${t('statBestCombo')}: ${this.bestCombo}`;
    this.add.text(cx, y, `${line1}\n${line2}`, {
      fontFamily: TEXT_FONT,
      fontSize: '20px',
      color: '#d7e0f0',
      stroke: '#000000',
      strokeThickness: 4,
      resolution: TEXT_RES,
      align: 'center',
      lineSpacing: 6,
    }).setOrigin(0.5);
  }
}
