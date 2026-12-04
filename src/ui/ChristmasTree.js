// Владелец: Участник 3. Рождественская ёлка для главного меню: ярусы, снег, мигающая гирлянда, звезда и подарки.

// Ярусы снизу вверх: ширина, низ яруса (от основания), высота.
const TIERS = [
  { width: 240, bottom: 0, height: 120 },
  { width: 190, bottom: 75, height: 110 },
  { width: 140, bottom: 145, height: 100 },
  { width: 90, bottom: 210, height: 90 },
];
const LIGHT_COLORS = [0xff4d4d, 0xffd34d, 0x4dc3ff, 0x7dff6a];
const GIFTS = [
  { dx: -95, w: 44, h: 34, color: 0x9b1b30, ribbon: 0xf4c95d },
  { dx: 70, w: 52, h: 40, color: 0x1f4e8c, ribbon: 0xe8eef7 },
  { dx: 120, w: 34, h: 26, color: 0x2e7d4f, ribbon: 0xf4c95d },
];

export function addChristmasTree(scene, x, baseY) {
  drawTrunkAndTiers(scene, x, baseY);
  addGarland(scene, x, baseY);
  addTopStar(scene, x, baseY);
  drawGifts(scene, x, baseY);
}

function drawTrunkAndTiers(scene, x, baseY) {
  const g = scene.add.graphics();
  g.fillStyle(0x4a2c1a, 1).fillRect(x - 14, baseY - 10, 28, 30);
  TIERS.forEach((tier) => {
    const y = baseY - tier.bottom;
    const half = tier.width / 2;
    g.fillStyle(0x174a36, 1).fillTriangle(x, y - tier.height, x - half, y, x + half, y);
    g.fillStyle(0x10382a, 1).fillTriangle(x, y - tier.height, x, y, x + half, y);
    g.fillStyle(0xe8eef7, 0.9).fillEllipse(x - half + 22, y - 4, 40, 10).fillEllipse(x + half - 22, y - 4, 40, 10);
  });
}

function addGarland(scene, x, baseY) {
  TIERS.forEach((tier, tierIndex) => {
    const y = baseY - tier.bottom;
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      const lx = x - tier.width * 0.4 + t * tier.width * 0.8;
      const ly = y - 16 + Math.sin(t * Math.PI) * 8;
      const color = LIGHT_COLORS[(i + tierIndex) % LIGHT_COLORS.length];
      const halo = scene.add.circle(lx, ly, 10, color, 0.35).setBlendMode(Phaser.BlendModes.ADD);
      scene.add.circle(lx, ly, 3.5, color);
      scene.tweens.add({
        targets: halo,
        alpha: 0.05,
        duration: Phaser.Math.Between(500, 1300),
        delay: Phaser.Math.Between(0, 1000),
        yoyo: true,
        repeat: -1,
      });
    }
  });
}

function addTopStar(scene, x, baseY) {
  const topY = baseY - TIERS[3].bottom - TIERS[3].height;
  const halo = scene.add.circle(x, topY, 26, 0xf4c95d, 0.3).setBlendMode(Phaser.BlendModes.ADD);
  scene.tweens.add({ targets: halo, scale: 1.3, duration: 900, yoyo: true, repeat: -1 });
  const star = scene.add.star(x, topY, 5, 8, 20, 0xf4c95d);
  scene.tweens.add({ targets: star, angle: 10, duration: 1600, yoyo: true, repeat: -1 });
}

function drawGifts(scene, x, baseY) {
  const g = scene.add.graphics();
  GIFTS.forEach((gift) => {
    const left = x + gift.dx - gift.w / 2;
    const top = baseY + 20 - gift.h;
    g.fillStyle(gift.color, 1).fillRect(left, top, gift.w, gift.h);
    g.fillStyle(gift.ribbon, 1)
      .fillRect(x + gift.dx - 3, top, 6, gift.h)
      .fillRect(left, top + gift.h / 2 - 3, gift.w, 6);
  });
}
