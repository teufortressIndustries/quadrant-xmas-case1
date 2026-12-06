// Владелец: Участник 3. Экран результата: победа/поражение, очки, таблица рекордов, финал с балом, перезапуск.
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { makeButton } from '../ui/Button.js';
import { Leaderboard } from '../ui/Leaderboard.js';
import { TITLE_FONT, TEXT_FONT, TEXT_RES } from '../ui/Fonts.js';
import { addLivingRoomBg, addPanel, setCrisp } from '../ui/Decor.js';
import { Sound } from '../systems/Sound.js';

const CARD = { width: 700, top: 18, height: 442, innerWidth: 652 };
const TITLE = { y: 65, size: 54, stroke: '#241522', thickness: 6 };
const SCORE = { y: 119, size: 25, color: '#fff1d1', countMs: 900 };
const BADGE = { y: 153, size: 18, scale: 1.06, pulseMs: 800 };
const PORTRAIT = { y: 228, offset: 192, width: 208, height: 117, revealMs: 700 };
const STORY = { offset: 102, width: 350, size: 19, color: '#fdebd0' };
const STATS = {
  top: 298, width: 510, rowHeight: 36, inset: 14, size: 21, color: '#dce6f3',
  slideX: 12, revealMs: 320, stepDelayMs: 120,
};
const FIREWORKS = {
  speed: { min: 90, max: 220 }, lifespan: 1100, gravityY: 140,
  scale: { start: 0.7, end: 0 }, alpha: { start: 1, end: 0 },
  tints: [0xffd36b, 0xff6b6b, 0x7be0a4, 0x9ecbff],
  delayMs: 900, count: 36, leftX: [110, 170], rightX: [790, 850], y: [60, 220],
};
const ACTIONS = { retryY: 500, menuY: 573 };
const VICTORY = {
  title: '#ffe29a', shade: 0x331d19, darkness: 0.48, spark: 0xffd16b,
  speedY: { min: 60, max: 95 }, lifespan: 10500, frequency: 170,
};
const DEFEAT = {
  title: '#cde0fa', shade: 0x102849, darkness: 0.76, spark: 0xb8d7ff,
  speedY: { min: 23, max: 36 }, lifespan: 22000, frequency: 360,
};
const FLAKES = {
  y: -8, speedX: { min: -10, max: 10 }, scale: { min: 0.4, max: 0.85 },
  alpha: { start: 0.85, end: 0.2 }, advance: 8000, maxAliveParticles: 64,
};
const STATS_RULE = { color: 0xcaa85f, alpha: 0.4, width: 1 };
const HALO_COLOR = 0xf4c95d;
const TREE_TINT = 0x99b5da;
const FADE_MS = 400;
const TEXT_STYLE = { fontFamily: TEXT_FONT, resolution: TEXT_RES };

export class ResultScene extends Phaser.Scene {
  constructor() {
    super('Result');
  }

  preload() {
    if (!this.textures.exists('endingBall')) this.load.image('endingBall', 'assets/sprites/ending-ball.png');
  }

  init(data) {
    this.win = data.win;
    this.score = data.score;
    this.wave = data.wave ?? 0;
    this.endless = Boolean(data.endless);
    this.quick = Boolean(data.quick);
    this.timeMs = data.timeMs ?? 0;
    this.kills = data.kills ?? 0;
    this.strikes = data.strikes ?? 0;
    this.bestCombo = data.bestCombo ?? 0;
  }

  create() {
    const cx = CONFIG.width / 2;
    this.board = null;
    this.theme = this.win ? VICTORY : DEFEAT;
    this.cameras.main.fadeIn(FADE_MS);
    const oldBest = Number(localStorage.getItem('best') || 0);
    const best = Math.max(this.score, oldBest);
    localStorage.setItem('best', best);

    this.drawBackdrop();
    new Sound(this).play(this.win ? 'win' : 'lose');
    addPanel(this, cx - CARD.width / 2, CARD.top, CARD.width, CARD.height);
    this.showHeading(cx, best, this.score > oldBest);
    if (this.win) this.showVictoryBall(cx);
    else {
      this.add.image(cx, PORTRAIT.y, 'tree').setTint(TREE_TINT).setScale(1);
    }
    this.showStats(cx);
    makeButton(this, cx, ACTIONS.retryY, t('again'), () => this.scene.start('Game', { endless: this.endless, quick: this.quick }));
    this.createBottomButtons(cx);
    if (!this.quick && Leaderboard.qualifies(this.score, this.endless)) { // быстрый раунд не идёт в рекорды
      this.openLeaderboard(false);
    }
  }

  createBottomButtons(cx) {
    const recordsBtn = makeButton(this, cx, ACTIONS.menuY, t('leaderboardBtn'), () => this.openLeaderboard(true), { compact: true });
    const menuBtn = makeButton(this, cx, ACTIONS.menuY, t('menu'), () => this.scene.start('Menu'), { compact: true });
    const gap = 20;
    const totalW = recordsBtn.width + gap + menuBtn.width;
    recordsBtn.x = cx - totalW / 2 + recordsBtn.width / 2;
    menuBtn.x = cx + totalW / 2 - menuBtn.width / 2;
  }

  openLeaderboard(readOnly) {
    if (this.board) return;
    const opts = readOnly
      ? { readOnly: true, endless: this.endless }
      : { score: this.score, wave: this.wave, timeMs: this.timeMs, endless: this.endless };
    this.board = new Leaderboard(this, { ...opts, onClose: () => { this.board = null; } });
  }

  drawBackdrop() {
    const { shade, darkness, spark, speedY, lifespan, frequency } = this.theme;
    addLivingRoomBg(this, { shade, darkness, lights: this.win });
    this.add.particles(0, 0, 'flake', {
      ...FLAKES, x: { min: 0, max: CONFIG.width }, tint: spark, speedY, lifespan, frequency,
    });
    if (this.win) this.addFireworks();
  }

  addFireworks() {
    const emitter = this.add.particles(0, 0, 'flake', {
      speed: FIREWORKS.speed, lifespan: FIREWORKS.lifespan, gravityY: FIREWORKS.gravityY,
      scale: FIREWORKS.scale, alpha: FIREWORKS.alpha, tint: FIREWORKS.tints,
      blendMode: 'ADD', emitting: false,
    });
    const burst = () => {
      const range = Phaser.Math.Between(0, 1) === 0 ? FIREWORKS.leftX : FIREWORKS.rightX;
      emitter.explode(FIREWORKS.count, Phaser.Math.Between(range[0], range[1]), Phaser.Math.Between(FIREWORKS.y[0], FIREWORKS.y[1]));
    };
    burst();
    this.time.addEvent({ delay: FIREWORKS.delayMs, loop: true, callback: burst });
  }

  showHeading(cx, best, isRecord) {
    const title = this.add.text(cx, TITLE.y, t(this.win ? 'win' : 'lose'), {
      ...TEXT_STYLE, fontFamily: TITLE_FONT, fontSize: TITLE.size, color: this.theme.title,
      stroke: TITLE.stroke, strokeThickness: TITLE.thickness,
    }).setOrigin(0.5);
    title.setScale(Math.min(1, CARD.innerWidth / title.width));
    const formatScore = (val) => `${t('score')}: ${val}     ${t('best')}: ${best}`;
    const scoreText = this.add.text(cx, SCORE.y, formatScore(0), {
      ...TEXT_STYLE, fontSize: SCORE.size, color: SCORE.color,
    }).setOrigin(0.5);
    if (this.score > 0) {
      this.tweens.addCounter({
        from: 0, to: this.score, duration: SCORE.countMs, ease: 'Sine.easeOut',
        onUpdate: (tw) => scoreText.setText(formatScore(Math.round(tw.getValue()))),
      });
    }
    if (!isRecord) return;
    const badge = this.add.text(cx, BADGE.y, t('newBest'), {
      ...TEXT_STYLE, fontSize: BADGE.size, color: this.theme.title,
    }).setOrigin(0.5);
    this.tweens.add({ targets: badge, scale: BADGE.scale, duration: BADGE.pulseMs, yoyo: true, repeat: -1 });
  }

  showVictoryBall(cx) {
    const key = this.textures.exists('endingBall') ? 'endingBall' : 'tree';
    setCrisp(this, key);
    const x = cx - PORTRAIT.offset;
    const frame = this.add.graphics().setAlpha(0);
    frame.fillStyle(0x0d1122, 1).fillRoundedRect(x - PORTRAIT.width / 2 - 4, PORTRAIT.y - PORTRAIT.height / 2 - 4, PORTRAIT.width + 8, PORTRAIT.height + 8, 6);
    frame.lineStyle(2, HALO_COLOR, 0.9).strokeRoundedRect(x - PORTRAIT.width / 2 - 4, PORTRAIT.y - PORTRAIT.height / 2 - 4, PORTRAIT.width + 8, PORTRAIT.height + 8, 6);

    const img = this.add.image(x, PORTRAIT.y, key).setAlpha(0);
    const scale = Math.min(PORTRAIT.width / img.width, PORTRAIT.height / img.height);
    img.setScale(scale * 0.9);
    this.tweens.add({ targets: [img, frame], alpha: 1, duration: PORTRAIT.revealMs, ease: 'Power2' });
    this.tweens.add({ targets: img, scale, duration: PORTRAIT.revealMs, ease: 'Back.easeOut' });

    this.add.text(cx + STORY.offset, PORTRAIT.y, t('endingBallStory'), {
      ...TEXT_STYLE, fontSize: STORY.size, color: STORY.color, align: 'center', wordWrap: { width: STORY.width },
    }).setOrigin(0.5);
  }

  showStats(cx) {
    const seconds = Math.round(this.timeMs / 1000);
    const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`; // 245 с → 4:05
    const rows = [
      ['statTime', time], ['statKills', this.kills],
      ['statStrikes', this.strikes], ['statBestCombo', this.bestCombo],
    ];
    const left = cx - STATS.width / 2;
    const right = cx + STATS.width / 2;
    const rules = this.add.graphics().lineStyle(STATS_RULE.width, STATS_RULE.color, STATS_RULE.alpha);
    const style = { ...TEXT_STYLE, fontSize: STATS.size, color: STATS.color };
    rows.forEach(([key, value], index) => {
      const top = STATS.top + index * STATS.rowHeight;
      const y = top + STATS.rowHeight / 2;
      rules.lineBetween(left, top, right, top);
      const labelX = left + STATS.inset;
      const valueX = right - STATS.inset;
      const label = this.add.text(labelX - STATS.slideX, y, t(key), style).setOrigin(0, 0.5).setAlpha(0);
      const val = this.add.text(valueX - STATS.slideX, y, String(value), { ...style, color: this.theme.title })
        .setOrigin(1, 0.5).setAlpha(0);
      const delay = index * STATS.stepDelayMs;
      this.tweens.add({ targets: label, x: labelX, alpha: 1, duration: STATS.revealMs, delay, ease: 'Power2' });
      this.tweens.add({ targets: val, x: valueX, alpha: 1, duration: STATS.revealMs, delay, ease: 'Power2' });
    });
  }
}
