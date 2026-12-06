export const CONFIG = {
  width: 960,
  height: 640,

  snowQuality: {
    levels: { low: 16, medium: 8, high: 4 }, // размер клетки снега в пикселях
    default: 'medium',
  },

  room: {
    treeScale: 1,
    playerScale: 1,
    snowAlphaMax: 0.78,
    iceAlpha: 0.64,
    shadowAlpha: 0.32,
    clockFps: 4,
  },

  player: { speed: 190, grip: 12, iceGrip: 1.2, moveThreshold: 20, walkFps: 8 },

  snow: {
    regenPerSecond: 0.05,
    iceSeconds: 12,
    meltThreshold: 0.1,
    gatherSize: 32,
    plough: 1.6,
    ridgeWidth: 12,
    pileMax: 1.8, // 1 = ровный снег, выше = валик по краю следа
    settlePerSecond: 0.03,
  },

  footprints: {
    color: 0x6c7f9e, alpha: 0.6, lifeSeconds: 2.5, minSnow: 0.4, maxPrints: 400,
    player: { step: 10, spread: 3, feetY: 0.42, w: 3, h: 4 },
    leopard: { step: 10, spread: 4, feetY: 0.36, w: 4, h: 3, pair: true },
    mouse: { spread: 2, feetY: 0.36, pawRatio: 1 / 18, stepRatio: 0.25, pair: true },
  },

  ball: {
    minSize: 0.6,
    maxSize: 4,
    growPerSecond: 1.2,
    growthFactor: 0.6,
    floorMeltPerSecond: 0.15,
    respawnMs: 600,
    turnSpeed: 10,
    hitShrink: 0.15,
  },

  kick: {
    speed: 520,
    powerMult: 1.4,
    scatterRadiusMult: 2.2,
    stoppedMeltPerSecond: 0.25,
    pickupShare: 0.6,
    mergeShare: 0.7,
    mergeMomentumShare: 0.5,
    mergeSpeedLimitMult: 1.15,
    maxStopped: 3,
    snowFriction: 2.2,
    iceFriction: 0.25,
    stopSpeed: 25,
    shatterSpeed: 260,
    bounceKeep: 0.55,
    shatterPuff: 26,
    shatterFreezeMs: 60,
    shatterShakeMs: 120,
    shatterShake: 0.006,
    strikeCount: 3,
    strikeBonus: 50,
  },

  combo: {
    windowMs: 1500,
    maxMultiplier: 4,
  },

  trail: { everyMs: 40, lifeMs: 400, scale: 0.25, alpha: 0.8 },
  particles: { dustMaxAlive: 256, trailMaxAlive: 128 },

  build: { wallMinSize: 1, snowmanMinSize: 2.2, leopardMinSize: 3.2, wallHpPerSize: 3 },
  structures: {
    // Пороги от большего к меньшему для выбора первого подходящего спрайта.
    wall: [
      { minSize: 1.75, art: 'snow-wall-large' },
      { minSize: 1.35, art: 'snow-wall' },
      { minSize: 0, art: 'snow-wall-small' },
    ],
    snowman: [
      { minSize: 3.4, art: 'snowman-large', width: 59, height: 80 },
      { minSize: 2.7, art: 'snowman-medium', width: 51, height: 70 },
      { minSize: 0, art: 'snowman-small', width: 43, height: 60 },
    ],
    squashMs: 150,
  },
  snowman: {
    range: 220, cooldownMs: 1200, shotPower: 1,
    idleFps: 2, throwFps: 6,
    rangePerSize: 48,
    cooldownPerSize: 0.34,
  },
  snowLeopard: {
    runFps: 10,
    runSpeed: 125,
    returnSpeed: 90,
    grip: 12,
    dashRange: 120,
    dashSpeed: 430,
    snowFriction: 4,
    iceFriction: 1.1,
    stopSpeed: 70,
    dashCooldownMs: 250,
    dashes: 12,
    power: 1.8,
    meltPerSecond: 1.5,
  },

  marie: {
    windupMs: 320,
    throwFps: 6,
    flyMs: 680,
    arcHeight: 72,
    spinTurns: 3,
    stayMs: 1000,
    freezeMs: 110,
  },

  tree: { x: 480, y: 320, hp: 10 },

  mouse: { speed: 55, grip: 6, iceGrip: 0.8, toughness: 0.6, damage: 1, gnawPerSecond: 1, score: 10, wobble: 0.2, walkFps: 10, scale: 1.5 },
  candleMouse: {
    speed: 45, grip: 6, iceGrip: 0.8, toughness: 1.2, damage: 2, gnawPerSecond: 1, score: 25, wobble: 0.2, scale: 1.5,
    meltRadius: 40,
    meltPerSecond: 1.5,
  },
  mouseMoves: {
    lookAhead: 56,
    stuckSeconds: 0.7,
    breakThroughSeconds: 1.4,
    knockbackDistance: 110,
    knockbackMs: 280,
    fleeBallSize: 0.65,
    fleeRadius: 210,
    fleeTreeZone: 110,
    fleeStrength: 2.0,
    fleeSpeedMult: 1.65,
    fleeGripMult: 1.8,
    spawnTopY: 90,
    wallPad: 6,
    stuckMinMove: 12,
    kingSmashReach: 26,
  },
  mouseAnim: {
    stepSpeed: 14,
    stepSquash: 0.12,
    stepTilt: 6,
    angryStepMult: 2,
    spawnMs: 250,
    biteDistance: 20,
    biteScale: 1.3,
    biteMs: 120,
    biteFadeMs: 120,
    kingDropHeight: 200,
    kingDropMs: 500,
    kingLandShakeMs: 250,
    kingLandShakeIntensity: 0.012,
    kingLandPuff: 30,
  },
  fastMouse: { speed: 95, grip: 7, iceGrip: 0.75, toughness: 0.6, damage: 1, gnawPerSecond: 0.8, score: 15, wobble: 0.3, scale: 1.35 },
  fatMouse: { speed: 35, grip: 6, iceGrip: 0.8, toughness: 1.8, damage: 2, gnawPerSecond: 3, score: 40, wobble: 0.1, walkFps: 6, scale: 1.25 },
  king: {
    speed: 28, grip: 4, iceGrip: 0.6, toughness: 2.2, crowns: 7, damage: 2, gnawPerSecond: 3, score: 300, wobble: 0.2,
    summonIntervalMs: 6000, summonCount: 2, summonOffset: 44,
    maxActiveMice: 8,
    bounceDistance: 130, bounceSpeed: 200,
    angryCrowns: 3, angrySpeed: 40, angrySummonIntervalMs: 3500,
    smashPerSecond: 6,
    slamIntervalMs: 5500, angrySlamIntervalMs: 3800,
    slamRadius: 155, slamDamage: 3.5,
    slamJumpHeight: 62, slamJumpMs: 320, slamHangMs: 150, slamDropMs: 140,
  },

  effects: {
    strikeFreezeMs: 120,
    strikeShakeMs: 200,
    strikeShakeIntensity: 0.012,
    crownFreezeMs: 70,
    hitFreezeMs: 40,
    hitShakeMs: 80,
    hitShakeIntensity: 0.004,
  },

  light: {
    nightColor: 0x0b1030,
    darkness: 0.82,
    glowAlpha: 0.35,
    treeRadius: 260,
    fireplaceRadius: 210,
    windowRadius: 195,
    playerRadius: 150,
    candleRadius: 95,
    sconceRadius: 48,
    kingRadius: 120,
  },

  fireplace: { x: 780, y: 60, meltRadius: 60, fps: 8 }, // сдвинут от правого края, чтобы не попадать под кнопку паузы на мобильных

  waves: [
    { count: 8, intervalMs: 1700, candleChance: 0, fastChance: 0, fatChance: 0 },
    { count: 12, intervalMs: 1400, candleChance: 0.3, fastChance: 0.25, fatChance: 0 },
    { count: 18, intervalMs: 1100, candleChance: 0.5, fastChance: 0.25, fatChance: 0.15 },
    { count: 20, intervalMs: 1000, candleChance: 0.35, fastChance: 0.3, fatChance: 0.2 },
  ],
  pauseBetweenWavesMs: 5000,

  endless: {
    enabled: false,
    growth: 0.1,
    minIntervalMs: 320,
    maxSpeedMult: 2,
    bossEvery: 3,
  },

  quick: {
    gameSpeed: 1.6,
    spawnFaster: 1.6,
    growFaster: 1.4,
    pauseBetweenWavesMs: 2000,
  },
};
