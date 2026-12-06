import { CONFIG } from '../config.js';

export const FLOOR_TOP = 90;

const FLOOR_DEPTH = -3;
const RUG_DEPTH = -2.9;
const WALL_DEPTH = -0.5;
const GIFT_TREE_OFFSET = 10;
const TOP_HOLE_X = [120, 480, 840];
const TOP_HOLE_Y = FLOOR_TOP - 8;

const FURNITURE = [
  { key: 'rug', x: 263, y: 238, depth: RUG_DEPTH },
  { key: 'clock', x: 666, y: 12, depth: WALL_DEPTH, anim: 'clock-swing' },
];

// Координаты стёкол окон в room.png для расчёта лунного света в Lighting.
const GLASS_TOP = 11;
const GLASS_BOTTOM = 65;
const WINDOWS = [
  { x: 122, width: 40, top: GLASS_TOP, bottom: GLASS_BOTTOM, bars: [31, 43, 55] },
  { x: 300, width: 40, top: GLASS_TOP, bottom: GLASS_BOTTOM, bars: [31, 43, 55] },
  { x: 480, width: 92, top: GLASS_TOP, bottom: GLASS_BOTTOM, bars: [34] },
];
const BIG_WINDOW = WINDOWS[2];
const SCONCES = [166, 256, 382, 578, 900].map((x) => ({ x, y: 40 }));

const CLOCK_STRIKE = { shakeX: 1, shakeMs: 70, repeats: 9 };

const GARLAND = {
  start: 245, end: 710, bulbs: 12, colors: [0xff5b55, 0xffd45e, 0x65e59a, 0x70baff],
  wire: 0x18352e, depth: -0.4, lightDepth: 8, y: 8, yOffset: 5,
  bulbRadius: 4, alphaMin: 0.3, blinkMs: 500, blinkStepMs: 170, delayStepMs: 90,
};

export class Room {
  constructor(scene) {
    this.scene = scene;
    this.windows = WINDOWS;
    this.sconces = SCONCES;
    this.windowCenter = { x: BIG_WINDOW.x, y: (BIG_WINDOW.top + BIG_WINDOW.bottom) / 2 };
    this.drawRoom();
    this.drawFloorDecor();
    this.drawGarland();
  }

  // Пол лежит под снегом (-3), верхняя стена поверх снега (-0.5), чтобы снег не перекрывал обои и окна.
  drawRoom() {
    this.scene.add.image(0, 0, 'room').setOrigin(0).setDepth(FLOOR_DEPTH);
    this.scene.add.image(0, 0, 'room').setOrigin(0)
      .setCrop(0, 0, CONFIG.width, FLOOR_TOP)
      .setDepth(WALL_DEPTH);
    for (const item of FURNITURE) {
      const sprite = this.scene.add.sprite(item.x, item.y, item.key).setOrigin(0).setDepth(item.depth);
      if (item.anim) sprite.play(item.anim);
      if (item.key === 'clock') this.clock = sprite;
    }
  }

  strikeClock() {
    this.scene.sounds.play('clockBell');
    this.scene.tweens.add({
      targets: this.clock, x: this.clock.x + CLOCK_STRIKE.shakeX,
      duration: CLOCK_STRIKE.shakeMs, yoyo: true, repeat: CLOCK_STRIKE.repeats,
    });
  }

  drawFloorDecor() {
    const { add, textures } = this.scene;
    const treeHalfHeight = textures.getFrame('tree').height * CONFIG.room.treeScale / 2;
    const y = CONFIG.tree.y + treeHalfHeight + GIFT_TREE_OFFSET;
    add.image(CONFIG.tree.x, y, 'gifts').setDepth(WALL_DEPTH);

    for (const x of TOP_HOLE_X) {
      add.image(x, TOP_HOLE_Y, 'mouseHole').setDepth(WALL_DEPTH);
    }
  }

  drawGarland() {
    const points = [];
    const step = (GARLAND.end - GARLAND.start) / (GARLAND.bulbs - 1);
    const g = this.scene.add.graphics().setDepth(GARLAND.depth);
    g.lineStyle(2, GARLAND.wire, 1).beginPath();
    for (let i = 0; i < GARLAND.bulbs; i++) {
      const x = GARLAND.start + step * i;
      const y = GARLAND.y + (i % 2) * GARLAND.yOffset;
      points.push({ x, y });
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.strokePath();
    points.forEach((point, i) => this.addBulb(point, i));
  }

  addBulb(point, index) {
    const color = GARLAND.colors[index % GARLAND.colors.length];
    const bulb = this.scene.add.circle(point.x, point.y, GARLAND.bulbRadius, color, 1)
      .setDepth(GARLAND.lightDepth);
    this.scene.tweens.add({
      targets: bulb,
      alpha: GARLAND.alphaMin,
      duration: GARLAND.blinkMs + (index % 4) * GARLAND.blinkStepMs,
      delay: index * GARLAND.delayStepMs,
      yoyo: true,
      repeat: -1,
    });
  }
}
