// Владелец: Участник 3. Кнопка меню: бордовая плашка с золотой рамкой, при наведении светлеет и чуть растёт.
import { BUTTON_FONT } from './Fonts.js';

const WIDTH_MIN = 240;
const HEIGHT = 58;

export function makeButton(scene, x, y, label, onClick) {
  const text = scene.add.text(0, 0, label, { fontFamily: BUTTON_FONT, fontSize: '28px', color: '#fdf3d0' }).setOrigin(0.5);
  const width = Math.max(WIDTH_MIN, text.width + 70);
  const plate = scene.add.graphics();
  drawPlate(plate, width, 0x8e1b2c);

  const button = scene.add.container(x, y, [plate, text]).setSize(width, HEIGHT).setInteractive({ useHandCursor: true });
  button.on('pointerover', () => {
    drawPlate(plate, width, 0xb3263a);
    scene.tweens.add({ targets: button, scale: 1.06, duration: 120 });
  });
  button.on('pointerout', () => {
    drawPlate(plate, width, 0x8e1b2c);
    scene.tweens.add({ targets: button, scale: 1, duration: 120 });
  });
  button.on('pointerdown', onClick);
  return button;
}

// Тень, плашка и внутренняя золотая рамка — как у ёлочной игрушки.
function drawPlate(g, width, fill) {
  const left = -width / 2;
  const top = -HEIGHT / 2;
  g.clear();
  g.fillStyle(0x000000, 0.35).fillRoundedRect(left + 3, top + 5, width, HEIGHT, 16);
  g.fillStyle(fill, 1).fillRoundedRect(left, top, width, HEIGHT, 16);
  g.lineStyle(2, 0xf4c95d, 1).strokeRoundedRect(left + 5, top + 5, width - 10, HEIGHT - 10, 12);
}
