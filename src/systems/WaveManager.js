// Владелец: Участник 2. Волны мышей, затем босс.
import { CONFIG } from '../config.js';
import { Mouse } from '../objects/Mouse.js';
import { FastMouse } from '../objects/FastMouse.js';
import { FatMouse } from '../objects/FatMouse.js';
import { CandleMouse } from '../objects/CandleMouse.js';
import { MouseKing } from '../objects/MouseKing.js';

const TOP_HOLE_X = [120, 480, 840];
const HOLE_SPAWN_CHANCE = 0.5;
const BOSS_SPAWN_PAD = 44;
const BOSS_TOP_OFFSET = 30;

// В быстром раунде волна та же, только мыши выходят чаще (скорость всей игры задаёт GameScene).
function speedUpWave(wave) {
  return { ...wave, intervalMs: Math.round(wave.intervalMs / CONFIG.quick.spawnFaster) };
}

export class WaveManager {
  constructor(scene, mice, { endless = Boolean(scene.endless || CONFIG.endless?.enabled) } = {}) {
    this.scene = scene;
    this.mice = mice;
    this.endless = endless;
    this.waveNumber = 0;     // 0 — ещё не начали
    this.spawning = false;   // идёт ли сейчас выпуск мышей
    this.waiting = false;    // пауза между волнами
    this.bossSpawned = false;
    this.king = null;
    this.remainingToSpawn = 0;
    this.requiredTypes = [];
    this.waveSpeedMult = 1;
    // В быстром раунде волны ускорены и пауза короче — чтобы на показе успеть обе концовки.
    this.waves = scene.quick ? CONFIG.waves.map(speedUpWave) : CONFIG.waves;
    this.pauseMs = scene.quick ? CONFIG.quick.pauseBetweenWavesMs : CONFIG.pauseBetweenWavesMs;

    this.onKingSummons = (x, y) => this.spawnSummons(x, y);
    scene.events.on('kingSummons', this.onKingSummons);
    // Снимаем подписку сами, чтобы при рестарте король не звал лишних мышей.
    scene.events.once('shutdown', () => scene.events.off('kingSummons', this.onKingSummons));
  }

  start() {
    this.startWave(1);
  }

  isBossWave(number) {
    const storyCount = this.waves.length;
    if (!this.endless) return number > storyCount;
    return number > storyCount && (number - storyCount - 1) % CONFIG.endless.bossEvery === 0;
  }

  waveScale(number) {
    const extra = Math.max(0, number - this.waves.length);
    return (1 + CONFIG.endless.growth) ** extra;
  }

  waveConfig(number) {
    if (number <= this.waves.length) {
      return { ...this.waves[number - 1], speedMult: 1 };
    }
    const last = this.waves[this.waves.length - 1];
    const scale = this.waveScale(number);
    const { minIntervalMs, maxSpeedMult } = CONFIG.endless;
    return {
      ...last,
      count: Math.round(last.count * scale),
      intervalMs: Math.max(minIntervalMs, Math.round(last.intervalMs / scale)),
      speedMult: Math.min(maxSpeedMult, scale),
    };
  }

  startWave(number) {
    this.waveNumber = number;
    this.waiting = false;

    if (this.isBossWave(number)) {
      this.waveSpeedMult = Math.min(CONFIG.endless.maxSpeedMult, this.waveScale(number - 1));
      this.spawnBoss();
      return;
    }

    const wave = this.waveConfig(number);
    this.waveSpeedMult = wave.speedMult;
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
    const bossBusy = this.endless ? this.king?.active : this.bossSpawned;
    const waveCleared = this.waveNumber > 0 && !this.spawning && !this.waiting && !bossBusy
      && this.mice.countActive() === 0;

    if (waveCleared) {
      this.waiting = true;
      this.scene.time.delayedCall(this.pauseMs, () => this.startWave(this.waveNumber + 1));
    }
  }

  spawnTopY() {
    return CONFIG.mouseMoves.spawnTopY;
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
    let mouse;
    if (type === 'fast') mouse = new FastMouse(this.scene, 0, 0);
    else if (type === 'candle') mouse = new CandleMouse(this.scene, 0, 0);
    else if (type === 'fat') mouse = new FatMouse(this.scene, 0, 0);
    else mouse = new Mouse(this.scene, 0, 0);
    mouse.speedMult = this.waveSpeedMult;
    return mouse;
  }

  spawnBoss() {
    this.bossSpawned = true;
    this.scene.events.emit('bossStarted');
    this.king = new MouseKing(this.scene, 0, 0);
    // В быстром раунде король идёт с обычной скоростью: снимаем с него ускорение всей игры.
    this.king.speedMult = this.scene.quick ? 1 / CONFIG.quick.gameSpeed : this.waveSpeedMult;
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
      const hole = this.pickHolePosition(topY);
      this.spawnAt(mouse, hole.x, hole.y);
      return;
    }

    const side = Phaser.Math.Between(0, 3);
    const x = side === 0 ? 0 : side === 1 ? width : Phaser.Math.Between(0, width);
    const y = side === 2 ? topY : side === 3 ? height : Phaser.Math.Between(topY, height);
    this.spawnAt(mouse, x, y);
  }

  // Мышь выходит из одной из трёх норок в плинтусе верхней стены.
  pickHolePosition(topY) {
    return { x: Phaser.Utils.Array.GetRandom(TOP_HOLE_X), y: topY };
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
    const maxActive = CONFIG.king.maxActiveMice;
    const count = Math.min(CONFIG.king.summonCount, Math.max(0, maxActive - this.mice.countActive()));
    if (count <= 0) return;

    const offset = CONFIG.king.summonOffset;
    const body = this.scene.tree?.body;
    const treeX = body ? (body.left + body.right) / 2 : CONFIG.tree.x;
    const treeY = body ? (body.top + body.bottom) / 2 : CONFIG.tree.y;
    const toTree = Math.atan2(treeY - y, treeX - x);
    const pad = 16;
    const minY = this.spawnTopY();

    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const angle = toTree + side * (Math.PI / 2);
      const sx = Phaser.Math.Clamp(x + Math.cos(angle) * offset, pad, CONFIG.width - pad);
      const sy = Phaser.Math.Clamp(y + Math.sin(angle) * offset, minY, CONFIG.height - pad);
      const minion = new Mouse(this.scene, 0, 0);
      minion.speedMult = this.waveSpeedMult;
      this.spawnAt(minion, sx, sy);
    }
  }

  isFinished() {
    return !this.endless && this.bossSpawned && this.mice.countActive() === 0 && !this.king?.active;
  }
}
