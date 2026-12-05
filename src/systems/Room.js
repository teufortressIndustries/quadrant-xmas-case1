// Владелец: Участник 1. Фон комнаты из одной картинки, декор пола и гирлянда.
import { CONFIG } from '../config.js';

export const FLOOR_TOP = 90; // где кончается верхняя стена и начинается пол

const FLOOR_DEPTH = -3;
const WALL_DEPTH = -0.5;
const GIFT_TREE_OFFSET = 10;
const TOP_HOLE_X = [120, 480, 840];
const TOP_HOLE_Y = FLOOR_TOP - 8;
const SIDE_HOLE_INSET = 16;
const SIDE_HOLE_Y = 365;

// Координаты окна в assets/sprites/room.png — для лунного луча и его подсветки.
const WINDOW = { x: 520, y: 43, height: 58 };

const GARLAND = {
  start: 245, end: 710, bulbs: 12, colors: [0xff5b55, 0xffd45e, 0x65e59a, 0x70baff],
  wire: 0x18352e, depth: -0.4, lightDepth: 8, y: 8, yOffset: 5,
  bulbRadius: 4, alphaMin: 0.3, blinkMs: 500, blinkStepMs: 170, delayStepMs: 90,
};

export class Room {
  constructor(scene) {
    this.scene = scene;
    this.windowCenter = { x: WINDOW.x, y: WINDOW.y };
    this.moonbeamOrigin = { x: WINDOW.x, y: WINDOW.y + WINDOW.height / 2 };
    this.drawRoom();
    this.drawFloorDecor();
    this.drawGarland();
  }

  // Пол лежит под снегом (-3), а верхняя стена — поверх снега (-0.5),
  // чтобы снег не засыпал обои, плинтус и окно.
  drawRoom() {
    if (!this.scene.textures.exists('room')) return;
    this.scene.add.image(0, 0, 'room').setOrigin(0).setDepth(FLOOR_DEPTH);
    this.scene.add.image(0, 0, 'room').setOrigin(0)
      .setCrop(0, 0, CONFIG.width, FLOOR_TOP)
      .setDepth(WALL_DEPTH);
  }

  // Подарки под ёлкой и мышиные норки — откуда, по сказке, выбегают мыши.
  drawFloorDecor() {
    const { add, textures } = this.scene;
    if (textures.exists('gifts')) {
      const treeHalfHeight = textures.getFrame('tree').height * CONFIG.room.treeScale / 2;
      const y = CONFIG.tree.y + treeHalfHeight + GIFT_TREE_OFFSET;
      add.image(CONFIG.tree.x, y, 'gifts').setDepth(WALL_DEPTH);
    }

    if (textures.exists('mouseHole')) {
      for (const x of TOP_HOLE_X) {
        add.image(x, TOP_HOLE_Y, 'mouseHole').setDepth(WALL_DEPTH);
      }
      add.image(SIDE_HOLE_INSET, SIDE_HOLE_Y, 'mouseHole').setDepth(WALL_DEPTH);
      add.image(CONFIG.width - SIDE_HOLE_INSET, SIDE_HOLE_Y, 'mouseHole').setDepth(WALL_DEPTH);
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
