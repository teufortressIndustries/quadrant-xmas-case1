// Владелец: Участник 1. Рисует деревянный пол, ковёр и верхнюю стену комнаты.
import { CONFIG } from '../config.js';

const FLOOR = {
  depth: -3,
  colors: [0x513323, 0x68442d, 0x795137],
  seam: 0x39251e,
  seamAlpha: 0.8,
  boardWidth: 160,
  boardHeight: 48,
  colorOffset: 3,
};

const CARPET = {
  x: 480, y: 430, width: 330, height: 155,
  red: 0x8f2030, gold: 0xd6a64a, border: 0x4b1927,
  corner: 18, innerPad: 12, secondPad: 20,
  redCornerInset: 4, innerWidth: 4, secondWidth: 2,
  innerAlpha: 1, secondAlpha: 0.8, innerCorner: 10, secondCorner: 8,
  ornaments: 7, ornamentStart: 38, ornamentStep: 42, ornamentInset: 8, ornamentSize: 5,
  ornamentAlpha: 0.75,
};

const WALL = {
  height: 90, depth: -0.5, wallpaper: 0x342b4b, pattern: 0x514064,
  patternAlpha: 0.55, patternStartX: 20, patternStartY: 14,
  patternStepX: 42, patternStepY: 28, patternDot: 3,
  baseboard: 0x9e704c, baseboardShade: 0x563c32,
  baseboardHeight: 10, baseboardFaceHeight: 5,
};

const FLOOR_DECOR_DEPTH = -0.5;
const GIFT_TREE_OFFSET = 10;
const TOP_HOLE_X = [120, 480, 840];
const TOP_HOLE_Y = WALL.height - 8;
const SIDE_HOLE_INSET = 16;
const SIDE_HOLE_Y = 365;

const WINDOW = {
  x: 480, y: 43, width: 190, height: 58, sky: 0x111d42,
  moon: 0xe8e4bb, moonOffsetX: 34, moonOffsetY: 19, moonRadius: 10,
  moonCutX: 29, moonCutY: 15, moonCutRadius: 9,
  trim: 0xd8d4c4, framePad: 7, frameInnerPad: 5,
  frameWidth: 3, crossbarWidth: 4,
};

const GARLAND = {
  start: 245, end: 710, bulbs: 12, colors: [0xff5b55, 0xffd45e, 0x65e59a, 0x70baff],
  wire: 0x18352e, depth: -0.4, lightDepth: 8, y: 8, yOffset: 5,
  bulbRadius: 4, alphaMin: 0.3, blinkMs: 500, blinkStepMs: 170, delayStepMs: 90,
};

export const FLOOR_TOP = WALL.height; // где кончается стена и начинается пол

export class Room {
  constructor(scene) {
    this.scene = scene;
    this.moonbeamOrigin = { x: WINDOW.x, y: WINDOW.y + WINDOW.height / 2 };
    this.drawFloor();
    this.drawWall();
    this.drawFloorDecor();
  }

  // Подарки под ёлкой и мышиные норки — откуда, по сказке, выбегают мыши.
  drawFloorDecor() {
    const { add, textures } = this.scene;
    if (textures.exists('gifts')) {
      const treeHalfHeight = textures.getFrame('tree').height * CONFIG.room.treeScale / 2;
      const y = CONFIG.tree.y + treeHalfHeight + GIFT_TREE_OFFSET;
      add.image(CONFIG.tree.x, y, 'gifts').setDepth(FLOOR_DECOR_DEPTH);
    }

    if (textures.exists('mouseHole')) {
      for (const x of TOP_HOLE_X) {
        add.image(x, TOP_HOLE_Y, 'mouseHole').setDepth(FLOOR_DECOR_DEPTH);
      }
      add.image(SIDE_HOLE_INSET, SIDE_HOLE_Y, 'mouseHole').setDepth(FLOOR_DECOR_DEPTH);
      add.image(CONFIG.width - SIDE_HOLE_INSET, SIDE_HOLE_Y, 'mouseHole').setDepth(FLOOR_DECOR_DEPTH);
    }
  }

  drawFloor() {
    const key = 'roomFloor';
    if (!this.scene.textures.exists(key)) {
      const g = this.scene.make.graphics({ add: false });
      this.drawBoards(g);
      this.drawCarpet(g);
      g.generateTexture(key, CONFIG.width, CONFIG.height);
      g.destroy();
    }
    this.scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.scene.add.image(0, 0, key).setOrigin(0).setDepth(FLOOR.depth);
  }

  drawBoards(g) {
    g.fillStyle(FLOOR.colors[0], 1).fillRect(0, 0, CONFIG.width, CONFIG.height);
    for (let row = 0; row < Math.ceil(CONFIG.height / FLOOR.boardHeight); row++) {
      const y = row * FLOOR.boardHeight;
      const offset = row % 2 ? FLOOR.boardWidth / 2 : 0;
      for (let x = -FLOOR.boardWidth; x < CONFIG.width; x += FLOOR.boardWidth) {
        const index = (row + Math.floor(x / FLOOR.boardWidth) + FLOOR.colorOffset) % FLOOR.colors.length;
        g.fillStyle(FLOOR.colors[index], 1).fillRect(x + offset, y, FLOOR.boardWidth, FLOOR.boardHeight);
        g.fillStyle(FLOOR.seam, FLOOR.seamAlpha);
        g.fillRect(x + offset, y, 2, FLOOR.boardHeight);
        g.fillRect(x + offset, y, FLOOR.boardWidth, 2);
      }
    }
  }

  drawCarpet(g) {
    const x = CARPET.x - CARPET.width / 2;
    const y = CARPET.y - CARPET.height / 2;
    g.fillStyle(CARPET.border, 1).fillRoundedRect(x - 5, y - 5, CARPET.width + 10, CARPET.height + 10, CARPET.corner);
    g.fillStyle(CARPET.red, 1).fillRoundedRect(
      x, y, CARPET.width, CARPET.height, CARPET.corner - CARPET.redCornerInset,
    );
    g.lineStyle(CARPET.innerWidth, CARPET.gold, CARPET.innerAlpha).strokeRoundedRect(
      x + CARPET.innerPad, y + CARPET.innerPad,
      CARPET.width - CARPET.innerPad * 2,
      CARPET.height - CARPET.innerPad * 2, CARPET.innerCorner,
    );
    g.lineStyle(CARPET.secondWidth, CARPET.gold, CARPET.secondAlpha).strokeRoundedRect(
      x + CARPET.secondPad, y + CARPET.secondPad,
      CARPET.width - CARPET.secondPad * 2,
      CARPET.height - CARPET.secondPad * 2, CARPET.secondCorner,
    );
    for (let i = 0; i < CARPET.ornaments; i++) {
      const ornamentX = x + CARPET.ornamentStart + i * CARPET.ornamentStep;
      g.fillStyle(CARPET.gold, CARPET.ornamentAlpha).fillRect(ornamentX, y + CARPET.ornamentInset, CARPET.ornamentSize, CARPET.ornamentSize);
      g.fillRect(ornamentX, y + CARPET.height - CARPET.ornamentInset - CARPET.ornamentSize, CARPET.ornamentSize, CARPET.ornamentSize);
    }
  }

  drawWall() {
    const g = this.scene.add.graphics().setDepth(WALL.depth);
    g.fillStyle(WALL.wallpaper, 1).fillRect(0, 0, CONFIG.width, WALL.height);
    this.drawWallpaperPattern(g);
    this.drawWindow(g);
    this.drawBaseboard(g);
    this.drawGarland();
  }

  drawWallpaperPattern(g) {
    for (let x = WALL.patternStartX; x < CONFIG.width; x += WALL.patternStepX) {
      for (let y = WALL.patternStartY; y < WALL.height - WALL.patternStartY; y += WALL.patternStepY) {
        g.fillStyle(WALL.pattern, WALL.patternAlpha);
        g.fillRect(x, y, WALL.patternDot, WALL.patternDot);
        g.fillRect(x - 3, y + 4, WALL.patternDot, WALL.patternDot);
        g.fillRect(x + 3, y + 4, WALL.patternDot, WALL.patternDot);
      }
    }
  }

  drawWindow(g) {
    const x = WINDOW.x - WINDOW.width / 2;
    const y = WINDOW.y - WINDOW.height / 2;
    g.fillStyle(WALL.baseboardShade, 1).fillRect(
      x - WINDOW.framePad, y - WINDOW.framePad,
      WINDOW.width + WINDOW.framePad * 2, WINDOW.height + WINDOW.framePad * 2,
    );
    g.fillStyle(WINDOW.sky, 1).fillRect(x, y, WINDOW.width, WINDOW.height);
    g.fillStyle(WINDOW.moon, 1).fillCircle(x + WINDOW.width - WINDOW.moonOffsetX, y + WINDOW.moonOffsetY, WINDOW.moonRadius);
    g.fillStyle(WINDOW.sky, 1).fillCircle(x + WINDOW.width - WINDOW.moonCutX, y + WINDOW.moonCutY, WINDOW.moonCutRadius);
    g.fillStyle(WINDOW.trim, 1);
    g.fillRect(WINDOW.x - WINDOW.crossbarWidth / 2, y, WINDOW.crossbarWidth, WINDOW.height);
    g.fillRect(x, WINDOW.y - WINDOW.crossbarWidth / 2, WINDOW.width, WINDOW.crossbarWidth);
    g.lineStyle(WINDOW.frameWidth, WALL.baseboard, 1).strokeRect(
      x - WINDOW.frameInnerPad, y - WINDOW.frameInnerPad,
      WINDOW.width + WINDOW.frameInnerPad * 2,
      WINDOW.height + WINDOW.frameInnerPad * 2,
    );
  }

  drawBaseboard(g) {
    g.fillStyle(WALL.baseboardShade, 1).fillRect(0, WALL.height - WALL.baseboardHeight, CONFIG.width, WALL.baseboardHeight);
    g.fillStyle(WALL.baseboard, 1).fillRect(0, WALL.height - WALL.baseboardHeight, CONFIG.width, WALL.baseboardFaceHeight);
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
