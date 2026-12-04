// Владелец: Участник 3. Кнопка в стиле 16-bit RPG: бордовая плашка с двойной рамкой, бликом и золотым свечением.
import { BUTTON_FONT, TEXT_RES } from './Fonts.js';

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
  drawPlate(plate, width, height, 0x7c1626, 0);

  const button = scene.add.container(x, y, [plate, text]).setSize(width, height).setInteractive({ useHandCursor: true });
  button.on('pointerover', () => {
    drawPlate(plate, width, height, 0xa82034, 0.35);
    scene.tweens.add({ targets: button, scale: 1.04, duration: 120, ease: 'Power2' });
  });
  button.on('pointerout', () => {
    drawPlate(plate, width, height, 0x7c1626, 0);
    scene.tweens.add({ targets: button, scale: 1, duration: 120, ease: 'Power2' });
  });
  button.on('pointerdown', () => {
    button.setScale(0.97);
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
