// Владелец: Участник 3. Комикс перед игрой: 3 кадра в золотой рамке, клик листает, кнопка «Пропустить» ведёт в бой.
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { addNightBackdrop, setCrisp } from '../ui/Decor.js';
import { makeButton } from '../ui/Button.js';
import { TEXT_FONT, TEXT_RES } from '../ui/Fonts.js';

const ZOOM = { scale: 1.05, duration: 6000 };
const FADE_MS = 350;
const TYPE_DELAY_MS = 25;

// Если Участник 4 ещё не нарисовал кадр — показываем заглушку из готовых спрайтов.
const FRAMES = [
  { image: 'comic1', placeholder: 'tree', text: 'comic1' },
  { image: 'comic2', placeholder: 'king', text: 'comic2' },
  { image: 'comic3', placeholder: 'player', text: 'comic3' },
];

export class IntroScene extends Phaser.Scene {
  constructor() {
    super('Intro');
  }

  // Режим из меню (например, быстрый раунд) передаём после комикса в игру.
  init(data) {
    this.mode = data;
  }

  create() {
    const cx = CONFIG.width / 2;
    this.cameras.main.fadeIn(400, 0, 0, 0);
    this.index = 0;
    this.starting = false;
    this.typing = null;
    this.fullText = '';

    addNightBackdrop(this);
    this.drawFramesLayout(cx);

    this.picture = this.add.image(cx, 248, FRAMES[0].placeholder);
    this.dots = FRAMES.map((_, i) => this.add.circle(cx - 20 + i * 20, 458, 5, 0x4c5675));

    this.caption = this.add.text(cx, 524, '', {
      fontFamily: TEXT_FONT,
      fontSize: '23px',
      color: '#fdf3d0',
      resolution: TEXT_RES,
      align: 'center',
      wordWrap: { width: 710 },
    }).setOrigin(0.5);

    this.add.text(cx, 596, t('tapToContinue'), {
      fontFamily: TEXT_FONT, fontSize: '16px', color: '#c9c0ae', resolution: TEXT_RES,
    }).setOrigin(0.5);

    // Зона создаётся до кнопки, чтобы кнопка «Пропустить» была сверху и не листала кадр.
    this.add.zone(0, 0, CONFIG.width, CONFIG.height).setOrigin(0).setInteractive()
      .on('pointerdown', () => this.nextFrame());

    makeButton(this, CONFIG.width - 96, 36, t('skip'), () => this.startGame(), { compact: true });

    this.input.keyboard.on('keydown-SPACE', () => this.nextFrame());
    this.input.keyboard.on('keydown-ENTER', () => this.nextFrame());
    this.input.keyboard.on('keydown-ESC', () => this.startGame());

    this.showFrame();
  }

  drawFramesLayout(cx) {
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.5).fillRoundedRect(cx - 336, 59, 680, 382, 8);
    g.fillStyle(0x0d1122, 1).fillRoundedRect(cx - 340, 57, 680, 382, 8);
    g.lineStyle(2, 0xf4c95d, 0.9).strokeRoundedRect(cx - 340, 57, 680, 382, 8);
    g.lineStyle(1, 0x5c4218, 0.9).strokeRoundedRect(cx - 334, 63, 668, 370, 6);

    g.fillStyle(0x0e1326, 0.9).fillRoundedRect(cx - 380, 485, 760, 78, 8);
    g.lineStyle(1.5, 0xf4c95d, 0.65).strokeRoundedRect(cx - 380, 485, 760, 78, 8);
  }

  showFrame() {
    const frame = FRAMES[this.index];
    const key = this.textures.exists(frame.image) ? frame.image : frame.placeholder;
    setCrisp(this, key);
    this.picture.setTexture(key);

    const baseScale = Math.min(664 / this.picture.width, 366 / this.picture.height);
    this.tweens.killTweensOf([this.picture, this.caption]);
    this.picture.setScale(baseScale).setAlpha(0);
    this.caption.setAlpha(0);
    this.tweens.add({ targets: [this.picture, this.caption], alpha: 1, duration: FADE_MS });
    this.tweens.add({ targets: this.picture, scale: baseScale * ZOOM.scale, duration: ZOOM.duration, ease: 'Sine.easeInOut' });

    this.dots.forEach((dot, i) => dot.setFillStyle(i === this.index ? 0xf4c95d : 0x4c5675));
    this.typeCaption(t(frame.text));
  }

  typeCaption(text) {
    if (this.typing) this.typing.remove();
    this.fullText = text;
    this.caption.setText('');
    if (!text) {
      this.typing = null;
      return;
    }
    let shown = 0;
    this.typing = this.time.addEvent({
      delay: TYPE_DELAY_MS,
      repeat: text.length - 1,
      callback: () => {
        shown++;
        this.caption.setText(text.slice(0, shown));
        if (shown >= text.length) this.typing = null;
      },
    });
  }

  finishTyping() {
    if (!this.typing) return false;
    this.typing.remove();
    this.typing = null;
    this.caption.setText(this.fullText);
    return true;
  }

  nextFrame() {
    if (this.finishTyping()) return;
    this.index++;
    if (this.index >= FRAMES.length) this.startGame();
    else this.showFrame();
  }

  startGame() {
    if (this.starting) return;
    this.starting = true;
    this.scene.start('Game', this.mode);
  }
}
