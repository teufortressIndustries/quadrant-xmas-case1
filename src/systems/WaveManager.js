// Владелец: Участник 2. Волны мышей, затем босс.
import { CONFIG } from '../config.js';
import { Mouse } from '../objects/Mouse.js';
import { FastMouse } from '../objects/FastMouse.js';
import { FatMouse } from '../objects/FatMouse.js';
import { CandleMouse } from '../objects/CandleMouse.js';
import { MouseKing } from '../objects/MouseKing.js';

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

  // Одна случайная величина сохраняет точные доли для каждого вида мышей в волне.
  createMouse(wave) {
    const roll = Math.random();

    if (roll < wave.fastChance) return new FastMouse(this.scene, 0, 0);
    if (roll < wave.fastChance + wave.candleChance) return new CandleMouse(this.scene, 0, 0);
    if (roll < wave.fastChance + wave.candleChance + wave.fatChance) return new FatMouse(this.scene, 0, 0);
    return new Mouse(this.scene, 0, 0);
  }

  spawnBoss() {
    this.bossSpawned = true;
    this.scene.events.emit('bossStarted');
    this.king = new MouseKing(this.scene, 0, 0);
    this.spawn(this.king);
  }

  // Ставит мышь в случайную точку на краю экрана.
  spawn(mouse) {
    const { width, height } = CONFIG;
    const side = Phaser.Math.Between(0, 3);
    const x = side === 0 ? 0 : side === 1 ? width : Phaser.Math.Between(0, width);
    const y = side === 2 ? 0 : side === 3 ? height : Phaser.Math.Between(0, height);

    this.spawnAt(mouse, x, y);
  }

  spawnAt(mouse, x, y) {
    mouse.setPosition(x, y);
    this.mice.add(mouse);
    mouse.playSpawnAnim();
  }

  // Помощники появляются по бокам от короля, чтобы не застревать сразу на его пути к ёлке.
  spawnSummons(x, y) {
    const { summonCount: count, summonOffset: offset } = CONFIG.king;
    const toTree = Math.atan2(CONFIG.tree.y - y, CONFIG.tree.x - x);
    const pad = 16;

    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const angle = toTree + side * (Math.PI / 2);
      const sx = Phaser.Math.Clamp(x + Math.cos(angle) * offset, pad, CONFIG.width - pad);
      const sy = Phaser.Math.Clamp(y + Math.sin(angle) * offset, pad, CONFIG.height - pad);
      this.spawnAt(new Mouse(this.scene, 0, 0), sx, sy);
    }
  }

  isFinished() {
    return this.bossSpawned && this.mice.countActive() === 0 && !this.king?.active;
  }
}
