import { CONFIG } from '../config.js';
import { SnowField } from '../systems/SnowField.js';
import { WaveManager } from '../systems/WaveManager.js';
import { Sound } from '../systems/Sound.js';
import { Effects } from '../systems/Effects.js';
import { Lighting, LIGHT_SOURCES } from '../systems/Lighting.js';
import { Room, FLOOR_TOP } from '../systems/Room.js';
import { Ambience } from '../systems/Ambience.js';
import { Footprints } from '../systems/Footprints.js';
import { Player } from '../objects/Player.js';
import { SnowBall } from '../objects/SnowBall.js';
import { SnowWall } from '../objects/SnowWall.js';
import { Snowman } from '../objects/Snowman.js';
import { SnowLeopard } from '../objects/SnowLeopard.js';
import { MarieHelp } from '../objects/MarieHelp.js';
import { CandleMouse } from '../objects/CandleMouse.js';
import { MouseKing } from '../objects/MouseKing.js';
import { Hud } from '../ui/Hud.js';
import { Tutorial } from '../ui/Tutorial.js';
import { TouchControls } from '../ui/TouchControls.js';
import { t } from '../i18n.js';
import { TEXT_FONT, TEXT_RES } from '../ui/Fonts.js';
import { makeButton } from '../ui/Button.js';

const SCENE_EVENTS = [
  'waveStarted', 'bossStarted', 'ballKicked', 'built', 'strike', 'crownLost', 'kingAngry', 'kingSummons',
];
const COMBAT_SOUNDS = ['kick', 'build', 'hit', 'treeHit'];
const DEPTH_BASE = 2; // между тенями и снежной пылью (6)
const DEPTH_SCALE = CONFIG.height;
const TREE_TRUNK_INSET = 6 / 128;
const TREE_BASE = { width: 60, height: 40, bottomInset: 6 };
const TREE_REFLECTION_ALPHA = 0.48;
const TREE_REFLECTION_PULSE = 0.32;
const PAUSE_MENU_GAP = 44;
const PAUSE_LIFT = 40; // выше центра, чтобы не перекрывать подсказку обучения
const CANDLE_FLICKER = { amount: 0.1, periodMs: 565.4866776461628 };
const CANDLE_FLAME = { x: 9, y: -3 };
const SCENE_DECOR = {
  shadowWidth: 34,
  shadowHeight: 12,
  shadowColor: 0x000000,
  shadowDepth: -0.25,
  shadowYOffset: 10,
  vignetteCenter: 0.5,
  vignetteRadius: 0.82,
  vignetteStrength: 0.25,
};

export class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  init(data) {
    this.endless = Boolean(data?.endless);
    this.quick = Boolean(data?.quick);
  }

  create() {
    this.score = 0;
    this.combo = 0;
    this.lastKillAt = -Infinity;
    this.stats = { kills: 0, strikes: 0, bestCombo: 0 };
    this.playedMs = 0;
    this.finished = false;
    this.paused = false;
    this.frozenMs = 0;
    this.dt = 0;
    // При рестарте из паузы сбрасываем паузу часов сцены и звука.
    this.time.paused = false;
    this.sound.resumeAll();

    this.createPlayfield();
    this.setGameSpeed(this.quick ? CONFIG.quick.gameSpeed : 1);
    this.waves = new WaveManager(this, this.mice);
    this.sounds = new Sound(this);
    this.effects = new Effects(this);
    this.lighting = new Lighting(this);
    this.ambience = new Ambience(this);
    this.addVignette();
    this.hud = new Hud(this);
    this.tutorial = new Tutorial(this, () => this.waves.start());
    this.marieHelp = new MarieHelp(this);

    this.setupControls();
    this.setupCollisions();
    this.events.once('bossStarted', () => this.marieHelp.showReady());
    this.events.on('bossStarted', () => this.room.strikeClock());
    this.events.on('crownLost', (x, y) => {
      this.effects.puff(x, y, 24);
      this.freeze(CONFIG.effects.crownFreezeMs);
    });
    this.sounds.music('music');

    // Снимаем подписки и старые боевые звуки, чтобы не дублировались после рестарта.
    this.events.once('shutdown', () => {
      SCENE_EVENTS.forEach((name) => this.events.off(name));
      COMBAT_SOUNDS.forEach((key) => this.sound.removeByKey(key));
      this.game.canvas.style.imageRendering = '';
    });

    this.game.canvas.style.imageRendering = 'pixelated';
  }

  createPlayfield() {
    this.room = new Room(this);
    this.physics.world.setBounds(0, FLOOR_TOP, CONFIG.width, CONFIG.height - FLOOR_TOP);
    this.snow = new SnowField(this);
    this.footprints = new Footprints(this);
    this.tree = this.physics.add.staticImage(CONFIG.tree.x, CONFIG.tree.y, 'tree');
    this.tree.setScale(CONFIG.room.treeScale);
    this.tree.refreshBody();
    this.setTreeBase();
    this.fireplace = this.add.sprite(CONFIG.fireplace.x, CONFIG.fireplace.y, 'fireplace').play('fireplace-burn');
    this.treeHp = CONFIG.tree.hp;
    this.player = new Player(this, CONFIG.tree.x, CONFIG.tree.y + 110);
    this.playerShadow = this.add.ellipse(
      this.player.x, this.player.y, SCENE_DECOR.shadowWidth, SCENE_DECOR.shadowHeight,
      SCENE_DECOR.shadowColor, CONFIG.room.shadowAlpha,
    ).setDepth(SCENE_DECOR.shadowDepth);

    this.carried = null;
    this.balls = [];
    this.leopard = null;
    this.respawning = false;
    this.mice = this.physics.add.group();
    this.structures = this.physics.add.staticGroup();
  }

  // Хитбокс только у основания ёлки, чтобы мыши грызли ствол, а не верхушку.
  setTreeBase() {
    const scale = CONFIG.room.treeScale;
    const { width, height } = this.tree.frame;
    const body = this.tree.body;
    body.setSize(TREE_BASE.width * scale, TREE_BASE.height * scale, false);
    body.setOffset(
      (width - TREE_BASE.width) * scale / 2,
      (height - TREE_BASE.height - TREE_BASE.bottomInset) * scale,
    );
    this.treeBase = { x: body.center.x, y: body.center.y };
  }

  setupCollisions() {
    this.physics.add.overlap(this.tree, this.mice, (tree, mouse) => this.onMouseReachTree(mouse));
    this.physics.add.collider(this.mice, this.structures, (mouse, wall) => {
      wall.damage(mouse.stats.gnawPerSecond * this.dt);
    });
  }

  setupLeopardCollisions(leopard) {
    const mice = this.physics.add.overlap(leopard, this.mice, (ally, mouse) => ally.hitMouse(mouse));
    leopard.once('destroy', (ally, fromScene) => {
      this.leopard = null;
      // При закрытии сцены Arcade сам удаляет все коллайдеры.
      if (!fromScene) mice.destroy();
    });
  }

  setupControls() {
    this.keys = this.input.keyboard.addKeys('E,ESC,P,Q,R,SPACE');
    // На тач-экранах толчок идёт с отдельной кнопки, чтобы не срабатывать от джойстика.
    this.input.on('pointerdown', (pointer) => {
      if (pointer.wasTouch) return;
      if (pointer.leftButtonDown()) this.kickBall(pointer.worldX, pointer.worldY);
    });

    this.pauseLabel = this.add
      .text(CONFIG.width / 2, CONFIG.height / 2 - PAUSE_LIFT, t('paused'), {
        fontFamily: TEXT_FONT, fontSize: '28px', color: '#fff2d5', backgroundColor: '#090d1ee0', padding: { x: 28, y: 18 },
        align: 'center', lineSpacing: 4,
        resolution: TEXT_RES,
      })
      .setOrigin(0.5)
      .setDepth(20)
      .setVisible(false);
    const menuY = this.pauseLabel.y + this.pauseLabel.height / 2 + PAUSE_MENU_GAP;
    this.menuButton = makeButton(this, CONFIG.width / 2, menuY, t('menu'), () => {
      this.togglePause();
      this.scene.start('Menu');
    }, { compact: true })
      .setDepth(20)
      .setVisible(false);

    this.touch = new TouchControls(this, {
      onKick: () => this.kickForward(),
      onBuild: () => this.buildFromBall(),
      onSlipper: () => this.marieHelp.tryUse(),
      onPause: () => this.togglePause(),
    });
  }

  update(time, delta) {
    const JustDown = Phaser.Input.Keyboard.JustDown;
    if (JustDown(this.keys.R)) {
      if (this.paused) this.togglePause();
      this.scene.restart({ endless: this.endless, quick: this.quick });
      return;
    }
    const escPressed = JustDown(this.keys.ESC);
    const pPressed = JustDown(this.keys.P);
    if (escPressed || pPressed) this.togglePause();
    const wantsBuild = JustDown(this.keys.E);
    const wantsKick = JustDown(this.keys.SPACE);
    const wantsSlipper = JustDown(this.keys.Q);
    if (this.paused || this.finished) return;
    delta *= this.speed;
    this.playedMs += delta;

    if (this.frozenMs > 0) {
      this.frozenMs -= delta;
      if (this.frozenMs <= 0) this.physics.resume();
      this.sortByDepth();
      return;
    }

    this.dt = delta / 1000;
    this.snow.melt(this.fireplace.x, this.fireplace.y, CONFIG.fireplace.meltRadius, true);
    this.snow.update(this.dt);
    this.player.update(this.dt, this.snow, this.touch.direction);
    this.playerShadow.setPosition(this.player.x, this.player.y + SCENE_DECOR.shadowYOffset);
    this.updateBalls();
    this.mice.getChildren().slice().forEach((mouse) => {
      mouse.update(this.treeBase, this.snow, this.dt);
      if (!mouse.active) return;
      if (!mouse.shadow && !mouse.spawning) this.addMouseShadow(mouse);
      this.updateMouseShadow(mouse);
    });
    this.structures.getChildren().slice().forEach((s) => s.update(this.dt, this.mice));
    if (this.hasLeopard()) this.leopard.update(this.dt, this.mice);
    this.footprints.update(this.dt, [this.player, this.leopard, ...this.mice.getChildren()]);
    this.checkBallHits();

    if (this.frozenMs <= 0) {
      this.marieHelp.update(delta);
      if (wantsSlipper) this.marieHelp.tryUse();
    }
    if (wantsBuild) this.buildFromBall();
    if (wantsKick) this.kickForward();

    this.waves.update();
    this.sortByDepth();
    this.tutorial.update(this);
    this.hud.update(this);
    this.lighting.update(this.collectLights(time));
    if (this.waves.isFinished()) this.finish(true);
  }

  setGameSpeed(speed) {
    this.speed = speed;
    this.physics.world.timeScale = 1 / speed; // в Arcade меньше = быстрее
    this.time.timeScale = speed;
    this.tweens.timeScale = speed;
  }

  sortByDepth() {
    const setDepth = (obj) => {
      if (!obj?.active) return;
      const inset = obj === this.tree ? TREE_TRUNK_INSET : 0;
      const bottomY = obj.y + obj.displayHeight * (1 - obj.originY - inset);
      const depth = DEPTH_BASE + bottomY / DEPTH_SCALE;
      if (obj.depth !== depth) obj.setDepth(depth);
    };

    setDepth(this.tree);
    setDepth(this.player);
    setDepth(this.carried);
    setDepth(this.leopard);
    this.balls.forEach(setDepth);
    this.mice.getChildren().forEach(setDepth);
    this.structures.getChildren().forEach(setDepth);
  }

  addMouseShadow(mouse) {
    const shadow = this.add.ellipse(
      mouse.x, mouse.y, SCENE_DECOR.shadowWidth, SCENE_DECOR.shadowHeight,
      SCENE_DECOR.shadowColor, CONFIG.room.shadowAlpha,
    ).setDepth(SCENE_DECOR.shadowDepth);
    mouse.shadow = shadow;
    mouse.once('destroy', () => shadow.destroy());
  }

  updateMouseShadow(mouse) {
    if (!mouse.shadow?.active) return;
    if (mouse.slamming || mouse.spawning) return; // в прыжке тень остаётся на полу
    mouse.shadow.setPosition(mouse.x, mouse.y + SCENE_DECOR.shadowYOffset);
  }

  addVignette() {
    const postFx = this.cameras.main.postFX;
    if (this.renderer.type !== Phaser.WEBGL || !postFx?.addVignette) return;
    postFx.addVignette(SCENE_DECOR.vignetteCenter, SCENE_DECOR.vignetteCenter, SCENE_DECOR.vignetteRadius, SCENE_DECOR.vignetteStrength);
  }

  collectLights(time) {
    const light = CONFIG.light;
    const {
      treeColor, treePulse, treeReflections, fireplaceGlow: fire, candleColor, kingColor, windowSquashY,
    } = LIGHT_SOURCES;
    const fireScale = 1 + pulse(time, fire.flicker) + pulse(time, fire.flutter);
    const lights = [
      {
        x: this.room.windowCenter.x, y: this.room.windowCenter.y,
        radius: light.windowRadius, squashY: windowSquashY,
      },
      {
        x: this.tree.x, y: this.tree.y,
        radius: light.treeRadius * (1 + pulse(time, treePulse)), color: treeColor,
      },
      {
        x: this.fireplace.x, y: this.fireplace.y + fire.yOffset,
        radius: light.fireplaceRadius * fireScale, squashY: fire.squashY, color: fire.color,
      },
      {
        x: this.fireplace.x, y: this.fireplace.y + fire.hearthYOffset,
        radius: fire.hearthRadius * fireScale, color: fire.color,
      },
      { x: this.player.x, y: this.player.y, radius: light.playerRadius },
    ];
    for (const reflection of treeReflections) {
      const { x, y, radius, color, periodMs, phase } = reflection;
      const brightness = 1 + pulse(time, { amount: TREE_REFLECTION_PULSE, periodMs, phase });
      lights.push({ x: this.tree.x + x, y: this.tree.y + y, radius, color, alpha: TREE_REFLECTION_ALPHA * brightness });
    }
    this.mice.getChildren().forEach((mouse, index) => {
      if (mouse instanceof CandleMouse) {
        const radius = light.candleRadius * (1 + pulse(time, CANDLE_FLICKER, index));
        const side = mouse.flipX ? -1 : 1;
        lights.push({ x: mouse.x + side * CANDLE_FLAME.x, y: mouse.y + CANDLE_FLAME.y, radius, color: candleColor });
      }
      if (mouse instanceof MouseKing) {
        lights.push({ x: mouse.x, y: mouse.y, radius: light.kingRadius, color: kingColor });
      }
    });
    this.room.sconces.forEach((sconce, index) => {
      const radius = light.sconceRadius * (1 + pulse(time, CANDLE_FLICKER, index));
      lights.push({ x: sconce.x, y: sconce.y, radius, color: candleColor });
    });
    return lights;
  }

  updateBalls() {
    if (this.carried && !this.carried.active) this.carried = null;
    if (this.carried) {
      this.carried.followPlayer(this.player, this.dt, this.snow);
    } else {
      this.respawnBall();
    }

    // Чистим уничтоженные комы до roll(), иначе у удалённого спрайта уже нет scene.
    this.balls = this.balls.filter((ball) => ball.active);
    this.balls.forEach((ball) => ball.roll(this.dt, this.snow));
    this.hitStructures();
    this.hitRoomEdges();
    this.mergeBalls();
    this.trimStoppedBalls();
    this.collectStoppedBalls();
  }

  // Сквозь снеговика ком проходит свободно, сталкивается только со стенами.
  hitStructures() {
    const walls = this.structures.getChildren().filter((building) => !(building instanceof Snowman));
    this.balls.forEach((ball) => {
      if (!ball.active || !ball.rolling) return;
      for (const wall of walls) {
        const point = wall.active && ball.touchPoint(wall.body);
        if (!point) continue;
        this.ballHitsWall(ball, point);
        return;
      }
    });
  }

  hitRoomEdges() {
    const bounds = this.physics.world.bounds;
    this.balls.forEach((ball) => {
      if (!ball.active || !ball.rolling) return;
      const touch = ball.edgeTouch(bounds);
      if (touch) this.ballHitsWall(ball, touch.point, touch.normal);
    });
  }

  ballHitsWall(ball, point, inward) {
    if (ball.velocity.length() >= CONFIG.kick.shatterSpeed) this.shatterBall(ball);
    else ball.bounceOff(point, inward);
  }

  shatterBall(ball) {
    const { shatterPuff, shatterFreezeMs, shatterShakeMs, shatterShake } = CONFIG.kick;
    this.effects.puff(ball.x, ball.y, shatterPuff);
    this.effects.ring(ball.x, ball.y, ball.radius, 0xffffff);
    ball.scatterSnow();
    this.sounds.play('hit');
    this.freeze(shatterFreezeMs);
    this.cameras.main.shake(shatterShakeMs, shatterShake);
    ball.destroy();
  }

  mergeBalls() {
    for (let i = 0; i < this.balls.length; i++) {
      const a = this.balls[i];
      if (!a.active) continue;
      for (let j = i + 1; j < this.balls.length; j++) {
        const b = this.balls[j];
        if (!b.active || (!a.rolling && !b.rolling)) continue;
        if (Phaser.Math.Distance.BetweenPoints(a, b) >= a.radius + b.radius) continue;

        // Лежащий ком остаётся на месте и принимает импульс от налетевшего.
        let winner = a;
        if (!a.stopped && (b.stopped || b.velocity.lengthSq() > a.velocity.lengthSq())) {
          winner = b;
        }
        const other = winner === a ? b : a;
        this.mergeBallPair(winner, other);
        if (other === a) break;
      }
    }
  }

  mergeBallPair(winner, other) {
    const momentum = other.velocity.clone();
    if (!winner.stopped) momentum.scale(CONFIG.kick.mergeMomentumShare);
    winner.stopped = false;
    winner.rolling = true;
    winner.setAlpha(1);
    winner.kills += other.kills;
    if (other.strikeAwarded) winner.strikeAwarded = true;
    winner.absorb(other.size * CONFIG.kick.mergeShare);
    winner.velocity.add(momentum);
    const maxSpeed = CONFIG.kick.speed * CONFIG.kick.mergeSpeedLimitMult;
    if (winner.velocity.length() > maxSpeed) winner.velocity.setLength(maxSpeed);
    this.effects.puff(winner.x, winner.y, 14);
    this.sounds.play('build');
    other.destroy();
    this.checkStrike(winner);
  }

  trimStoppedBalls() {
    const stopped = this.balls.filter((ball) => ball.active && ball.stopped);
    while (stopped.length > CONFIG.kick.maxStopped) {
      const oldest = stopped.shift();
      oldest.scatterSnow();
      oldest.destroy();
    }
  }

  collectStoppedBalls() {
    const pickDist = this.player.displayWidth / 2;
    this.balls.slice().forEach((ball) => {
      if (!ball.active || !ball.stopped) return;
      if (Phaser.Math.Distance.BetweenPoints(this.player, ball) >= pickDist + ball.radius) return;

      this.effects.puff(ball.x, ball.y, 10);
      this.sounds.play('build');
      const pickedSize = ball.size * CONFIG.kick.pickupShare;
      if (this.carried?.active) {
        this.carried.absorb(pickedSize);
        ball.destroy();
      } else {
        ball.stopped = false;
        ball.orbitAngle = null;
        ball.setAlpha(1);
        this.carried = ball;
        ball.shrink(ball.size - pickedSize);
        this.balls = this.balls.filter((b) => b !== ball);
      }
    });
  }

  respawnBall() {
    if (this.respawning) return;
    this.respawning = true;
    this.time.delayedCall(CONFIG.ball.respawnMs, () => {
      this.respawning = false;
      if (this.carried?.active) return; // за время паузы игрок мог подобрать лежащий ком
      this.carried = new SnowBall(this, this.player.x, this.player.y);
    });
  }

  kickBall(targetX, targetY) {
    if (this.paused || this.frozenMs > 0 || !this.carried?.active) return;

    this.carried.kick(targetX, targetY);
    this.balls.push(this.carried);
    this.carried = null;
    this.sounds.play('kick');
    this.events.emit('ballKicked');
  }

  kickForward() {
    const target = this.player.frontPoint(200);
    this.kickBall(target.x, target.y);
  }

  buildFromBall() {
    if (this.paused || this.frozenMs > 0) return;
    const ball = this.carried;
    if (!ball?.active || ball.size < CONFIG.build.wallMinSize) return;

    const building = this.makeBuilding(ball);
    if (building === this.leopard) {
      this.effects.floatText(ball.x, ball.y, t('leopardBuilt'));
    } else {
      this.structures.add(building);
    }
    this.effects.puff(ball.x, ball.y, 16);
    ball.destroy();
    this.carried = null;
    this.sounds.play('build');
    this.events.emit('built');
  }

  makeBuilding(ball) {
    const { x, y, size } = ball;
    if (size >= CONFIG.build.leopardMinSize && !this.hasLeopard()) {
      this.leopard = new SnowLeopard(this, x, y);
      this.setupLeopardCollisions(this.leopard);
      return this.leopard;
    }
    if (size >= CONFIG.build.snowmanMinSize) return new Snowman(this, x, y, size);

    const sideways = Math.abs(x - CONFIG.tree.x) > Math.abs(y - CONFIG.tree.y);
    return new SnowWall(this, x, y, size, 'wall', sideways);
  }

  hasLeopard() {
    return Boolean(this.leopard?.active);
  }

  checkBallHits() {
    const balls = [this.carried, ...this.balls].filter((ball) => ball && ball.active && !ball.stopped);
    this.mice.getChildren().slice().forEach((mouse) => {
      balls.forEach((ball) => {
        if (!mouse.active || mouse.dying || !ball.active) return;
        const touching = Phaser.Math.Distance.BetweenPoints(ball, mouse) < ball.radius + mouse.radius;
        if (touching) this.onBallHitsMouse(ball, mouse);
      });
    });
  }

  onBallHitsMouse(ball, mouse) {
    const defeated = mouse.hit(ball.hitPower);
    this.sounds.play('hit');
    if (!defeated) {
      ball.scatterSnow();
      if (ball === this.carried) this.carried = null;
      ball.destroy();
      return;
    }

    if (!ball.rolling) ball.shrink(CONFIG.ball.hitShrink);
    this.effects.puff(mouse.x, mouse.y, 10);
    this.registerKill(mouse.stats.score, mouse.x, mouse.y);
    ball.kills++;
    if (!this.checkStrike(ball)) {
      this.cameras.main.shake(CONFIG.effects.hitShakeMs, CONFIG.effects.hitShakeIntensity);
      this.freeze(CONFIG.effects.hitFreezeMs);
    }
  }

  checkStrike(ball) {
    if (!ball.rolling || ball.strikeAwarded || ball.kills < CONFIG.kick.strikeCount) return false;

    ball.strikeAwarded = true;
    this.stats.strikes++;
    this.addScore(CONFIG.kick.strikeBonus);
    this.cameras.main.shake(CONFIG.effects.strikeShakeMs, CONFIG.effects.strikeShakeIntensity, true);
    this.freeze(CONFIG.effects.strikeFreezeMs);
    this.events.emit('strike');
    return true;
  }

  registerKill(points, x, y) {
    const now = this.playedMs;
    this.combo = now - this.lastKillAt <= CONFIG.combo.windowMs ? this.combo + 1 : 1;
    this.lastKillAt = now;
    this.stats.kills++;
    this.stats.bestCombo = Math.max(this.stats.bestCombo, this.combo);

    const multiplier = Math.min(this.combo, CONFIG.combo.maxMultiplier);
    this.addScore(points * multiplier, x, y);
    if (this.combo >= 2) this.effects.floatText(x, y - 22, `x${multiplier}`, '#ff9f43');
  }

  meltAround(x, y, radius, dt) {
    this.snow.melt(x, y, radius);
    this.structures.getChildren().slice().forEach((s) => {
      if (this.distanceToBody(x, y, s.body) < radius) {
        s.damage(CONFIG.candleMouse.meltPerSecond * dt);
      }
    });
    if (this.hasLeopard() && this.distanceToBody(x, y, this.leopard.body) < radius) {
      this.leopard.spendDashes(CONFIG.snowLeopard.meltPerSecond * dt);
    }
  }

  // Расстояние до ближайшей точки прямоугольника тела, а не до центра длинной стены.
  distanceToBody(x, y, body) {
    const nearX = Phaser.Math.Clamp(x, body.left, body.right);
    const nearY = Phaser.Math.Clamp(y, body.top, body.bottom);
    return Phaser.Math.Distance.Between(x, y, nearX, nearY);
  }

  onMouseReachTree(mouse) {
    this.treeHp -= mouse.stats.damage;
    mouse.onReachTree(this.tree);
    this.ambience.onTreeHit();
    this.cameras.main.shake(150, 0.01);
    this.sounds.play('treeHit');

    if (this.treeHp <= 0) this.finish(false);
  }

  addScore(points, x, y) {
    this.score += points;
    if (x !== undefined) this.effects.floatText(x, y, `+${points}`);
  }

  freeze(ms) {
    this.frozenMs = Math.max(this.frozenMs, ms);
    this.physics.pause();
  }

  togglePause() {
    this.paused = !this.paused;
    this.pauseLabel.setVisible(this.paused);
    this.menuButton.setVisible(this.paused);
    this.time.paused = this.paused;
    if (this.paused) {
      this.physics.pause();
      this.tweens.pauseAll();
      this.sound.pauseAll();
    } else {
      // Сбрасываем накопленную за паузу дельту, чтобы твины не перескакивали к финалу.
      this.tweens.getDelta(true);
      this.tweens.resumeAll();
      this.sound.resumeAll();
      if (this.frozenMs <= 0) this.physics.resume();
    }
  }

  finish(win) {
    if (this.finished) return;
    this.finished = true;
    const wave = !this.endless && this.waves.bossSpawned ? 'boss' : this.waves.waveNumber;
    this.scene.start('Result', {
      win, score: this.score, timeMs: this.playedMs, endless: this.endless, quick: this.quick, wave, ...this.stats,
    });
  }
}

function pulse(time, { amount, periodMs, phase = 0 }, offset = 0) {
  return amount * Math.sin(time * Math.PI * 2 / periodMs + phase + offset);
}
