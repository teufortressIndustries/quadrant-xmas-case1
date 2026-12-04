// Владелец: Участник 3. Обучение внутри игры: подсказка за подсказкой,
// следующая появляется, только когда игрок выполнил текущую.
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';

export class Tutorial {
  constructor(scene, onDone) {
    this.scene = scene;
    this.onDone = onDone;
    this.thrown = false;
    this.startX = null;
    this.startY = null;

    scene.events.on('snowballThrown', () => { this.thrown = true; });

    this.steps = [
      { text: 'hintMove', isDone: (p) => Phaser.Math.Distance.Between(p.x, p.y, this.startX, this.startY) > 60 },
      { text: 'hintScoop', isDone: (p) => p.charge >= 1 },
      { text: 'hintThrow', isDone: () => this.thrown },
    ];
    this.stepIndex = 0;

    this.label = scene.add
      .text(CONFIG.width / 2, CONFIG.height - 50, '', { fontSize: '24px', color: '#ffffff', backgroundColor: '#00000088', padding: { x: 14, y: 8 } })
      .setOrigin(0.5)
      .setDepth(10);
    this.showStep();
  }

  update(player) {
    if (this.stepIndex >= this.steps.length) return;
    if (this.startX === null) {
      this.startX = player.x;
      this.startY = player.y;
    }

    if (this.steps[this.stepIndex].isDone(player)) {
      this.stepIndex++;
      this.showStep();
    }
  }

  showStep() {
    if (this.stepIndex < this.steps.length) {
      this.label.setText(t(this.steps[this.stepIndex].text));
      return;
    }
    // Обучение пройдено — последняя подсказка, затем начинается бой.
    this.label.setText(t('hintDefend'));
    this.scene.time.delayedCall(2500, () => this.label.setVisible(false));
    this.onDone();
  }
}
