const GLOW_DEPTH = 8; // выше слоя темноты (7)

const LIGHTS = {
  rows: [1, 2, 4, 5],
  colors: [0xff5555, 0xffd95c, 0x55e68a, 0x5cc4ff],
  sizeRatio: 0.13,
  alphaMin: 0.25, alphaMax: 0.95,
  blinkMs: 650, blinkStepMs: 170, delayStepMs: 110,
  topY: -0.32, bottomY: 0.22,
  topHalfW: 0.05, bottomHalfW: 0.27, sag: 0.03,
};

const STAR = {
  yRatio: 0.445,
  glowColor: 0xffd95c, coreColor: 0xfff3a8,
  glowRatio: 0.3, coreRatio: 0.12,
  scaleMin: 0.9, scaleMax: 1.1, pulseMs: 1500,
};

const SPARKLES = { radius: 250, intervalMs: 150, lifeMs: 700, scale: 0.45, alpha: 0.9 };
const HIT = { angle: 4, shakeMs: 200, flashColor: 0xff2a2a, flashMs: 220 };

export class Ambience {
  constructor(scene) {
    this.scene = scene;
    this.tree = scene.tree;
    this.lights = [];
    this.flashTimer = null;

    this.createTreeLights();
    this.createStar();
    this.createSparkles();
  }

  createTreeLights() {
    const { displayWidth: w, displayHeight: h } = this.tree;
    const lastRow = LIGHTS.rows.length - 1;
    let index = 0;

    LIGHTS.rows.forEach((count, row) => {
      const t = row / lastRow;
      const y = this.tree.y + h * Phaser.Math.Linear(LIGHTS.topY, LIGHTS.bottomY, t);
      const halfW = w * Phaser.Math.Linear(LIGHTS.topHalfW, LIGHTS.bottomHalfW, t);

      for (let i = 0; i < count; i++) {
        const step = count === 1 ? 0.5 : i / (count - 1);
        const x = this.tree.x + (step * 2 - 1) * halfW;
        const sag = count === 1 ? 0 : Math.sin(step * Math.PI) * h * LIGHTS.sag;
        this.addTreeLight(x, y + sag, index++);
      }
    });
  }

  addTreeLight(x, y, index) {
    const color = LIGHTS.colors[index % LIGHTS.colors.length];
    const sprite = this.scene.add.image(x, y, 'light')
      .setTint(color).setAlpha(LIGHTS.alphaMax)
      .setBlendMode(Phaser.BlendModes.ADD).setDepth(GLOW_DEPTH);
    sprite.setScale((this.tree.displayWidth * LIGHTS.sizeRatio) / sprite.width);

    const tween = this.scene.tweens.add({
      targets: sprite, alpha: LIGHTS.alphaMin,
      duration: LIGHTS.blinkMs + (index % 4) * LIGHTS.blinkStepMs,
      delay: index * LIGHTS.delayStepMs,
      ease: 'Sine.easeInOut', yoyo: true, repeat: -1,
    });
    this.lights.push({ sprite, color, tween });
  }

  createStar() {
    const x = this.tree.x;
    const y = this.tree.y - this.tree.displayHeight * STAR.yRatio;
    this.addStarPart(x, y, 'light', STAR.glowColor, STAR.glowRatio);
    this.addStarPart(x, y, 'flake', STAR.coreColor, STAR.coreRatio);
  }

  addStarPart(x, y, key, color, sizeRatio) {
    const part = this.scene.add.image(x, y, key)
      .setTint(color).setBlendMode(Phaser.BlendModes.ADD).setDepth(GLOW_DEPTH);
    const baseScale = (this.tree.displayWidth * sizeRatio) / part.width;
    part.setScale(baseScale * STAR.scaleMin);
    this.scene.tweens.add({
      targets: part, scale: baseScale * STAR.scaleMax,
      duration: STAR.pulseMs, ease: 'Sine.easeInOut', yoyo: true, repeat: -1,
    });
  }

  createSparkles() {
    this.scene.add.particles(this.tree.x, this.tree.y, 'flake', {
      emitZone: { type: 'random', source: new Phaser.Geom.Circle(0, 0, SPARKLES.radius) },
      speed: 0, frequency: SPARKLES.intervalMs, lifespan: SPARKLES.lifeMs,
      scale: { values: [0.1, SPARKLES.scale, 0], interpolation: 'linear' },
      alpha: { values: [0, SPARKLES.alpha, 0], interpolation: 'linear' },
    }).setBlendMode(Phaser.BlendModes.ADD).setDepth(GLOW_DEPTH);
  }

  onTreeHit() {
    this.scene.tweens.killTweensOf(this.tree);
    this.tree.setAngle(0);
    this.scene.tweens.chain({
      targets: this.tree,
      tweens: [
        { angle: -HIT.angle, duration: HIT.shakeMs / 4 },
        { angle: HIT.angle, duration: HIT.shakeMs / 2 },
        { angle: 0, duration: HIT.shakeMs / 4 },
      ],
    });
    this.flashLightsRed();
  }

  flashLightsRed() {
    if (this.flashTimer) this.flashTimer.remove();
    this.lights.forEach(({ sprite, tween }) => {
      tween.pause();
      sprite.setTint(HIT.flashColor).setAlpha(1);
    });
    this.flashTimer = this.scene.time.delayedCall(HIT.flashMs, () => {
      this.lights.forEach(({ sprite, color, tween }) => { sprite.setTint(color); tween.resume(); });
      this.flashTimer = null;
    });
  }
}
