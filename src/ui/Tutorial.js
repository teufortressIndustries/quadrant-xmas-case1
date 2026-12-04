// Владелец: Участник 3. Обучение внутри игры: подсказка за подсказкой,
// следующая появляется, только когда игрок выполнил текущую. Мыши приходят после обучения.
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { TEXT_RES } from './Fonts.js';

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

    this.label = scene.add
      .text(CONFIG.width / 2, CONFIG.height - 50, '', {
        fontSize: '22px', color: '#ffffff', backgroundColor: '#000000aa', padding: { x: 14, y: 8 },
        align: 'center', wordWrap: { width: CONFIG.width - 80 }, resolution: TEXT_RES,
      })
      .setOrigin(0.5)
      .setDepth(10);
    this.showStep();
  }

  update(scene) {
    if (this.stepIndex >= this.steps.length) return;
    if (!this.start) this.start = { x: scene.player.x, y: scene.player.y };

    if (this.steps[this.stepIndex].isDone(scene)) {
      this.stepIndex++;
      this.showStep();
    }
  }

  showStep() {
    if (this.stepIndex < this.steps.length) {
      this.label.setText(t(this.steps[this.stepIndex].text));
      return;
    }
    // Обучение пройдено — последняя подсказка про лёд, затем начинается бой.
    this.label.setText(t('hintDefend'));
    this.scene.time.delayedCall(5000, () => this.label.setVisible(false));
    this.onDone();
  }
}
