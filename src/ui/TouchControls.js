// Владелец: Участник 3. Управление для телефона: джойстик слева, кнопки действий и паузы справа.
// Видно только на сенсорных экранах. Игра читает direction и получает нажатия кнопок через колбэки.
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { TEXT_RES } from './Fonts.js';

const STICK_RADIUS = 70;
const STICK_X = 120;
const STICK_Y = CONFIG.height - 120;
const DEAD_ZONE = 0.2; // лёгкое касание не сдвигает героя
const DEPTH = 15;

export class TouchControls {
  constructor(scene, { onKick, onBuild, onSlipper, onPause }) {
    this.direction = new Phaser.Math.Vector2(0, 0);
    this.stickPointer = null;
    this.enabled = scene.sys.game.device.input.touch;
    if (!this.enabled) return;

    // Нужно два пальца сразу: один на джойстике, другой на кнопке.
    if (scene.input.manager.pointersTotal < 3) scene.input.addPointer(1);

    this.createStick(scene);
    addRoundButton(scene, CONFIG.width - 90, CONFIG.height - 150, t('kick'), onKick);
    addRoundButton(scene, CONFIG.width - 200, CONFIG.height - 80, t('build'), onBuild);
    this.slipperButton = addRoundButton(scene, CONFIG.width - 316, CONFIG.height - 80, t('slipper'), onSlipper);
    this.setSlipperReady(false);
    addRoundButton(scene, CONFIG.width - 50, 50, '||', onPause, 30);
  }

  setSlipperReady(ready) {
    if (!this.slipperButton) return;
    const { circle, text } = this.slipperButton;
    circle.setVisible(ready);
    circle.input.enabled = ready;
    text.setVisible(ready);
  }

  createStick(scene) {
    const base = scene.add.circle(STICK_X, STICK_Y, STICK_RADIUS, 0xffffff, 0.15).setDepth(DEPTH).setInteractive();
    this.knob = scene.add.circle(STICK_X, STICK_Y, 30, 0xffffff, 0.5).setDepth(DEPTH);

    base.on('pointerdown', (pointer) => {
      this.stickPointer = pointer;
      this.moveKnob(pointer);
    });
    scene.input.on('pointermove', (pointer) => {
      if (pointer === this.stickPointer) this.moveKnob(pointer);
    });
    const onUp = (pointer) => {
      if (pointer === this.stickPointer) this.releaseStick();
    };
    scene.input.on('pointerup', onUp);
    scene.input.on('pointerupoutside', onUp);
  }

  moveKnob(pointer) {
    const offset = new Phaser.Math.Vector2(pointer.x - STICK_X, pointer.y - STICK_Y).limit(STICK_RADIUS);
    this.knob.setPosition(STICK_X + offset.x, STICK_Y + offset.y);
    // Как у клавиатуры: направление длиной 1, иначе ком в Player.frontPoint окажется ближе.
    if (offset.length() < STICK_RADIUS * DEAD_ZONE) this.direction.reset();
    else this.direction.copy(offset).normalize();
  }

  releaseStick() {
    this.stickPointer = null;
    this.knob.setPosition(STICK_X, STICK_Y);
    this.direction.reset();
  }
}

function addRoundButton(scene, x, y, label, onPress, radius = 48) {
  const circle = scene.add.circle(x, y, radius, 0xb03a2e, 0.6).setDepth(DEPTH).setInteractive();
  const text = scene.add.text(x, y, label, { fontSize: '18px', color: '#ffffff', resolution: TEXT_RES })
    .setOrigin(0.5).setDepth(DEPTH);
  circle.on('pointerdown', () => onPress());
  return { circle, text };
}
