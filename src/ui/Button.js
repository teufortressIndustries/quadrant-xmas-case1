// Владелец: Участник 3. Кнопка в стиле 16-bit RPG: бордовая плашка с двойной рамкой, бликом и золотым свечением.
import { BUTTON_FONT, TEXT_RES } from './Fonts.js';
import { Sound } from '../systems/Sound.js';

const HOVER = { fill: 0xa82034, glow: 0.35, scale: 1.04, duration: 120 };
const REST_FILL = 0x7c1626;
const PRESS_SCALE = 0.97;
const CLICK_VOLUME = 0.16;

export function makeButton(scene, x, y, label, onClick, { compact = false } = {}) {
  const minW = compact ? 150 : 250;
  const height = compact ? 42 : 56;
  const fontSize = compact ? '20px' : '27px';

  const text = scene.add.text(0, 0, label, {
    fontFamily: BUTTON_FONT,
    fontSize,
    color: '#fdf3d0',
    resolution: TEXT_RES,
    shadow: { offsetX: 0, offsetY: 2, color: '#1a060a', blur: 3, fill: true },
  }).setOrigin(0.5);

  const width = Math.max(minW, text.width + (compact ? 44 : 72));
  const plate = scene.add.graphics();
  const button = scene.add.container(x, y, [plate, text]).setSize(width, height).setInteractive({ useHandCursor: true });
  drawPlate(plate, width, height, REST_FILL, 0);
  const hover = (active) => {
    drawPlate(plate, width, height, active ? HOVER.fill : REST_FILL, active ? HOVER.glow : 0);
    scene.tweens.killTweensOf(button);
    scene.tweens.add({ targets: button, scale: active ? HOVER.scale : 1, duration: HOVER.duration, ease: 'Power2' });
  };
  button.on('pointerover', () => hover(true));
  button.on('pointerout', () => hover(false));
  button.on('pointerdown', () => {
    scene.tweens.killTweensOf(button);
    button.setScale(PRESS_SCALE);
    new Sound(scene).play('build', CLICK_VOLUME);
    onClick();
  });
  return button;
}

// Глубокая тень, внешняя тёмная окантовка, верхний блик и чёткая золотая рамка.
function drawPlate(g, width, height, fill, glowAlpha) {
  const left = -width / 2;
  const top = -height / 2;
  g.clear();
  g.fillStyle(0x000000, 0.55).fillRoundedRect(left + 3, top + 5, width, height, 6);
  if (glowAlpha > 0) g.lineStyle(3, 0xf4c95d, glowAlpha).strokeRoundedRect(left - 2, top - 2, width + 4, height + 4, 8);
  g.fillStyle(fill, 0.96).fillRoundedRect(left, top, width, height, 6);
  g.lineStyle(2, 0x26080f, 1).strokeRoundedRect(left, top, width, height, 6);
  g.fillStyle(0xffffff, 0.14).fillRect(left + 4, top + 3, width - 8, 3);
  g.lineStyle(2, 0xf4c95d, 0.92).strokeRoundedRect(left + 4, top + 4, width - 8, height - 8, 4);
}
