// Владелец: Участник 3. Надписи поверх игры: ёлка, очки, волна, размер кома.
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { TEXT_RES } from './Fonts.js';

export class Hud {
  constructor(scene) {
    const style = { fontSize: '20px', color: '#ffffff', stroke: '#000000', strokeThickness: 4, resolution: TEXT_RES };
    this.info = scene.add.text(16, 12, '', style).setDepth(10);
    this.banner = scene.add.text(CONFIG.width / 2, 80, '', { ...style, fontSize: '36px' }).setOrigin(0.5).setDepth(10);
    this.sizeBar = scene.add.graphics().setDepth(10);

    scene.events.on('waveStarted', (n) => this.showBanner(scene, `${t('wave')} ${n}`));
    scene.events.on('bossStarted', () => this.showBanner(scene, t('boss')));
    scene.events.on('strike', () => this.showBanner(scene, t('strike')));
  }

  update(scene) {
    this.info.setText(`${t('tree')}: ${scene.treeHp}    ${t('score')}: ${scene.score}`);

    // Полоска над Щелкунчиком показывает размер кома.
    const p = scene.player;
    const filled = scene.carried ? scene.carried.size / CONFIG.ball.maxSize : 0;
    this.sizeBar.clear();
    this.sizeBar.fillStyle(0x000000, 0.5).fillRect(p.x - 20, p.y - 34, 40, 6);
    this.sizeBar.fillStyle(0x85c1e9).fillRect(p.x - 20, p.y - 34, 40 * filled, 6);
  }

  showBanner(scene, text) {
    this.banner.setText(text).setAlpha(1);
    scene.tweens.killTweensOf(this.banner);
    scene.tweens.add({ targets: this.banner, alpha: 0, delay: 1500, duration: 600 });
  }
}
