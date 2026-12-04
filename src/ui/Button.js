// Владелец: Участник 3. Кнопка меню: бархатная плашка с золотой рамкой, верхним бликом и мягким свечением.
import { BUTTON_FONT, TEXT_RES } from './Fonts.js';

const WIDTH_MIN = 250;
const HEIGHT = 56;

export function makeButton(scene, x, y, label, onClick) {
  const text = scene.add.text(0, 0, label, { fontFamily: BUTTON_FONT, fontSize: '27px', color: '#fdf3d0', resolution: TEXT_RES }).setOrigin(0.5);
  const width = Math.max(WIDTH_MIN, text.width + 72);
  const plate = scene.add.graphics();
  drawPlate(plate, width, 0x7c1626, 0);

  const button = scene.add.container(x, y, [plate, text]).setSize(width, HEIGHT).setInteractive({ useHandCursor: true });
  button.on('pointerover', () => {
    drawPlate(plate, width, 0xa82034, 0.25);
    scene.tweens.add({ targets: button, scale: 1.04, duration: 140, ease: 'Power2' });
  });
  button.on('pointerout', () => {
    drawPlate(plate, width, 0x7c1626, 0);
    scene.tweens.add({ targets: button, scale: 1, duration: 140, ease: 'Power2' });
  });
  button.on('pointerdown', () => {
    button.setScale(0.97);
    onClick();
  });
  return button;
}

// Тень, внешнее свечение, бархатная плашка, верхний блик и тонкая золотая рамка.
function drawPlate(g, width, fill, glowAlpha) {
  const left = -width / 2;
  const top = -HEIGHT / 2;
  g.clear();
  g.fillStyle(0x000000, 0.45).fillRoundedRect(left + 2, top + 6, width, HEIGHT, 14);
  if (glowAlpha > 0) g.lineStyle(4, 0xf4c95d, glowAlpha).strokeRoundedRect(left - 2, top - 2, width + 4, HEIGHT + 4, 16);
  g.fillStyle(fill, 0.94).fillRoundedRect(left, top, width, HEIGHT, 14);
  g.fillStyle(0xffffff, 0.1).fillRoundedRect(left + 6, top + 4, width - 12, HEIGHT / 2 - 4, 10);
  g.lineStyle(1.5, 0xf4c95d, 0.9).strokeRoundedRect(left + 4, top + 4, width - 8, HEIGHT - 8, 11);
}
