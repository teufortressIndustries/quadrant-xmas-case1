// Владелец: Участник 2. Волны мышей, затем босс.
import { CONFIG } from '../config.js';
import { Mouse } from '../objects/Mouse.js';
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
    this.spawning = true;
    this.scene.events.emit('waveStarted', number);
    this.scene.time.addEvent({
      delay: wave.intervalMs,
      repeat: wave.count - 1,
      callback: () => this.spawn(this.createMouse(wave)),
    });
    this.scene.time.delayedCall(wave.intervalMs * wave.count, () => { this.spawning = false; });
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

  // Обычная мышь или мышь со свечкой — по доле candleChance из настроек волны.
  createMouse(wave) {
    const withCandle = Math.random() < wave.candleChance;
    return withCandle ? new CandleMouse(this.scene, 0, 0) : new Mouse(this.scene, 0, 0);
  }

  spawnBoss() {
    this.bossSpawned = true;
    this.scene.events.emit('bossStarted');
    this.spawn(new MouseKing(this.scene, 0, 0));
  }

  // Ставит мышь в случайную точку на краю экрана.
  spawn(mouse) {
    const { width, height } = CONFIG;
    const side = Phaser.Math.Between(0, 3);
    const x = side === 0 ? 0 : side === 1 ? width : Phaser.Math.Between(0, width);
    const y = side === 2 ? 0 : side === 3 ? height : Phaser.Math.Between(0, height);

    mouse.setPosition(x, y);
    this.mice.add(mouse);
  }

  isFinished() {
    return this.bossSpawned && this.mice.countActive() === 0;
  }
}
