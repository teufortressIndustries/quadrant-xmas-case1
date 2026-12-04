// Владелец: Участник 3. Комикс перед игрой: 3 кадра с подписями, клик листает, кнопка «Пропустить» ведёт в бой.
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { addBackground } from '../ui/Decor.js';
import { makeButton } from '../ui/Button.js';
import { TEXT_FONT, TEXT_RES } from '../ui/Fonts.js';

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

  create() {
    const cx = CONFIG.width / 2;
    this.cameras.main.fadeIn(400, 0, 0, 0);
    this.index = 0;
    this.starting = false;

    addBackground(this, 'menuBg', { overlay: 'center' });
    this.picture = this.add.image(cx, 260, FRAMES[0].placeholder);
    this.caption = this.add.text(cx, 500, '', {
      fontFamily: TEXT_FONT,
      fontSize: '26px',
      color: '#ffffff',
      resolution: TEXT_RES,
      stroke: '#000000',
      strokeThickness: 4,
      align: 'center',
      wordWrap: { width: CONFIG.width - 120 },
    }).setOrigin(0.5);

    this.add.text(cx, 590, t('tapToContinue'), { fontFamily: TEXT_FONT, fontSize: '18px', color: '#d9ccb4', resolution: TEXT_RES }).setOrigin(0.5);

    // Зона создаётся до кнопки, чтобы кнопка «Пропустить» была сверху и не листала кадр.
    this.add.zone(0, 0, CONFIG.width, CONFIG.height).setOrigin(0).setInteractive()
      .on('pointerdown', () => this.nextFrame());

    makeButton(this, CONFIG.width - 120, 40, t('skip'), () => this.startGame());

    this.input.keyboard.on('keydown-SPACE', () => this.nextFrame());
    this.input.keyboard.on('keydown-ENTER', () => this.nextFrame());
    this.input.keyboard.on('keydown-ESC', () => this.startGame());

    this.showFrame();
  }

  showFrame() {
    const frame = FRAMES[this.index];
    const key = this.textures.exists(frame.image) ? frame.image : frame.placeholder;
    this.picture.setTexture(key);
    this.picture.setScale(Math.min(640 / this.picture.width, 360 / this.picture.height));
    this.caption.setText(t(frame.text));

    this.picture.setAlpha(0);
    this.caption.setAlpha(0);
    this.tweens.add({ targets: [this.picture, this.caption], alpha: 1, duration: 400 });
  }

  nextFrame() {
    this.index++;
    if (this.index >= FRAMES.length) this.startGame();
    else this.showFrame();
  }

  startGame() {
    if (this.starting) return;
    this.starting = true;
    this.scene.start('Game');
  }
}
