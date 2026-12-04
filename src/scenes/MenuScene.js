// Владелец: Участник 3. Стартовый экран: ночная сцена, ёлка с гирляндой, заголовок, кнопка игры и языки.
import { CONFIG } from '../config.js';
import { t, getLanguage, setLanguage } from '../i18n.js';
import { addBackground, addFallingSnow } from '../ui/Decor.js';
import { addChristmasTree } from '../ui/ChristmasTree.js';
import { makeButton } from '../ui/Button.js';
import { loadFonts, TITLE_FONT, TEXT_FONT } from '../ui/Fonts.js';
import { Sound } from '../systems/Sound.js';

const LANGS = [
  { code: 'ru', label: 'РУС' },
  { code: 'kk', label: 'ҚАЗ' },
  { code: 'en', label: 'ENG' },
];

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  preload() {
    loadFonts(this);
  }

  create() {
    const cx = CONFIG.width / 2;
    this.leaving = false;
    this.cameras.main.fadeIn(500, 0, 0, 0);
    // Края темнее — взгляд идёт в центр; эффект доступен только в WebGL.
    if (this.renderer.type === Phaser.WEBGL) this.cameras.main.postFX.addVignette(0.5, 0.5, 0.9, 0.35);

    addBackground(this, 'menuBg');
    addFallingSnow(this);
    addChristmasTree(this, 150, 545);

    this.createTitle(cx);
    makeButton(this, cx, 340, t('play'), () => this.startGame());
    this.createLanguageSwitch(cx, 420);
    this.createBestAndHint(cx);

    new Sound(this).music('music');
  }

  createTitle(cx) {
    this.add.text(cx, 95, t('titleSmall').toUpperCase(), {
      fontFamily: TEXT_FONT, fontSize: '26px', color: '#f4c95d',
    }).setLetterSpacing(10).setOrigin(0.5);

    const g = this.add.graphics();
    g.lineStyle(2, 0xf4c95d, 0.8).lineBetween(cx - 170, 125, cx - 30, 125).lineBetween(cx + 30, 125, cx + 170, 125);
    g.fillStyle(0xf4c95d, 0.9).fillPoints([{ x: cx, y: 117 }, { x: cx + 8, y: 125 }, { x: cx, y: 133 }, { x: cx - 8, y: 125 }], true);

    const title = this.add.text(cx, 190, t('titleBig'), {
      fontFamily: TITLE_FONT,
      fontSize: '64px',
      stroke: '#3a0d14',
      strokeThickness: 8,
      align: 'center',
      wordWrap: { width: 700 },
      shadow: { offsetX: 0, offsetY: 6, color: '#000000', blur: 12, fill: true, stroke: true },
    }).setOrigin(0.5);

    const gradient = title.context.createLinearGradient(0, 0, 0, title.height);
    gradient.addColorStop(0, '#fff6d8');
    gradient.addColorStop(0.55, '#f4c95d');
    gradient.addColorStop(1, '#c8892a');
    title.setFill(gradient);

    this.tweens.add({ targets: title, scale: 1.03, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  createLanguageSwitch(cx, y) {
    const active = getLanguage();
    LANGS.forEach((item, i) => {
      const x = cx - 90 + i * 90;
      const isCurrent = item.code === active;
      const label = this.add.text(x, y, item.label, {
        fontFamily: TEXT_FONT, fontSize: '22px', color: isCurrent ? '#f4c95d' : '#9aa6c4',
      }).setOrigin(0.5);

      if (isCurrent) {
        this.add.graphics().lineStyle(2, 0xf4c95d, 1).lineBetween(x - 18, y + 16, x + 18, y + 16);
      } else {
        label.setInteractive({ useHandCursor: true });
        label.on('pointerover', () => label.setColor('#ffffff'));
        label.on('pointerout', () => label.setColor('#9aa6c4'));
        label.on('pointerdown', () => { setLanguage(item.code); this.scene.restart(); });
      }
      if (i < 2) this.add.text(x + 45, y, '·', { fontFamily: TEXT_FONT, fontSize: '22px', color: '#5c6890' }).setOrigin(0.5);
    });
  }

  createBestAndHint(cx) {
    const best = Number(localStorage.getItem('best') || 0);
    if (best > 0) {
      this.add.text(cx, 470, `${t('best')}: ${best}`, { fontFamily: TEXT_FONT, fontSize: '20px', color: '#d5dbec' }).setOrigin(0.5);
    }

    const hint = this.add.text(cx, 612, t('pressEnter'), {
      fontFamily: TEXT_FONT, fontSize: '18px', color: '#2c3e6b',
    }).setOrigin(0.5);
    this.tweens.add({ targets: hint, alpha: 0.35, duration: 1100, yoyo: true, repeat: -1 });
    this.input.keyboard.once('keydown-ENTER', () => this.startGame());
  }

  // Плавное затемнение перед сменой сцены; флаг защищает от двойного нажатия.
  startGame() {
    if (this.leaving) return;
    this.leaving = true;
    // Комикс показываем, если тимлид уже добавил IntroScene в main.js; иначе сразу в бой.
    const next = this.scene.get('Intro') ? 'Intro' : 'Game';
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(next));
  }
}
