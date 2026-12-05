// Владелец: Участник 3. Стартовый экран: живая пиксель-арт диорама в гостиной, заголовок, кнопка игры, языки и звук.
import { CONFIG } from '../config.js';
import { t, getLanguage, setLanguage } from '../i18n.js';
import { addLivingRoomBg, addFallingSnow, addMagicSparks, setCrisp } from '../ui/Decor.js';
import { makeButton } from '../ui/Button.js';
import { TITLE_FONT, TEXT_FONT, TEXT_RES } from '../ui/Fonts.js';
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
    if (!this.textures.exists('livingRoomBg')) this.load.image('livingRoomBg', 'assets/sprites/living-room.png');
  }

  create() {
    const cx = CONFIG.width / 2;
    this.sound.mute = localStorage.getItem('muted') === '1';
    this.leaving = false;
    this.cameras.main.fadeIn(450, 0, 0, 0);

    addLivingRoomBg(this, { darkness: 0.56 });
    this.createDiorama();
    addMagicSparks(this, 85, 250);
    addFallingSnow(this);

    // Мягкий тёмный акцент по центру, чтобы заголовок и кнопки читались поверх ковра.
    this.add.graphics().fillStyle(0x070a14, 0.44).fillRoundedRect(cx - 260, 74, 520, 445, 28);

    this.createTitle(cx);
    makeButton(this, cx, 345, t('play'), () => this.startGame());
    this.createLanguageSwitch(cx, 424);
    this.createBestAndHint(cx);
    this.createMuteButton();

    new Sound(this).music('music');
  }

  createDiorama() {
    this.add.circle(168, 425, 115, 0xffd36b, 0.22).setBlendMode(Phaser.BlendModes.ADD);
    ['tree', 'player', 'snowball', 'snowman', 'candleMouse'].forEach((k) => setCrisp(this, k));

    this.add.image(168, 425, 'tree').setScale(2.6);
    const hero = this.add.image(256, 488, 'player').setScale(2.2);
    this.tweens.add({ targets: hero, y: 484, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.add.image(294, 510, 'snowball').setScale(0.9);

    const snowman = this.add.image(795, 455, 'snowman').setScale(2.1);
    this.tweens.add({ targets: snowman, angle: { from: -3, to: 3 }, duration: 1400, yoyo: true, repeat: -1 });
    this.add.image(735, 535, 'candleMouse').setScale(1.9).setFlipX(true);
    this.add.circle(735, 528, 34, 0xff9933, 0.28).setBlendMode(Phaser.BlendModes.ADD);
  }

  createTitle(cx) {
    this.add.text(cx, 104, t('titleSmall').toUpperCase(), {
      fontFamily: TEXT_FONT,
      fontSize: '20px',
      color: '#f4c95d',
      resolution: TEXT_RES,
      shadow: { offsetX: 0, offsetY: 2, color: '#000000', blur: 6, fill: true },
    }).setLetterSpacing(9).setOrigin(0.5);

    const g = this.add.graphics();
    g.lineStyle(1.5, 0xf4c95d, 0.8).lineBetween(cx - 140, 132, cx - 20, 132).lineBetween(cx + 20, 132, cx + 140, 132);
    g.fillStyle(0xf4c95d, 0.95).fillPoints([{ x: cx, y: 125 }, { x: cx + 7, y: 132 }, { x: cx, y: 139 }, { x: cx - 7, y: 132 }], true);

    const bigText = t('titleBig');
    const title = this.add.text(cx, 205, bigText, {
      fontFamily: TITLE_FONT,
      fontSize: bigText.length > 16 ? '48px' : '60px',
      resolution: TEXT_RES,
      stroke: '#260b10',
      strokeThickness: 5,
      align: 'center',
      wordWrap: { width: 560 },
      shadow: { offsetX: 0, offsetY: 6, color: '#000000', blur: 16, fill: true, stroke: true },
    }).setOrigin(0.5);

    const gradient = title.context.createLinearGradient(0, 0, 0, title.height);
    gradient.addColorStop(0, '#fff9e6');
    gradient.addColorStop(0.55, '#f4c95d');
    gradient.addColorStop(1, '#c88628');
    title.setFill(gradient);
  }

  createLanguageSwitch(cx, y) {
    const pill = this.add.graphics();
    pill.fillStyle(0x090d1e, 0.72).fillRoundedRect(cx - 125, y - 19, 250, 38, 8);
    pill.lineStyle(1, 0xf4c95d, 0.4).strokeRoundedRect(cx - 125, y - 19, 250, 38, 8);

    const active = getLanguage();
    LANGS.forEach((item, i) => {
      const x = cx - 80 + i * 80;
      const isCurrent = item.code === active;
      const label = this.add.text(x, y, item.label, {
        fontFamily: TEXT_FONT, fontSize: '20px', color: isCurrent ? '#f4c95d' : '#c0cbe0', resolution: TEXT_RES,
      }).setOrigin(0.5);

      if (isCurrent) {
        this.add.graphics().lineStyle(2, 0xf4c95d, 1).lineBetween(x - 16, y + 13, x + 16, y + 13);
      } else {
        label.setInteractive({ useHandCursor: true });
        label.on('pointerover', () => label.setColor('#ffffff'));
        label.on('pointerout', () => label.setColor('#c0cbe0'));
        label.on('pointerdown', () => { setLanguage(item.code); this.scene.restart(); });
      }
      if (i < 2) this.add.text(x + 40, y, '·', { fontFamily: TEXT_FONT, fontSize: '20px', color: '#5c6890', resolution: TEXT_RES }).setOrigin(0.5);
    });
  }

  createBestAndHint(cx) {
    const best = Number(localStorage.getItem('best') || 0);
    if (best > 0) {
      const text = this.add.text(cx, 480, `${t('best')}: ${best}`, {
        fontFamily: TEXT_FONT, fontSize: '18px', color: '#f4e6c8', resolution: TEXT_RES,
      }).setOrigin(0.5).setDepth(2);
      const pw = text.width + 32;
      const pill = this.add.graphics().setDepth(1);
      pill.fillStyle(0x090d1e, 0.72).fillRoundedRect(cx - pw / 2, 464, pw, 32, 8);
      pill.lineStyle(1, 0xf4c95d, 0.4).strokeRoundedRect(cx - pw / 2, 464, pw, 32, 8);
    }

    const hint = this.add.text(cx, 594, t('pressEnter'), {
      fontFamily: TEXT_FONT,
      fontSize: '16px',
      color: '#e8dec8',
      resolution: TEXT_RES,
      shadow: { offsetX: 0, offsetY: 2, color: '#000000', blur: 4, fill: true },
    }).setOrigin(0.5);
    this.tweens.add({ targets: hint, alpha: { from: 0.95, to: 0.55 }, duration: 1100, yoyo: true, repeat: -1 });
    this.input.keyboard.once('keydown-ENTER', () => this.startGame());

    // Музыка по лицензии CC BY — автора обязательно указать в игре.
    this.add.text(cx, 624, t('musicCredit'), {
      fontFamily: TEXT_FONT, fontSize: '12px', color: '#8f9bb8', resolution: TEXT_RES,
    }).setOrigin(0.5);
  }

  createMuteButton() {
    const [x, y] = [CONFIG.width - 42, 38];
    const bg = this.add.circle(x, y, 22, 0x090d1e, 0.72).setStrokeStyle(1.5, 0xf4c95d, 0.55).setInteractive({ useHandCursor: true });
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
    this.input.keyboard.on('keydown-M', (event) => {
      if (!event.repeat) toggle(); // зажатая M не щёлкает звук много раз
    });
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
