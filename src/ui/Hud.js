// Владелец: Участник 3. Здоровье ёлки, счёт, волна и размер снежного кома.
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { addPanel } from './Decor.js';
import { TEXT_FONT, TEXT_RES } from './Fonts.js';

const DEPTH = 10;
const PANEL = { x: 10, y: 8, width: 400, height: 68, inset: 14, topRow: 29, bottomRow: 56 };
const STYLE = { fontFamily: TEXT_FONT, fontSize: 20, color: '#fff2d5', resolution: TEXT_RES };
const SMALL_STYLE = { ...STYLE, fontSize: 16, color: '#efd18d' };
const HP = {
  width: 124, height: 16, gap: 10, inset: 2, duration: 280, size: 13, borderWidth: 1, textStroke: 2,
  track: 0x19182a, border: 0xccad68, healthy: 0x419576, warning: 0xc59738, low: 0xc5484e,
  warningRatio: 0.5, lowRatio: 0.25, hitText: '#ff9292', lowPulseAlpha: 0.45, lowPulseMs: 450,
};
const BALL = { width: 40, height: 6, offsetY: 34, track: 0x000000, trackAlpha: 0.5, fill: 0x85c1e9 };
const BANNER = {
  y: 98, size: 36, stroke: '#231525', thickness: 5, hold: 1500, fade: 600,
  popScale: 1.5, popMs: 250, bossColor: '#ff8a7a', strikeColor: '#ffd36b', angryColor: '#ff6b6b',
};
const MUTED_COLOR = '#b0bbcd';

export class Hud {
  constructor(scene) {
    this.scene = scene;
    const left = PANEL.x + PANEL.inset;
    const right = PANEL.x + PANEL.width - PANEL.inset;
    addPanel(scene, PANEL.x, PANEL.y, PANEL.width, PANEL.height).setDepth(DEPTH);
    this.treeLabel = scene.add.text(left, PANEL.topRow, t('tree'), STYLE).setOrigin(0, 0.5).setDepth(DEPTH);
    this.createHpBar(left + this.treeLabel.width + HP.gap);
    this.scoreText = scene.add.text(right, PANEL.topRow, '', STYLE).setOrigin(1, 0.5).setDepth(DEPTH);
    this.waveText = scene.add.text(right, PANEL.bottomRow, '', SMALL_STYLE).setOrigin(1, 0.5).setDepth(DEPTH);
    this.setupMute(scene, left);

    this.banner = scene.add.text(CONFIG.width / 2, BANNER.y, '', {
      ...STYLE, fontSize: BANNER.size, stroke: BANNER.stroke, strokeThickness: BANNER.thickness,
    }).setOrigin(0.5).setDepth(DEPTH);
    this.sizeBar = scene.add.graphics().setDepth(DEPTH);
    scene.events.on('waveStarted', (n) => {
      const label = scene.endless || n > CONFIG.waves.length ? `${t('wave')} ${n}` : `${t('wave')} ${n}/${CONFIG.waves.length}`;
      this.showWave(label);
    });
    scene.events.on('bossStarted', () => this.showWave(t('boss'), BANNER.bossColor));
    scene.events.on('strike', () => this.showBanner(t('strike'), BANNER.strikeColor));
    scene.events.on('kingAngry', () => this.showBanner(t('kingAngry'), BANNER.angryColor));
    scene.events.on('crownLost', (x, y) => scene.effects?.floatText(x, y - 30, t('crownLost')));
  }

  createHpBar(x) {
    const scene = this.scene;
    const y = PANEL.topRow;
    this.hpTrack = scene.add.rectangle(x, y, HP.width, HP.height, HP.track)
      .setOrigin(0, 0.5).setStrokeStyle(HP.borderWidth, HP.border).setDepth(DEPTH);
    this.lowPulse = false;
    this.hpFill = scene.add.rectangle(x + HP.inset, y, HP.width - 2 * HP.inset, HP.height - 2 * HP.inset, HP.healthy)
      .setOrigin(0, 0.5).setDepth(DEPTH);
    this.lastTreeHp = scene.treeHp;
    this.hpText = scene.add.text(x + HP.width / 2, y, `${scene.treeHp}/${CONFIG.tree.hp}`, {
      ...STYLE, fontSize: HP.size, stroke: BANNER.stroke, strokeThickness: HP.textStroke,
    }).setOrigin(0.5).setDepth(DEPTH);
  }

  setupMute(scene, x) {
    let muted = localStorage.getItem('muted') === '1';
    const label = scene.add.text(x, PANEL.bottomRow, '', SMALL_STYLE).setOrigin(0, 0.5).setDepth(DEPTH);
    const refresh = () => {
      scene.sound.mute = muted;
      label.setText(t(muted ? 'soundOff' : 'soundOn'));
      label.setColor(muted ? MUTED_COLOR : SMALL_STYLE.color);
    };
    refresh();
    scene.input.keyboard.on('keydown-M', (event) => {
      if (event.repeat) return;
      muted = !muted;
      localStorage.setItem('muted', muted ? '1' : '0');
      refresh();
    });
  }

  update(scene) {
    const hp = Math.max(0, scene.treeHp);
    if (hp !== this.lastTreeHp) this.updateHp(hp);
    if (this.lastScore !== scene.score) {
      this.scoreText.setText(`${t('score')}: ${scene.score}`);
      this.lastScore = scene.score;
    }

    const filled = scene.carried ? scene.carried.size / CONFIG.ball.maxSize : 0;
    const x = scene.player.x - BALL.width / 2;
    const y = scene.player.y - BALL.offsetY;
    this.sizeBar.clear();
    this.sizeBar.fillStyle(BALL.track, BALL.trackAlpha).fillRect(x, y, BALL.width, BALL.height);
    this.sizeBar.fillStyle(BALL.fill).fillRect(x, y, BALL.width * filled, BALL.height);
  }

  updateHp(hp) {
    const ratio = Phaser.Math.Clamp(hp / CONFIG.tree.hp, 0, 1);
    const color = ratio <= HP.lowRatio ? HP.low : ratio <= HP.warningRatio ? HP.warning : HP.healthy;
    this.hpFill.setFillStyle(color);
    this.hpText.setText(`${hp}/${CONFIG.tree.hp}`);
    if (hp < this.lastTreeHp) this.treeLabel.setColor(HP.hitText);
    this.lastTreeHp = hp;

    // При следующем ударе продолжаем с той ширины, которую сейчас видит игрок.
    this.scene.tweens.killTweensOf(this.hpFill);
    this.scene.tweens.add({
      targets: this.hpFill, scaleX: ratio, duration: HP.duration, ease: 'Sine.easeOut',
      onComplete: () => this.treeLabel.setColor(STYLE.color),
    });
    if (ratio <= HP.lowRatio && !this.lowPulse) {
      this.lowPulse = true;
      this.scene.tweens.add({
        targets: this.hpTrack, alpha: HP.lowPulseAlpha, duration: HP.lowPulseMs, yoyo: true, repeat: -1,
      });
    }
  }

  showWave(text, color = STYLE.color) {
    this.waveText.setText(text);
    this.showBanner(text, color);
  }

  showBanner(text, color = STYLE.color) {
    this.scene.tweens.killTweensOf(this.banner);
    this.banner.setText(text).setColor(color).setAlpha(1).setScale(BANNER.popScale);
    this.scene.tweens.add({ targets: this.banner, scale: 1, duration: BANNER.popMs, ease: 'Back.easeOut' });
    this.scene.tweens.add({ targets: this.banner, alpha: 0, delay: BANNER.hold, duration: BANNER.fade });
  }
}
