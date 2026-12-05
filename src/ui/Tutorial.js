// Владелец: Участник 3. Обучение внутри игры: подсказка за подсказкой,
// следующая появляется, только когда игрок выполнил текущую. Мыши приходят после обучения.
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { TEXT_FONT, TEXT_RES } from './Fonts.js';

const DEPTH = 10;
const LABEL_Y = CONFIG.height - 50;
const FLOAT_OFFSET_Y = 40;
const FRAME = { color: 0xf4c95d, alpha: 0.72, width: 1.5, radius: 6 };
const ANIM = { rise: 10, duration: 250, hideDelay: 5000 };

export class Tutorial {
  constructor(scene, onDone) {
    this.scene = scene;
    this.onDone = onDone;
    this.kicked = false;
    this.built = false;
    this.start = null;

    scene.events.on('ballKicked', () => { this.kicked = true; });
    scene.events.on('built', () => { this.built = true; });

    this.steps = [
      { text: 'hintMove', isDone: (s) => Phaser.Math.Distance.BetweenPoints(s.player, this.start) > 60 },
      { text: 'hintRoll', isDone: (s) => s.carried && s.carried.size >= 1.5 },
      { text: 'hintKick', isDone: () => this.kicked },
      { text: 'hintBuild', isDone: () => this.built },
    ];
    this.stepIndex = 0;

    this.frame = scene.add.graphics().setDepth(DEPTH);
    this.counter = scene.add
      .text(CONFIG.width / 2, LABEL_Y, '', {
        fontFamily: TEXT_FONT, fontSize: '15px', color: '#f4c95d', resolution: TEXT_RES,
        stroke: '#090d1e', strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH);
    this.label = scene.add
      .text(CONFIG.width / 2, LABEL_Y, '', {
        fontFamily: TEXT_FONT, fontSize: '21px', color: '#fff2d5', backgroundColor: '#090d1ee0',
        padding: { x: 18, y: 10 }, align: 'center', wordWrap: { width: CONFIG.width - 80 }, resolution: TEXT_RES,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH);
    this.showStep();
  }

  update(scene) {
    if (this.stepIndex >= this.steps.length) return;
    if (!this.start) this.start = { x: scene.player.x, y: scene.player.y };

    if (this.steps[this.stepIndex].isDone(scene)) {
      scene.effects?.floatText(scene.player.x, scene.player.y - FLOAT_OFFSET_Y, t('stepDone'));
      this.stepIndex++;
      this.showStep();
    }
  }

  showStep() {
    const isFinal = this.stepIndex >= this.steps.length;
    const key = isFinal ? 'hintDefend' : this.steps[this.stepIndex].text;
    this.label.setPosition(CONFIG.width / 2, LABEL_Y).setText(t(key));

    const bounds = this.label.getBounds();
    this.frame.clear().lineStyle(FRAME.width, FRAME.color, FRAME.alpha)
      .strokeRoundedRect(bounds.x, bounds.y, bounds.width, bounds.height, FRAME.radius);

    this.counter.setVisible(!isFinal);
    if (!isFinal) {
      this.counter.setPosition(CONFIG.width / 2, bounds.y - 14)
        .setText(`${t('tutorialStep')} ${this.stepIndex + 1}/${this.steps.length}`);
    }
    this.animateStep(bounds.y - 14);

    if (!isFinal) return;
    // Обучение пройдено — последняя подсказка про лёд, затем начинается бой.
    this.scene.time.delayedCall(ANIM.hideDelay, () => {
      this.label.setVisible(false);
      this.counter.setVisible(false);
      this.frame.setVisible(false);
    });
    this.onDone();
  }

  animateStep(counterY) {
    this.scene.tweens.killTweensOf([this.label, this.counter, this.frame]);
    this.frame.setAlpha(0);
    this.scene.tweens.add({ targets: this.frame, alpha: 1, duration: ANIM.duration });
    [
      [this.label, LABEL_Y],
      [this.counter, counterY],
    ].forEach(([target, y]) => {
      target.setAlpha(0).setY(y + ANIM.rise);
      this.scene.tweens.add({ targets: target, y, alpha: 1, duration: ANIM.duration, ease: 'Power2' });
    });
  }
}
