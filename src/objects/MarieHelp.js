// Владелец: Участник 1. Одноразовая помощь Мари в бою с Мышиным королём.
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { TEXT_FONT, TEXT_RES } from '../ui/Fonts.js';

const APPEAR_MS = 180;
const FADE_MS = 180;
const RISE = 6;
const UI_DEPTH = 11;
const LABEL_STYLE = { fontFamily: TEXT_FONT, fontSize: 18, color: '#fff2d5', resolution: TEXT_RES };

export class MarieHelp {
  constructor(scene) {
    this.scene = scene;
    this.ready = false;
  }

  showReady() {
    const { add, touch } = this.scene;
    const y = CONFIG.height - 20;
    const plate = add.rectangle(36, y, 52, 28, 0x090d1e, 0.9);
    const icon = add.image(25, y, 'slipper');
    const key = add.text(47, y, 'Q', LABEL_STYLE).setOrigin(0.5);
    // Подсказка выше джойстика, значок под ним.
    const hint = add.text(24, CONFIG.height - 220, t('slipperReady'), {
      ...LABEL_STYLE, backgroundColor: '#090d1ee0', padding: { x: 8, y: 4 },
    });
    this.badge = add.container(0, 0, [plate, icon, key, hint]).setDepth(UI_DEPTH);
    this.ready = true;
    touch.setSlipperReady(true);
  }

  hideReady() {
    this.ready = false;
    this.badge.setVisible(false);
    this.scene.touch.setSlipperReady(false);
  }

  liveKing() {
    const king = this.scene.waves.king;
    if (king?.active && !king.dying) return king;
    return null;
  }

  tryUse() {
    const scene = this.scene;
    if (!this.ready || scene.paused || scene.frozenMs > 0 || scene.finished) return;
    const king = this.liveKing();
    if (!king) return;

    this.hideReady();
    const x = scene.tree.x - 76;
    this.groundY = scene.tree.y + 40;
    this.elapsedMs = 0;
    this.targetX = king.x;
    this.targetY = king.y;
    this.facing = king.x < x ? -1 : 1;
    this.marie = scene.add.image(x, this.groundY + RISE, 'marieThrow', 0)
      .setDepth(4).setAlpha(0).setFlipX(this.facing < 0);
  }

  update(delta) {
    if (this.ready && !this.liveKing()) this.hideReady();
    if (!this.marie?.active && !this.slipper?.active) return;

    const previousMs = this.elapsedMs;
    this.elapsedMs += delta;
    const { windupMs } = CONFIG.marie;
    if (previousMs < windupMs && this.elapsedMs >= windupMs && this.marie?.active) {
      this.throwSlipper();
    }
    if (this.marie?.active) this.updateMarie();
    if (this.slipper?.active) this.updateFlight();
  }

  updateMarie() {
    const { windupMs, throwFps, stayMs } = CONFIG.marie;
    if (this.elapsedMs < windupMs) {
      const rise = Math.min(1, this.elapsedMs / APPEAR_MS);
      this.marie.setAlpha(rise).setY(this.groundY + RISE * (1 - rise));
      return;
    }

    const sinceThrow = this.elapsedMs - windupMs;
    if (sinceThrow >= 1000 / throwFps && this.marie.texture.key !== 'marie') {
      this.marie.setTexture('marie');
    }
    const fade = Math.max(0, sinceThrow - stayMs) / FADE_MS;
    if (fade >= 1) {
      this.marie.destroy();
      return;
    }
    this.marie.setY(this.groundY).setAlpha(1 - fade);
  }

  throwSlipper() {
    this.marie.setFrame(1);
    this.launchX = this.marie.x + this.facing * 14;
    this.launchY = this.groundY - 10;
    this.slipper = this.scene.add.image(this.launchX, this.launchY, 'slipper').setDepth(8);
  }

  updateFlight() {
    const king = this.liveKing();
    // Если цель исчезла, туфелька долетит до последней точки.
    if (king) {
      this.targetX = king.x;
      this.targetY = king.y;
    }
    const { flyMs, arcHeight, spinTurns, windupMs } = CONFIG.marie;
    const progress = Math.min(1, (this.elapsedMs - windupMs) / flyMs);
    const lift = 4 * arcHeight * progress * (1 - progress);
    this.slipper.setPosition(
      Phaser.Math.Linear(this.launchX, this.targetX, progress),
      Phaser.Math.Linear(this.launchY, this.targetY, progress) - lift,
    ).setAngle(this.facing * 360 * spinTurns * progress);

    if (progress < 1) return;
    this.slipper.destroy();
    if (king && !king.spawning) this.hitKing(king);
  }

  hitKing(king) {
    const scene = this.scene;
    const { x, y, stats } = king;
    if (king.hit(CONFIG.king.toughness)) scene.registerKill(stats.score, x, y);
    scene.freeze(CONFIG.marie.freezeMs);
    const labelX = Phaser.Math.Clamp(x, 110, CONFIG.width - 110);
    scene.effects.floatText(labelX, y + 24, t('slipperHit'));
    scene.effects.puff(x, y);
  }
}
