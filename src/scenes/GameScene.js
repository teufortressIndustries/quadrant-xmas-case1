// Владелец: Участник 1. Сцена уровня: собирает все части игры вместе.
import { CONFIG } from '../config.js';
import { SnowField } from '../systems/SnowField.js';
import { WaveManager } from '../systems/WaveManager.js';
import { Sound } from '../systems/Sound.js';
import { Player } from '../objects/Player.js';
import { Snowball } from '../objects/Snowball.js';
import { Hud } from '../ui/Hud.js';
import { Tutorial } from '../ui/Tutorial.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  create() {
    this.score = 0;
    this.finished = false;

    this.snow = new SnowField(this);
    this.tree = this.physics.add.staticImage(CONFIG.tree.x, CONFIG.tree.y, 'tree');
    this.treeHp = CONFIG.tree.hp;
    this.player = new Player(this, CONFIG.tree.x, CONFIG.tree.y + 100);

    this.mice = this.physics.add.group();
    this.snowballs = this.physics.add.group();

    this.waves = new WaveManager(this, this.mice);
    this.sounds = new Sound(this);
    this.hud = new Hud(this);
    this.tutorial = new Tutorial(this, () => this.waves.start());

    this.sounds.music('music');
    this.input.on('pointerdown', (pointer) => this.throwSnowball(pointer));
    this.physics.add.overlap(this.snowballs, this.mice, (ball, mouse) => this.onSnowballHit(ball, mouse));
    this.physics.add.overlap(this.tree, this.mice, (tree, mouse) => this.onMouseReachTree(mouse));

    // События сцены живут и после перезапуска уровня — снимаем наши подписки при выходе,
    // иначе при «Ещё раз» старые обработчики сработают второй раз.
    this.events.once('shutdown', () => {
      this.events.off('waveStarted');
      this.events.off('bossStarted');
      this.events.off('snowballThrown');
    });
  }

  update(time, delta) {
    const dt = delta / 1000;

    this.snow.update(dt);
    this.player.update(dt, this.snow);
    this.mice.getChildren().slice().forEach((mouse) => mouse.update(this.tree));
    this.waves.update();
    this.tutorial.update(this.player);
    this.hud.update(this);

    if (this.waves.isFinished()) this.finish(true);
  }

  throwSnowball(pointer) {
    const size = this.player.takeSnowball();
    if (size === 0) return;

    const ball = new Snowball(this, this.player.x, this.player.y, size);
    this.snowballs.add(ball); // сначала в группу, потом запуск: группа сбрасывает скорость
    ball.launch(pointer.worldX, pointer.worldY);
    this.sounds.play('throw');
    this.events.emit('snowballThrown');
  }

  onSnowballHit(ball, mouse) {
    if (!ball.active || !mouse.active) return;

    const killed = mouse.hit(ball.damage);
    if (killed) this.score += mouse.stats.score;
    if (!ball.pierce) ball.destroy();
    this.sounds.play('hit');
  }

  onMouseReachTree(mouse) {
    this.treeHp -= mouse.stats.damage;
    mouse.destroy();
    this.cameras.main.shake(150, 0.01);
    this.sounds.play('treeHit');

    if (this.treeHp <= 0) this.finish(false);
  }

  finish(win) {
    if (this.finished) return;
    this.finished = true;
    this.scene.start('Result', { win, score: this.score });
  }
}
