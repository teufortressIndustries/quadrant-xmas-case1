// Владелец: Участник 1. Сцена уровня: собирает все части игры вместе.
import { CONFIG } from '../config.js';
import { SnowField } from '../systems/SnowField.js';
import { WaveManager } from '../systems/WaveManager.js';
import { Sound } from '../systems/Sound.js';
import { Player } from '../objects/Player.js';
import { SnowBall } from '../objects/SnowBall.js';
import { SnowWall } from '../objects/SnowWall.js';
import { Snowman } from '../objects/Snowman.js';
import { Hud } from '../ui/Hud.js';
import { Tutorial } from '../ui/Tutorial.js';

const SCENE_EVENTS = ['waveStarted', 'bossStarted', 'ballKicked', 'built', 'strike'];

export class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  create() {
    this.score = 0;
    this.finished = false;
    this.dt = 0;

    this.snow = new SnowField(this);
    this.tree = this.physics.add.staticImage(CONFIG.tree.x, CONFIG.tree.y, 'tree');
    this.treeHp = CONFIG.tree.hp;
    this.player = new Player(this, CONFIG.tree.x, CONFIG.tree.y + 110);

    this.carried = null;     // ком, который катит Щелкунчик
    this.balls = [];         // комы, которые катятся сами после удара
    this.respawning = false;
    this.mice = this.physics.add.group();
    this.structures = this.physics.add.staticGroup(); // стены и снеговики

    this.waves = new WaveManager(this, this.mice);
    this.sounds = new Sound(this);
    this.hud = new Hud(this);
    this.tutorial = new Tutorial(this, () => this.waves.start());

    this.setupControls();
    this.physics.add.overlap(this.tree, this.mice, (tree, mouse) => this.onMouseReachTree(mouse));
    this.physics.add.collider(this.mice, this.structures, (mouse, wall) => {
      wall.damage(mouse.stats.gnawPerSecond * this.dt);
    });
    this.sounds.music('music');

    // События сцены живут и после перезапуска уровня — снимаем подписки при выходе,
    // иначе при «Ещё раз» старые обработчики сработают второй раз.
    this.events.once('shutdown', () => SCENE_EVENTS.forEach((name) => this.events.off(name)));
  }

  setupControls() {
    this.buildKey = this.input.keyboard.addKey('E');
    this.input.on('pointerdown', (pointer) => {
      if (pointer.leftButtonDown()) this.kickBall(pointer.worldX, pointer.worldY);
    });
  }

  update(time, delta) {
    this.dt = delta / 1000;

    this.snow.update(this.dt);
    this.player.update(this.dt, this.snow);
    this.updateBalls();
    this.mice.getChildren().slice().forEach((mouse) => mouse.update(this.tree, this.snow, this.dt));
    this.structures.getChildren().slice().forEach((s) => s.update(this.dt, this.mice));
    this.checkBallHits();

    if (Phaser.Input.Keyboard.JustDown(this.buildKey)) this.buildFromBall();

    this.waves.update();
    this.tutorial.update(this);
    this.hud.update(this);
    if (this.waves.isFinished()) this.finish(true);
  }

  updateBalls() {
    if (this.carried && !this.carried.active) this.carried = null;
    if (this.carried) {
      this.carried.followPlayer(this.player, this.dt, this.snow);
    } else {
      this.respawnBall();
    }

    this.balls.forEach((ball) => ball.roll(this.dt, this.snow));
    this.balls = this.balls.filter((ball) => ball.active);
  }

  // Новый маленький ком появляется перед Щелкунчиком не сразу, а через паузу.
  respawnBall() {
    if (this.respawning) return;
    this.respawning = true;
    this.time.delayedCall(CONFIG.ball.respawnMs, () => {
      this.carried = new SnowBall(this, this.player.x, this.player.y);
      this.respawning = false;
    });
  }

  kickBall(targetX, targetY) {
    if (!this.carried) return;

    this.carried.kick(targetX, targetY);
    this.balls.push(this.carried);
    this.carried = null;
    this.sounds.play('kick');
    this.events.emit('ballKicked');
  }

  // Ком становится стеной, а большой ком — снеговиком, который сам кидает снежки.
  buildFromBall() {
    const ball = this.carried;
    if (!ball || ball.size < CONFIG.build.wallMinSize) return;

    const Building = ball.size >= CONFIG.build.snowmanMinSize ? Snowman : SnowWall;
    this.structures.add(new Building(this, ball.x, ball.y, ball.size));
    ball.destroy();
    this.carried = null;
    this.sounds.play('build');
    this.events.emit('built');
  }

  checkBallHits() {
    const balls = [this.carried, ...this.balls].filter((ball) => ball && ball.active);
    this.mice.getChildren().slice().forEach((mouse) => {
      balls.forEach((ball) => {
        if (!mouse.active || !ball.active) return;
        const touching = Phaser.Math.Distance.BetweenPoints(ball, mouse) < ball.radius + mouse.radius;
        if (touching) this.onBallHitsMouse(ball, mouse);
      });
    });
  }

  // Ком достаточно большой — мышь побеждена, ком катится дальше. Иначе ком разбивается.
  onBallHitsMouse(ball, mouse) {
    const defeated = mouse.hit(ball.size);
    this.sounds.play('hit');
    if (!defeated) {
      ball.destroy();
      return;
    }

    this.addScore(mouse.stats.score);
    ball.kills++;
    if (ball.rolling && ball.kills === CONFIG.kick.strikeCount) {
      this.addScore(CONFIG.kick.strikeBonus);
      this.events.emit('strike');
    }
  }

  // Вызывают мыши со свечками: снег вокруг превращается в лёд, постройки тают.
  meltAround(x, y, radius, dt) {
    this.snow.melt(x, y, radius);
    this.structures.getChildren().slice().forEach((s) => {
      if (Phaser.Math.Distance.Between(x, y, s.x, s.y) < radius + s.displayWidth / 2) {
        s.damage(CONFIG.candleMouse.meltPerSecond * dt);
      }
    });
  }

  onMouseReachTree(mouse) {
    this.treeHp -= mouse.stats.damage;
    mouse.onReachTree(this.tree);
    this.cameras.main.shake(150, 0.01);
    this.sounds.play('treeHit');

    if (this.treeHp <= 0) this.finish(false);
  }

  addScore(points) {
    this.score += points;
  }

  finish(win) {
    if (this.finished) return;
    this.finished = true;
    this.scene.start('Result', { win, score: this.score });
  }
}
