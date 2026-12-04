// Владелец: Участник 2. Волны мышей, затем босс.
import { CONFIG } from '../config.js';
import { Mouse } from '../objects/Mouse.js';
import { FastMouse } from '../objects/FastMouse.js';
import { FatMouse } from '../objects/FatMouse.js';
import { CandleMouse } from '../objects/CandleMouse.js';
import { MouseKing } from '../objects/MouseKing.js';

const TOP_HOLE_X = [120, 480, 840];
const SIDE_HOLE_INSET = 16;
const SIDE_HOLE_Y = 365;
const HOLE_SPAWN_CHANCE = 0.5;
const BOSS_SPAWN_PAD = 44;
const BOSS_TOP_OFFSET = 30;

export class WaveManager {
  constructor(scene, mice) {
    this.scene = scene;
    this.mice = mice;
    this.waveNumber = 0;     // 0 — ещё не начали
    this.spawning = false;   // идёт ли сейчас выпуск мышей
    this.waiting = false;    // пауза между волнами
    this.bossSpawned = false;
    this.king = null;
    this.remainingToSpawn = 0;
    this.requiredTypes = [];

    this.onKingSummons = (x, y) => this.spawnSummons(x, y);
    scene.events.on('kingSummons', this.onKingSummons);
    // Снимаем подписку сами, чтобы при рестарте король не звал лишних мышей.
    scene.events.once('shutdown', () => scene.events.off('kingSummons', this.onKingSummons));
  }

  start() {
    this.startWave(1);
  }

  startWave(number) {
    this.waveNumber = number;
    this.waiting = false;

    if (number > CONFIG.waves.length) {
      this.spawnBoss();
      return;
    }

    const wave = CONFIG.waves[number - 1];
    this.spawning = wave.count > 0;
    this.remainingToSpawn = wave.count;
    this.requiredTypes = [];
    if (wave.fatChance > 0) this.requiredTypes.push('fat');
    if (wave.candleChance > 0) this.requiredTypes.push('candle');
    if (wave.fastChance > 0) this.requiredTypes.push('fast');
    this.scene.events.emit('waveStarted', number);
    if (!this.spawning) return;

    this.scene.time.addEvent({
      delay: wave.intervalMs,
      repeat: wave.count - 1,
      callback: () => {
        this.spawn(this.createMouse(wave));
        if (--this.remainingToSpawn <= 0) this.spawning = false;
      },
    });
  }

  // Волна закончилась, когда все мыши выпущены и побеждены — тогда пауза и следующая.
  update() {
    const waveCleared = this.waveNumber > 0 && !this.spawning && !this.waiting && !this.bossSpawned
      && this.mice.countActive() === 0;

    if (waveCleared) {
      this.waiting = true;
      this.scene.time.delayedCall(CONFIG.pauseBetweenWavesMs, () => this.startWave(this.waveNumber + 1));
    }
  }

  spawnTopY() {
    return CONFIG.mouseMoves.spawnTopY ?? 90;
  }

  // Гарантирует хотя бы по одной мыши каждого вида из волны, сохраняя общие шансы.
  createMouse(wave) {
    let type;
    if (this.requiredTypes.length > 0 && this.remainingToSpawn <= this.requiredTypes.length) {
      type = this.requiredTypes.pop();
    } else {
      type = this.rollMouseType(wave);
      const index = this.requiredTypes.indexOf(type);
      if (index !== -1) this.requiredTypes.splice(index, 1);
    }
    return this.instantiateType(type);
  }

  rollMouseType(wave) {
    const roll = Math.random();
    if (roll < wave.fastChance) return 'fast';
    if (roll < wave.fastChance + wave.candleChance) return 'candle';
    if (roll < wave.fastChance + wave.candleChance + wave.fatChance) return 'fat';
    return 'normal';
  }

  instantiateType(type) {
    if (type === 'fast') return new FastMouse(this.scene, 0, 0);
    if (type === 'candle') return new CandleMouse(this.scene, 0, 0);
    if (type === 'fat') return new FatMouse(this.scene, 0, 0);
    return new Mouse(this.scene, 0, 0);
  }

  spawnBoss() {
    this.bossSpawned = true;
    this.scene.events.emit('bossStarted');
    this.king = new MouseKing(this.scene, 0, 0);
    this.spawn(this.king);
  }

  // Выпускает мышей из норок на стенах/полу или с краёв игровой зоны; босс появляется с отступом.
  spawn(mouse) {
    const { width, height } = CONFIG;
    const topY = this.spawnTopY();

    if (mouse instanceof MouseKing) {
      const pad = BOSS_SPAWN_PAD;
      const minY = topY + BOSS_TOP_OFFSET;
      const side = Phaser.Math.Between(0, 3);
      const x = side === 0 ? pad : side === 1 ? width - pad : Phaser.Math.Between(pad, width - pad);
      const y = side === 2 ? minY : side === 3 ? height - pad : Phaser.Math.Between(minY, height - pad);
      this.spawnAt(mouse, x, y);
      return;
    }

    if (Math.random() < HOLE_SPAWN_CHANCE) {
      const hole = this.pickHolePosition(width, topY);
      this.spawnAt(mouse, hole.x, hole.y);
      return;
    }

    const side = Phaser.Math.Between(0, 3);
    const x = side === 0 ? 0 : side === 1 ? width : Phaser.Math.Between(0, width);
    const y = side === 2 ? topY : side === 3 ? height : Phaser.Math.Between(topY, height);
    this.spawnAt(mouse, x, y);
  }

  pickHolePosition(width, topY) {
    const holes = [
      ...TOP_HOLE_X.map((x) => ({ x, y: topY })),
      { x: SIDE_HOLE_INSET, y: SIDE_HOLE_Y },
      { x: width - SIDE_HOLE_INSET, y: SIDE_HOLE_Y },
    ];
    return holes[Phaser.Math.Between(0, holes.length - 1)];
  }

  spawnAt(mouse, x, y) {
    mouse.setPosition(x, y);
    this.mice.add(mouse);
    mouse.body?.reset(x, y);
    // Обычные мыши при бегстве от кома не должны уходить за границы экрана.
    if (mouse.canFlee) mouse.setCollideWorldBounds(true);
    mouse.playSpawnAnim();
  }

  // Помощники появляются по бокам от короля, чтобы не застревать сразу на его пути к ёлке.
  spawnSummons(x, y) {
    const maxActive = CONFIG.king.maxActiveMice ?? 8;
    const count = Math.min(CONFIG.king.summonCount, Math.max(0, maxActive - this.mice.countActive()));
    if (count <= 0) return;

    const offset = CONFIG.king.summonOffset;
    const toTree = Math.atan2(CONFIG.tree.y - y, CONFIG.tree.x - x);
    const pad = 16;
    const minY = this.spawnTopY();

    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const angle = toTree + side * (Math.PI / 2);
      const sx = Phaser.Math.Clamp(x + Math.cos(angle) * offset, pad, CONFIG.width - pad);
      const sy = Phaser.Math.Clamp(y + Math.sin(angle) * offset, minY, CONFIG.height - pad);
      this.spawnAt(new Mouse(this.scene, 0, 0), sx, sy);
    }
  }

  isFinished() {
    return this.bossSpawned && this.mice.countActive() === 0 && !this.king?.active;
  }
}
