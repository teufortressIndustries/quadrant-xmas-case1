// Владелец: Участник 3. Надписи поверх игры: полоска здоровья ёлки, очки, волна N/M, размер кома.
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { TEXT_RES } from './Fonts.js';
import { ChaosMode } from './ChaosMode.js';

const HP_BAR_W = 136;
const HP_BAR_H = 16;

export class Hud {
  constructor(scene) {
    this.scene = scene;
    this.lastTreeHp = CONFIG.tree.hp;
    this.damaged = false;

    const style = { fontSize: '20px', color: '#ffffff', stroke: '#000000', strokeThickness: 4, resolution: TEXT_RES };
    this.treeLabel = scene.add.text(16, 12, t('tree'), style).setDepth(10);
    this.hpBarX = this.treeLabel.x + this.treeLabel.width + 10;
    this.hpBar = scene.add.graphics().setDepth(10);
    this.hpText = scene.add.text(this.hpBarX + HP_BAR_W / 2, 22, '', {
      fontSize: '13px', color: '#ffffff', stroke: '#000000', strokeThickness: 3, resolution: TEXT_RES,
    }).setOrigin(0.5).setDepth(10);
    this.scoreText = scene.add.text(this.hpBarX + HP_BAR_W + 20, 12, '', style).setDepth(10);

    this.banner = scene.add.text(CONFIG.width / 2, 80, '', { ...style, fontSize: '36px' }).setOrigin(0.5).setDepth(10);
    this.sizeBar = scene.add.graphics().setDepth(10);

    scene.events.on('waveStarted', (n) => this.showBanner(scene, `${t('wave')} ${n}/${CONFIG.waves.length}`));
    scene.events.on('bossStarted', () => this.showBanner(scene, t('boss')));
    scene.events.on('strike', () => this.showBanner(scene, t('strike')));
    this.setupMute(scene);
    this.chaos = new ChaosMode(scene);
  }

  setupMute(scene) {
    scene.sound.mute = localStorage.getItem('muted') === '1';
    const label = scene.add.text(16, 40, '', {
      fontSize: '16px', color: '#f4c95d', stroke: '#000000', strokeThickness: 3, resolution: TEXT_RES,
    }).setDepth(10);

    const refresh = () => {
      label.setText(scene.sound.mute ? '♪× M' : '♪ M');
      label.setColor(scene.sound.mute ? '#888888' : '#f4c95d');
    };
    const toggle = () => {
      scene.sound.mute = !scene.sound.mute;
      localStorage.setItem('muted', scene.sound.mute ? '1' : '0');
      refresh();
    };

    refresh();
    scene.input.keyboard.on('keydown-M', toggle);
  }

  update(scene) {
    this.chaos.update(scene);
    if (scene.treeHp < this.lastTreeHp) this.flashTreeDamage();
    this.lastTreeHp = scene.treeHp;

    this.drawTreeHp(Math.max(0, scene.treeHp));
    this.scoreText.setText(`${t('score')}: ${scene.score}`);

    // Полоска над Щелкунчиком показывает размер кома.
    const p = scene.player;
    const filled = scene.carried ? scene.carried.size / CONFIG.ball.maxSize : 0;
    this.sizeBar.clear();
    this.sizeBar.fillStyle(0x000000, 0.5).fillRect(p.x - 20, p.y - 34, 40, 6);
    this.sizeBar.fillStyle(0x85c1e9).fillRect(p.x - 20, p.y - 34, 40 * filled, 6);
  }

  drawTreeHp(hp) {
    const ratio = Phaser.Math.Clamp(hp / CONFIG.tree.hp, 0, 1);
    const color = ratio > 0.5 ? 0x2ecc71 : ratio > 0.25 ? 0xf1c40f : 0xe74c3c;
    const border = this.damaged ? 0xff4d4d : 0xffffff;

    this.hpBar.clear();
    this.hpBar.fillStyle(0x000000, 0.65).fillRoundedRect(this.hpBarX, 14, HP_BAR_W, HP_BAR_H, 4);
    if (ratio > 0) {
      this.hpBar.fillStyle(color, 1).fillRoundedRect(this.hpBarX + 2, 16, (HP_BAR_W - 4) * ratio, HP_BAR_H - 4, 3);
    }
    this.hpBar.lineStyle(1.5, border, this.damaged ? 1 : 0.7).strokeRoundedRect(this.hpBarX, 14, HP_BAR_W, HP_BAR_H, 4);
    this.hpText.setText(`${hp}/${CONFIG.tree.hp}`);
  }

  // При ударе по ёлке надпись и рамка полоски коротко мигают красным.
  flashTreeDamage() {
    this.damaged = true;
    this.treeLabel.setColor('#ff4d4d');
    this.scene.time.delayedCall(280, () => {
      if (!this.treeLabel.scene) return;
      this.damaged = false;
      this.treeLabel.setColor('#ffffff');
    });
  }

  showBanner(scene, text) {
    this.banner.setText(text).setAlpha(1);
    scene.tweens.killTweensOf(this.banner);
    scene.tweens.add({ targets: this.banner, alpha: 0, delay: 1500, duration: 600 });
  }
}
