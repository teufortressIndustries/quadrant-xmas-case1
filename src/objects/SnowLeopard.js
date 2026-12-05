// Владелец: Участник 1. Снежный барс — постройка из самого большого кома: прыгает на ближайшую мышь.
import { CONFIG } from '../config.js';
import { SnowWall } from './SnowWall.js';

export class SnowLeopard extends SnowWall {
  constructor(scene, x, y, size) {
    super(scene, x, y, size, 'snowLeopard');
    this.setScale(1);
    this.body.updateFromGameObject();
    this.home = { x, y };
    this.cooldownMs = 0;
  }

  update(dt, mice) {
    if (!this.body.enable) return;
    this.cooldownMs -= dt * 1000;
    if (this.cooldownMs > 0) return;

    const target = this.findTarget(mice.getChildren());
    if (target) this.attack(target);
  }

  findTarget(mice) {
    let nearest = null;
    let range = CONFIG.snowLeopard.range;
    for (const mouse of mice) {
      if (!mouse.active || mouse.dying || mouse.spawning) continue;
      // Толстяков и короля барс не пробивает — их сбивает только игрок.
      if (mouse.stats.toughness > CONFIG.snowLeopard.power) continue;
      const distance = Phaser.Math.Distance.BetweenPoints(this, mouse);
      if (distance > range) continue;
      nearest = mouse;
      range = distance;
    }
    return nearest;
  }

  attack(target) {
    const scene = this.scene;
    const { power, jumpMs, returnMs } = CONFIG.snowLeopard;
    this.body.enable = false;
    const targetPosition = () => target.active && !target.dying ? target : null;
    this.jumpTo(scene, targetPosition, jumpMs, () => {
      if (targetPosition() && target.hit(power)) {
        scene.addScore(target.stats.score, target.x, target.y);
        scene.stats.kills++;
      }
      this.jumpTo(scene, () => this.home, returnMs, () => this.finishJump());
    });
  }

  jumpTo(scene, getDestination, duration, onLand) {
    const { x: startX, y: startY } = this;
    const { jumpHeight } = CONFIG.snowLeopard;
    let { x, y } = getDestination();
    this.setFlipX(x < startX);
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration,
      onUpdate: (tween) => {
        if (!this.active) return;
        // Если мышь уже сбили, барс приземлится там, где видел её в последний раз.
        const destination = getDestination();
        if (destination) ({ x, y } = destination);
        const progress = tween.getValue();
        const lift = jumpHeight * Math.sin(Math.PI * progress);
        this.setPosition(
          Phaser.Math.Linear(startX, x, progress),
          Phaser.Math.Linear(startY, y, progress) - lift,
        );
      },
      onComplete: () => {
        if (!this.active) return;
        this.setPosition(x, y);
        onLand();
      },
    });
  }

  // Каждый прыжок стоит снега: барс сильный, но не вечный — после ~6 прыжков рассыпается.
  finishJump() {
    this.body.enable = true;
    this.body.updateFromGameObject();
    this.cooldownMs = CONFIG.snowLeopard.cooldownMs;
    this.damage(CONFIG.snowLeopard.snowPerJump);
  }
}
