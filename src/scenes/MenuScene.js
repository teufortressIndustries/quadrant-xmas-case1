// Владелец: Участник 3. Стартовый экран: фото-фон с ёлкой, золотая типографика, кнопка игры, языки и звук.
import { CONFIG } from '../config.js';
import { t, getLanguage, setLanguage } from '../i18n.js';
import { addBackground, addFallingSnow, addMagicSparks } from '../ui/Decor.js';
import { makeButton } from '../ui/Button.js';
import { loadFonts, TITLE_FONT, TEXT_FONT, TEXT_RES } from '../ui/Fonts.js';
import { Sound } from '../systems/Sound.js';

const LANGS = [
  { code: 'ru', label: 'РУС' },
  { code: 'kk', label: 'ҚАЗ' },
  { code: 'en', label: 'ENG' },
];
const RIGHT_X = 640;

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  preload() {
    loadFonts(this);
    if (!this.textures.exists('menuBg')) this.load.image('menuBg', 'assets/ui/menu_bg.jpg');
  }

  create() {
    this.sound.mute = localStorage.getItem('muted') === '1';
    this.leaving = false;
    this.cameras.main.fadeIn(500, 0, 0, 0);

    addBackground(this, 'menuBg', { animate: true, overlay: 'right' });
    addMagicSparks(this);
    addFallingSnow(this);

    this.createTitle(RIGHT_X);
    makeButton(this, RIGHT_X, 365, t('play'), () => this.startGame());
    this.createLanguageSwitch(RIGHT_X, 445);
    this.createBestAndHint(RIGHT_X);
    this.createMuteButton();

    new Sound(this).music('music');
  }

  createTitle(rx) {
    this.add.text(rx, 118, t('titleSmall').toUpperCase(), {
      fontFamily: TEXT_FONT,
      fontSize: '20px',
      color: '#f4c95d',
      resolution: TEXT_RES,
      shadow: { offsetX: 0, offsetY: 2, color: '#000000', blur: 6, fill: true },
    }).setLetterSpacing(9).setOrigin(0.5);

    const g = this.add.graphics();
    g.lineStyle(1.5, 0xf4c95d, 0.75).lineBetween(rx - 140, 146, rx - 20, 146).lineBetween(rx + 20, 146, rx + 140, 146);
    g.fillStyle(0xf4c95d, 0.9).fillPoints([{ x: rx, y: 139 }, { x: rx + 7, y: 146 }, { x: rx, y: 153 }, { x: rx - 7, y: 146 }], true);

    const bigText = t('titleBig');
    const title = this.add.text(rx, 232, bigText, {
      fontFamily: TITLE_FONT,
      fontSize: bigText.length > 16 ? '48px' : '58px',
      resolution: TEXT_RES,
      stroke: '#260b10',
      strokeThickness: 4,
      align: 'center',
      wordWrap: { width: 500 },
      shadow: { offsetX: 0, offsetY: 6, color: '#000000', blur: 16, fill: true, stroke: true },
    }).setOrigin(0.5);

    const gradient = title.context.createLinearGradient(0, 0, 0, title.height);
    gradient.addColorStop(0, '#fff9e6');
    gradient.addColorStop(0.55, '#f4c95d');
    gradient.addColorStop(1, '#c88628');
    title.setFill(gradient);
  }

  createLanguageSwitch(rx, y) {
    const active = getLanguage();
    LANGS.forEach((item, i) => {
      const x = rx - 80 + i * 80;
      const isCurrent = item.code === active;
      const label = this.add.text(x, y, item.label, {
        fontFamily: TEXT_FONT, fontSize: '21px', color: isCurrent ? '#f4c95d' : '#b8c4de', resolution: TEXT_RES,
      }).setOrigin(0.5);

      if (isCurrent) {
        this.add.graphics().lineStyle(2, 0xf4c95d, 1).lineBetween(x - 16, y + 15, x + 16, y + 15);
      } else {
        label.setInteractive({ useHandCursor: true });
        label.on('pointerover', () => label.setColor('#ffffff'));
        label.on('pointerout', () => label.setColor('#b8c4de'));
        label.on('pointerdown', () => { setLanguage(item.code); this.scene.restart(); });
      }
      if (i < 2) this.add.text(x + 40, y, '·', { fontFamily: TEXT_FONT, fontSize: '21px', color: '#5c6890', resolution: TEXT_RES }).setOrigin(0.5);
    });
  }

  createBestAndHint(rx) {
    const best = Number(localStorage.getItem('best') || 0);
    if (best > 0) {
      const text = this.add.text(rx, 498, `${t('best')}: ${best}`, {
        fontFamily: TEXT_FONT, fontSize: '18px', color: '#f4e6c8', resolution: TEXT_RES,
      }).setOrigin(0.5).setDepth(2);
      const pw = text.width + 32;
      const pill = this.add.graphics().setDepth(1);
      pill.fillStyle(0x0a1024, 0.55).fillRoundedRect(rx - pw / 2, 498 - 16, pw, 32, 16);
      pill.lineStyle(1, 0xf4c95d, 0.35).strokeRoundedRect(rx - pw / 2, 498 - 16, pw, 32, 16);
    }

    const hint = this.add.text(rx, 588, t('pressEnter'), {
      fontFamily: TEXT_FONT,
      fontSize: '16px',
      color: '#e8dec8',
      resolution: TEXT_RES,
      shadow: { offsetX: 0, offsetY: 2, color: '#000000', blur: 4, fill: true },
    }).setOrigin(0.5);
    this.tweens.add({ targets: hint, alpha: { from: 0.95, to: 0.55 }, duration: 1100, yoyo: true, repeat: -1 });
    this.input.keyboard.once('keydown-ENTER', () => this.startGame());
  }

  createMuteButton() {
    const [x, y] = [CONFIG.width - 42, 38];
    const bg = this.add.circle(x, y, 22, 0x0a1024, 0.6).setStrokeStyle(1.5, 0xf4c95d, 0.5).setInteractive({ useHandCursor: true });
    const icon = this.add.text(x, y, '♪', { fontFamily: TEXT_FONT, fontSize: '22px', color: '#f4c95d', resolution: TEXT_RES }).setOrigin(0.5);
    const slash = this.add.graphics().lineStyle(2.5, 0xe74c3c, 1).lineBetween(x - 10, y + 10, x + 10, y - 10);

    const refresh = () => {
      icon.setColor(this.sound.mute ? '#7b879e' : '#f4c95d');
      slash.setVisible(this.sound.mute);
    };
    const toggle = () => {
      this.sound.mute = !this.sound.mute;
      localStorage.setItem('muted', this.sound.mute ? '1' : '0');
      refresh();
    };

    refresh();
    bg.on('pointerdown', toggle);
    this.input.keyboard.on('keydown-M', toggle);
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
