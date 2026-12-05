// Владелец: Участник 3. Экран результата: победа/поражение, очки, рекорд, финал с принцем, перезапуск.
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { makeButton } from '../ui/Button.js';
import { TITLE_FONT, TEXT_FONT, TEXT_RES } from '../ui/Fonts.js';
import { addLivingRoomBg, addPanel, setCrisp } from '../ui/Decor.js';
import { Sound } from '../systems/Sound.js';

const CARD = { width: 700, top: 18, height: 442, innerWidth: 652 };
const TITLE = { y: 65, size: 54, stroke: '#241522', thickness: 6 };
const SCORE = { y: 119, size: 25, color: '#fff1d1' };
const BADGE = { y: 153, size: 18, scale: 1.06, pulseMs: 800 };
const PORTRAIT = { y: 230, offset: 228, height: 104, halo: 62, haloAlpha: 0.2, revealMs: 800 };
const STORY = { offset: 76, width: 448, size: 20, color: '#fdebd0' };
const STATS = { top: 298, width: 510, rowHeight: 36, inset: 14, size: 21, color: '#dce6f3' };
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

  init(data) {
    this.win = data.win;
    this.score = data.score;
    this.timeMs = data.timeMs ?? 0;
    this.kills = data.kills ?? 0;
    this.strikes = data.strikes ?? 0;
    this.bestCombo = data.bestCombo ?? 0;
  }

  create() {
    const cx = CONFIG.width / 2;
    this.theme = this.win ? VICTORY : DEFEAT;
    this.cameras.main.fadeIn(FADE_MS);
    const oldBest = Number(localStorage.getItem('best') || 0);
    const best = Math.max(this.score, oldBest);
    localStorage.setItem('best', best);

    this.drawBackdrop();
    new Sound(this).play(this.win ? 'win' : 'lose');
    addPanel(this, cx - CARD.width / 2, CARD.top, CARD.width, CARD.height);
    this.showHeading(cx, best, this.score > oldBest);
    if (this.win) this.showPrince(cx);
    else {
      const tree = this.add.image(cx, PORTRAIT.y, 'tree').setTint(TREE_TINT);
      tree.setScale(PORTRAIT.height / tree.height);
    }
    this.showStats(cx);
    makeButton(this, cx, ACTIONS.retryY, t('again'), () => this.scene.start('Game'));
    makeButton(this, cx, ACTIONS.menuY, t('menu'), () => this.scene.start('Menu'));
  }

  drawBackdrop() {
    const { shade, darkness, spark, speedY, lifespan, frequency } = this.theme;
    addLivingRoomBg(this, { shade, darkness, lights: this.win });
    this.add.particles(0, 0, 'flake', {
      ...FLAKES, x: { min: 0, max: CONFIG.width }, tint: spark, speedY, lifespan, frequency,
    });
  }

  showHeading(cx, best, isRecord) {
    const title = this.add.text(cx, TITLE.y, t(this.win ? 'win' : 'lose'), {
      ...TEXT_STYLE, fontFamily: TITLE_FONT, fontSize: TITLE.size, color: this.theme.title,
      stroke: TITLE.stroke, strokeThickness: TITLE.thickness,
    }).setOrigin(0.5);
    title.setScale(Math.min(1, CARD.innerWidth / title.width));
    const score = `${t('score')}: ${this.score}     ${t('best')}: ${best}`;
    this.add.text(cx, SCORE.y, score, {
      ...TEXT_STYLE, fontSize: SCORE.size, color: SCORE.color,
    }).setOrigin(0.5);
    if (!isRecord) return;
    const badge = this.add.text(cx, BADGE.y, t('newBest'), {
      ...TEXT_STYLE, fontSize: BADGE.size, color: this.theme.title,
    }).setOrigin(0.5);
    this.tweens.add({ targets: badge, scale: BADGE.scale, duration: BADGE.pulseMs, yoyo: true, repeat: -1 });
  }

  showPrince(cx) {
    const key = this.textures.exists('prince') ? 'prince' : 'player';
    setCrisp(this, key);
    const x = cx - PORTRAIT.offset;
    this.add.circle(x, PORTRAIT.y, PORTRAIT.halo, HALO_COLOR, PORTRAIT.haloAlpha);

    const img = this.add.image(x, PORTRAIT.y, key).setAlpha(0).setScale(0);
    this.tweens.add({
      targets: img, alpha: 1, scale: PORTRAIT.height / img.height, duration: PORTRAIT.revealMs, ease: 'Back.easeOut',
    });

    this.add.text(cx + STORY.offset, PORTRAIT.y, t('princeStory'), {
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
      this.add.text(left + STATS.inset, y, t(key), style).setOrigin(0, 0.5);
      this.add.text(right - STATS.inset, y, String(value), { ...style, color: this.theme.title }).setOrigin(1, 0.5);
    });
  }
}
