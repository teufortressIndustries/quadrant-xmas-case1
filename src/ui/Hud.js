// Владелец: Участник 3. Здоровье ёлки (над самой ёлкой), счёт и волна (внизу), размер снежного кома.
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { addPanel } from './Decor.js';
import { TEXT_FONT, TEXT_RES } from './Fonts.js';

const DEPTH = 10;
// Панель со счётом и волной — внизу слева, чтобы не закрывать стены бального зала.
const PANEL = { x: 10, width: 250, height: 32, inset: 12, bottom: 8 };
PANEL.y = CONFIG.height - PANEL.height - PANEL.bottom;
PANEL.row = PANEL.y + PANEL.height / 2;
const MUTE = { right: 14, y: PANEL.row }; // подсказка про звук — внизу справа
const STYLE = { fontFamily: TEXT_FONT, fontSize: 20, color: '#fff2d5', resolution: TEXT_RES };
const SMALL_STYLE = { ...STYLE, fontSize: 16, color: '#efd18d' };
// Полоска здоровья висит над самой ёлкой.
const HP = {
  width: 96, height: 14, aboveTree: 12, inset: 2, duration: 280, size: 12, borderWidth: 1, textStroke: 2,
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
    this.createHpBar();
    this.scoreText = scene.add.text(left, PANEL.row, '', STYLE).setOrigin(0, 0.5).setDepth(DEPTH);
    this.waveText = scene.add.text(right, PANEL.row, '', SMALL_STYLE).setOrigin(1, 0.5).setDepth(DEPTH);
    this.setupMute(scene);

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

  // Ёлка стоит на месте, поэтому полоску ставим один раз — по центру над её верхушкой.
  createHpBar() {
    const scene = this.scene;
    const treeHeight = scene.textures.getFrame('tree').height * CONFIG.room.treeScale;
    const x = CONFIG.tree.x - HP.width / 2;
    const y = CONFIG.tree.y - treeHeight / 2 - HP.aboveTree;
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

  setupMute(scene) {
    let muted = localStorage.getItem('muted') === '1';
    const label = scene.add.text(CONFIG.width - MUTE.right, MUTE.y, '', SMALL_STYLE).setOrigin(1, 0.5).setDepth(DEPTH);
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
    if (hp < this.lastTreeHp) this.hpText.setColor(HP.hitText);
    this.lastTreeHp = hp;

    // При следующем ударе продолжаем с той ширины, которую сейчас видит игрок.
    this.scene.tweens.killTweensOf(this.hpFill);
    this.scene.tweens.add({
      targets: this.hpFill, scaleX: ratio, duration: HP.duration, ease: 'Sine.easeOut',
      onComplete: () => this.hpText.setColor(STYLE.color),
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
