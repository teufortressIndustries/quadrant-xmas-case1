import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { TEXT_RES } from './Fonts.js';

const STICK_RADIUS = 70;
const STICK_X = 120;
const STICK_Y = CONFIG.height - 120;
const DEAD_ZONE = 0.2;
const DEPTH = 15;

export class TouchControls {
  constructor(scene, { onKick, onBuild, onSlipper, onPause }) {
    this.direction = new Phaser.Math.Vector2(0, 0);
    this.stickTouchId = null;
    if (!scene.sys.game.device.input.touch) return;

    // Нужно два пальца сразу: один на джойстике, другой на кнопке.
    if (scene.input.manager.pointersTotal < 3) scene.input.addPointer(1);
    const canvas = scene.game.canvas;
    for (const el of [document.documentElement, document.body, canvas.parentElement, canvas]) {
      if (el) el.style.touchAction = 'none';
    }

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
    scene.add.circle(STICK_X, STICK_Y, STICK_RADIUS, 0xffffff, 0.15).setDepth(DEPTH);
    this.knob = scene.add.circle(STICK_X, STICK_Y, 30, 0xffffff, 0.5).setDepth(DEPTH);

    // Слушаем window, а не canvas: на телефоне палец часто уходит на тёмные поля вокруг игры.
    const toGame = (touch) => {
      const rect = scene.game.canvas.getBoundingClientRect();
      return {
        x: ((touch.clientX - rect.left) / rect.width) * CONFIG.width,
        y: ((touch.clientY - rect.top) / rect.height) * CONFIG.height,
      };
    };

    const onStart = (event) => {
      if (this.stickTouchId !== null) return;
      for (const touch of event.changedTouches) {
        const pos = toGame(touch);
        const nearStick = Phaser.Math.Distance.Between(pos.x, pos.y, STICK_X, STICK_Y) <= STICK_RADIUS * 2.2;
        const leftZone = touch.clientX < window.innerWidth * 0.45 && touch.clientY > window.innerHeight * 0.25;
        if (nearStick || leftZone) {
          event.preventDefault();
          this.stickTouchId = touch.identifier;
          this.moveKnob(pos.x, pos.y);
          break;
        }
      }
    };

    const onMove = (event) => {
      if (this.stickTouchId === null) return;
      for (const touch of event.changedTouches) {
        if (touch.identifier === this.stickTouchId) {
          event.preventDefault();
          const pos = toGame(touch);
          this.moveKnob(pos.x, pos.y);
          break;
        }
      }
    };

    const onEnd = (event) => {
      if (this.stickTouchId === null) return;
      for (const touch of event.changedTouches) {
        if (touch.identifier === this.stickTouchId) {
          this.releaseStick();
          break;
        }
      }
    };

    window.addEventListener('touchstart', onStart, { passive: false, capture: true });
    window.addEventListener('touchmove', onMove, { passive: false, capture: true });
    window.addEventListener('touchend', onEnd, { capture: true });
    window.addEventListener('touchcancel', onEnd, { capture: true });

    const cleanup = () => {
      window.removeEventListener('touchstart', onStart, { capture: true });
      window.removeEventListener('touchmove', onMove, { capture: true });
      window.removeEventListener('touchend', onEnd, { capture: true });
      window.removeEventListener('touchcancel', onEnd, { capture: true });
    };
    scene.events.once('shutdown', cleanup);
    scene.events.once('destroy', cleanup);
  }

  moveKnob(x, y) {
    const offset = new Phaser.Math.Vector2(x - STICK_X, y - STICK_Y).limit(STICK_RADIUS);
    this.knob.setPosition(STICK_X + offset.x, STICK_Y + offset.y);
    // Как у клавиатуры: направление длиной 1, иначе ком в Player.frontPoint окажется ближе.
    if (offset.length() < STICK_RADIUS * DEAD_ZONE) this.direction.reset();
    else this.direction.copy(offset).normalize();
  }

  releaseStick() {
    this.stickTouchId = null;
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
