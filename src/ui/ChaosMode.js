// Владелец: Участник 3. Изолированный режим (можно удалить одним файлом + 2 строки в Hud.js).
import { CONFIG } from '../config.js';
import { SnowBall } from '../objects/SnowBall.js';
import { TEXT_RES } from './Fonts.js';

const SEQUENCE = ['KeyA', 'KeyA', 'KeyS', 'KeyS', 'KeyD', 'KeyD', 'KeyW', 'KeyW'];
const MAX_BALLS = 60;
const BURST_COUNT = 5;
const BURST_SPREAD = 0.22;

export class ChaosMode {
  constructor(scene) {
    this.scene = scene;
    this.active = false;
    this.buffer = [];
    this.badge = scene.add.text(CONFIG.width - 16, 12, '', {
      fontSize: '18px', color: '#ff5e5e', stroke: '#000000', strokeThickness: 3, resolution: TEXT_RES,
    }).setOrigin(1, 0).setDepth(10);

    scene.input.keyboard.on('keydown', (event) => this.onKey(event));
    scene.input.on('pointerdown', (pointer) => this.onPointer(pointer));
  }

  onKey(event) {
    this.buffer.push(event.code);
    if (this.buffer.length > SEQUENCE.length) this.buffer.shift();

    if (this.buffer.length === SEQUENCE.length && SEQUENCE.every((k, i) => this.buffer[i] === k)) {
      this.buffer = [];
      this.active = !this.active;
      this.badge.setText(this.active ? '∞' : '');
    }
  }

  onPointer(pointer) {
    if (!this.active || this.scene.paused) return;
    if (this.scene.balls.length >= MAX_BALLS) return;

    const { x, y } = this.scene.player;
    const baseAngle = Math.atan2(pointer.worldY - y, pointer.worldX - x);
    const half = (BURST_COUNT - 1) / 2;

    for (let i = 0; i < BURST_COUNT; i++) {
      const angle = baseAngle + (i - half) * BURST_SPREAD;
      const ball = new SnowBall(this.scene, x, y);
      ball.size = Math.min(CONFIG.ball.maxSize, 1.5);
      ball.applySize();
      ball.kick(x + Math.cos(angle) * 200, y + Math.sin(angle) * 200);
      this.scene.balls.push(ball);
    }
  }

  update(scene) {
    if (!this.active) return;

    scene.treeHp = Math.max(scene.treeHp, CONFIG.tree.hp);
    scene.mice.getChildren().forEach((mouse) => {
      if (mouse.active && mouse.crowns !== undefined) {
        mouse.crowns = CONFIG.king.crowns;
      }
    });
  }
}
