// Владелец: Участник 3. Стартовый экран: живая пиксель-арт диорама в гостиной, заголовок, кнопка игры, языки и звук.
import { CONFIG } from '../config.js';
import { t, getLanguage, setLanguage } from '../i18n.js';
import { addLivingRoomBg, addFallingSnow, addMagicSparks, addPanel, setCrisp } from '../ui/Decor.js';
import { makeButton } from '../ui/Button.js';
import { Leaderboard } from '../ui/Leaderboard.js';
import { TITLE_FONT, TEXT_FONT, TEXT_RES } from '../ui/Fonts.js';
import { Sound } from '../systems/Sound.js';
import { getSnowQuality, cycleSnowQuality } from '../systems/SnowQuality.js';

const LANGS = ['ru', 'kk', 'en'];
const QUALITY_LABELS = { low: 'qualityLow', medium: 'qualityMedium', high: 'qualityHigh' };
const PANEL = { top: 69, width: 540, height: 468 };
const MODE_BUTTON_W = 240; // обе кнопки режимов одной ширины, чтобы ряд выглядел ровно
const ROW_GAP = 14;
const TITLE = {
  y: 224, size: 72, width: 492, height: 150, stroke: '#2c1012', thickness: 6,
  highlight: '#fff2bb', gold: '#f4c95d', amber: '#cc8e3a', midpoint: 0.55,
  minAlpha: 0.88, shimmerMs: 1700, enterScale: 0.85, enterMs: 600,
};
const GLOW = { color: '#ffd36b', scale: 1.04, minAlpha: 0.15, maxAlpha: 0.4 };
const STAR = {
  offsetY: 16, haloRadius: 24, haloColor: 0xffd36b,
  haloAlpha: 0.55, haloMinAlpha: 0.1, pulseMs: 900,
};
const ENTER = { rise: 20, duration: 400, playDelay: 250, langDelay: 350 };

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  preload() {
    if (!this.cache.audio.exists('clockBell')) this.load.audio('clockBell', 'assets/audio/clockBell.wav');
  }

  create() {
    const cx = CONFIG.width / 2;
    this.leaving = false;
    this.board = null;
    this.cameras.main.fadeIn(450, 0, 0, 0);

    addLivingRoomBg(this, { darkness: 0.56 });
    addPanel(this, cx - PANEL.width / 2, PANEL.top, PANEL.width, PANEL.height);
    this.createDiorama();
    addMagicSparks(this, 85, 250);
    addFallingSnow(this);

    this.createTitle(cx);
    const playBtn = makeButton(this, cx, 334, t('play'), () => this.startGame());
    this.animateRise(playBtn, 334, ENTER.playDelay);
    this.createModeButtons(cx, 398);
    const langGroup = this.createLanguageSwitch(cx, 454);
    this.animateRise(langGroup, 0, ENTER.langDelay);
    this.createBestAndHint(cx);
    this.createSnowQualityButton();
    this.createMuteButton();

    new Sound(this).music('music');
  }

  // Два режима под «Играть»: одинаковой ширины, ровно по центру.
  createModeButtons(cx, y) {
    const offset = (MODE_BUTTON_W + ROW_GAP) / 2;
    const options = { compact: true, minWidth: MODE_BUTTON_W };
    const quick = makeButton(this, cx - offset, y, t('quickMode'), () => this.startGame({ quick: true }), options);
    const endless = makeButton(this, cx + offset, y, t('endlessMode'), () => this.startGame({ endless: true }), options);
    [quick, endless].forEach((button) => this.animateRise(button, y, ENTER.playDelay + 60));
  }

  openLeaderboard() {
    if (this.board || this.leaving) return;
    this.board = new Leaderboard(this, { readOnly: true, onClose: () => { this.board = null; } });
  }

  createDiorama() {
    this.add.circle(168, 425, 115, 0xffd36b, 0.22).setBlendMode(Phaser.BlendModes.ADD);
    ['tree', 'player', 'snowball', 'snowman', 'candleMouse'].forEach((k) => setCrisp(this, k));

    const tree = this.add.image(168, 425, 'tree').setScale(3);
    this.addTreeStar(tree);
    const hero = this.add.image(256, 488, 'player').setScale(2);
    this.tweens.add({ targets: hero, y: 484, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.add.image(294, 510, 'snowball').setScale(1);

    const snowman = this.add.image(795, 455, 'snowman').setScale(2);
    this.tweens.add({ targets: snowman, angle: { from: -3, to: 3 }, duration: 1400, yoyo: true, repeat: -1 });
    this.add.image(735, 535, 'candleMouse').setScale(2).setFlipX(true);
    this.add.circle(735, 528, 34, 0xff9933, 0.28).setBlendMode(Phaser.BlendModes.ADD);
  }

  addTreeStar(tree) {
    const starY = tree.y - tree.displayHeight / 2 + STAR.offsetY;
    const halo = this.add.circle(tree.x, starY, STAR.haloRadius, STAR.haloColor, STAR.haloAlpha)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: halo, alpha: STAR.haloMinAlpha, duration: STAR.pulseMs, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  animateRise(target, targetY, delay) {
    target.setAlpha(0);
    target.y = targetY + ENTER.rise;
    this.tweens.add({ targets: target, y: targetY, alpha: 1, duration: ENTER.duration, delay, ease: 'Power2' });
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
    this.createGoldTitle(cx);
  }

  createGoldTitle(cx) {
    const style = { fontFamily: TITLE_FONT, fontSize: TITLE.size, resolution: TEXT_RES, align: 'center' };
    const glow = this.add.text(cx, TITLE.y, t('titleBig'), { ...style, color: GLOW.color })
      .setOrigin(0.5).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
    const title = this.add.text(cx, TITLE.y, t('titleBig'), {
      ...style, stroke: TITLE.stroke, strokeThickness: TITLE.thickness,
    }).setOrigin(0.5);

    const baseScale = Math.min(1, TITLE.width / title.width, TITLE.height / title.height);
    const gradient = title.context.createLinearGradient(0, 0, 0, title.height);
    gradient.addColorStop(0, TITLE.highlight);
    gradient.addColorStop(TITLE.midpoint, TITLE.gold);
    gradient.addColorStop(1, TITLE.amber);
    title.setFill(gradient).setScale(baseScale * TITLE.enterScale).setAlpha(0);
    glow.setScale(baseScale * GLOW.scale);

    this.tweens.add({
      targets: title, scale: baseScale, alpha: 1, duration: TITLE.enterMs, ease: 'Back.easeOut',
      onComplete: () => this.tweens.add({ targets: title, alpha: TITLE.minAlpha, duration: TITLE.shimmerMs, yoyo: true, repeat: -1 }),
    });
    this.tweens.add({
      targets: glow, alpha: GLOW.maxAlpha, duration: TITLE.enterMs,
      onComplete: () => this.tweens.add({ targets: glow, alpha: GLOW.minAlpha, duration: TITLE.shimmerMs, yoyo: true, repeat: -1 }),
    });
  }

  createLanguageSwitch(cx, y) {
    const group = this.add.container(0, 0);
    const pill = this.add.graphics();
    pill.fillStyle(0x090d1e, 0.72).fillRoundedRect(cx - 125, y - 19, 250, 38, 8);
    pill.lineStyle(1, 0xf4c95d, 0.4).strokeRoundedRect(cx - 125, y - 19, 250, 38, 8);
    group.add(pill);

    const active = getLanguage();
    LANGS.forEach((code, i) => {
      const x = cx - 80 + i * 80;
      const isCurrent = code === active;
      const label = this.add.text(x, y, t('languageShort', code), {
        fontFamily: TEXT_FONT, fontSize: '20px', color: isCurrent ? '#f4c95d' : '#c0cbe0', resolution: TEXT_RES,
      }).setOrigin(0.5);
      group.add(label);

      if (isCurrent) {
        group.add(this.add.graphics().lineStyle(2, 0xf4c95d, 1).lineBetween(x - 16, y + 13, x + 16, y + 13));
      } else {
        label.setInteractive({ useHandCursor: true });
        label.on('pointerover', () => label.setColor('#ffffff'));
        label.on('pointerout', () => label.setColor('#c0cbe0'));
        label.on('pointerdown', () => { setLanguage(code); this.scene.restart(); });
      }
      if (i < 2) group.add(this.add.text(x + 40, y, '·', { fontFamily: TEXT_FONT, fontSize: '20px', color: '#5c6890', resolution: TEXT_RES }).setOrigin(0.5));
    });
    return group;
  }

  // Свой рекорд и кнопка таблицы рекордов в одном ряду: лучший счёт и где посмотреть все.
  createRecordsRow(cx, y) {
    const button = makeButton(this, cx, y, t('leaderboardBtn'), () => this.openLeaderboard(), { compact: true });
    this.animateRise(button, y, ENTER.langDelay);
    const best = Number(localStorage.getItem('best') || 0);
    if (best <= 0) return;

    const text = this.add.text(0, y, `${t('best')}: ${best}`, {
      fontFamily: TEXT_FONT, fontSize: '18px', color: '#f4e6c8', resolution: TEXT_RES,
    }).setOrigin(0.5).setDepth(2);
    const pw = text.width + 32;
    const left = cx - (pw + ROW_GAP + button.width) / 2;
    text.setX(left + pw / 2);
    button.setX(left + pw + ROW_GAP + button.width / 2);
    const pill = this.add.graphics().setDepth(1);
    pill.fillStyle(0x090d1e, 0.72).fillRoundedRect(left, y - 16, pw, 32, 8);
    pill.lineStyle(1, 0xf4c95d, 0.4).strokeRoundedRect(left, y - 16, pw, 32, 8);
  }

  createBestAndHint(cx) {
    this.createRecordsRow(cx, 506);

    const hint = this.add.text(cx, 594, t('pressEnter'), {
      fontFamily: TEXT_FONT,
      fontSize: '16px',
      color: '#e8dec8',
      resolution: TEXT_RES,
      shadow: { offsetX: 0, offsetY: 2, color: '#000000', blur: 4, fill: true },
    }).setOrigin(0.5);
    this.tweens.add({ targets: hint, alpha: { from: 0.95, to: 0.55 }, duration: 1100, yoyo: true, repeat: -1 });
    this.input.keyboard.on('keydown-ENTER', () => {
      if (!this.board) this.startGame();
    });

    // Музыка по лицензии CC BY — автора обязательно указать в игре.
    this.add.text(cx, 624, t('musicCredit'), {
      fontFamily: TEXT_FONT, fontSize: '12px', color: '#8f9bb8', resolution: TEXT_RES,
    }).setOrigin(0.5);
  }

  createSnowQualityButton() {
    const x = CONFIG.width - 158;
    const y = 38;
    const pill = this.add.graphics();
    pill.fillStyle(0x090d1e, 0.72).fillRoundedRect(x - 80, y - 17, 160, 34, 8);
    pill.lineStyle(1, 0xf4c95d, 0.4).strokeRoundedRect(x - 80, y - 17, 160, 34, 8);
    const caption = (level) => `${t('snowQuality')}: ${t(QUALITY_LABELS[level])}`;
    const label = this.add.text(x, y, caption(getSnowQuality()), {
      fontFamily: TEXT_FONT, fontSize: '18px', color: '#f4c95d', resolution: TEXT_RES,
    }).setOrigin(0.5);
    const button = this.add.zone(x, y, 160, 34).setInteractive({ useHandCursor: true });
    button.on('pointerover', () => label.setColor('#ffffff'));
    button.on('pointerout', () => label.setColor('#f4c95d'));
    button.on('pointerdown', () => label.setText(caption(cycleSnowQuality())));
  }

  createMuteButton() {
    const [x, y] = [CONFIG.width - 42, 38];
    const bg = this.add.circle(x, y, 22, 0x090d1e, 0.72).setStrokeStyle(1.5, 0xf4c95d, 0.55).setInteractive({ useHandCursor: true });
    const icon = this.add.text(x, y, '♪', { fontFamily: TEXT_FONT, fontSize: '22px', color: '#f4c95d', resolution: TEXT_RES }).setOrigin(0.5);
    const slash = this.add.graphics().lineStyle(2.5, 0xe74c3c, 1).lineBetween(x - 10, y + 10, x + 10, y - 10);

    let muted = localStorage.getItem('muted') === '1';
    const refresh = () => {
      this.sound.mute = muted;
      icon.setColor(muted ? '#7b879e' : '#f4c95d');
      slash.setVisible(muted);
    };
    const toggle = () => {
      muted = !muted;
      localStorage.setItem('muted', muted ? '1' : '0');
      refresh();
    };

    refresh();
    bg.on('pointerdown', toggle);
    this.input.keyboard.on('keydown-M', (event) => {
      if (!event.repeat) toggle(); // зажатая M не щёлкает звук много раз
    });
  }

  // Плавное затемнение перед сменой сцены; флаг защищает от двойного нажатия.
  startGame(mode = {}) {
    if (this.leaving) return;
    this.leaving = true;
    // Бесконечный режим сразу запускает уровень; обычный и быстрый — сначала комикс, если он есть.
    const next = !mode.endless && this.scene.get('Intro') ? 'Intro' : 'Game';
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start(next, mode);
    });
  }
}
