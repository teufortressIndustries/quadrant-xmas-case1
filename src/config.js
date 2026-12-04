// Владелец: Участник 4. Настройки игры и баланс.
// Все числа игры собраны здесь. Чтобы сделать игру легче или сложнее,
// меняй значения в этом файле — сам код трогать не нужно.

export const CONFIG = {
  width: 960,
  height: 640,

  // Размер одной клетки снежного поля в пикселях.
  cellSize: 32,

  // Масштабы героя, снега и теней.
  room: {
    treeScale: 1,
    playerScale: 1.3,
    snowAlphaMax: 0.78,
    iceAlpha: 0.64,
    shadowAlpha: 0.32,
  },

  // grip — как быстро персонаж набирает нужную скорость. На льду он маленький: скольжение.
  player: { speed: 190, grip: 12, iceGrip: 1.2, walkFps: 8 },

  snow: {
    regenPerSecond: 0.05, // как быстро снег снова нападывает на голый пол
    iceSeconds: 12,       // сколько держится лёд на месте растаявшего снега
    meltThreshold: 0.1,  // сколько снега должно быть в клетке, чтобы свечка обновила лёд
  },

  ball: {
    minSize: 0.6,
    maxSize: 4,
    growPerSecond: 1.2,      // сколько снега ком собирает за секунду
    growthFactor: 0.6,       // во сколько раз собранный снег увеличивает ком
    floorMeltPerSecond: 0.15, // ком тает, если катить его по голому полу
    respawnMs: 600,          // через сколько появляется новый ком
    turnSpeed: 10,           // плавность поворота кома вокруг героя при смене направления
    hitShrink: 0.15,         // ком в руках слегка осыпается при давке мыши
  },

  kick: {
    speed: 520,
    powerMult: 1.4,          // брошенный ком бьёт на 40% сильнее за счёт разгона
    scatterRadiusMult: 2.2,  // во сколько раз шире радиуса кома рассыпается снег при разбитии
    stoppedMeltPerSecond: 0.25, // как быстро тает остановившийся ком на полу
    pickupShare: 0.6,        // какую долю размера остановившегося кома герой забирает при подборе
    mergeShare: 0.7,         // какую долю размера забирает ком при слиянии с другим комом на лету
    mergeMomentumShare: 0.5, // доля скорости второго кома при слиянии двух катящихся комов
    mergeSpeedLimitMult: 1.15, // предел скорости после слияния относительно скорости броска
    maxStopped: 3,           // максимум лежащих на полу комов (лишние старые сразу рассыпаются)
    snowFriction: 2.2, // по снегу ком быстро тормозит
    iceFriction: 0.25, // по льду почти не тормозит — «боулинг»
    stopSpeed: 25,
    strikeCount: 3,    // столько мышей одним ударом — «Страйк!»
    strikeBonus: 50,
  },

  combo: {
    windowMs: 1500,   // сбил следующую мышь быстрее — комбо растёт
    maxMultiplier: 4, // очки за мышь умножаются не больше чем на 4
  },

  // Снежный след за катящимся комом: точка раз в everyMs, тает за lifeMs.
  trail: { everyMs: 40, lifeMs: 400, scale: 0.25, alpha: 0.8 },
  particles: { dustMaxAlive: 256, trailMaxAlive: 128 },

  build: {
    wallMinSize: 1, snowmanMinSize: 2.2, wallHpPerSize: 3,
    structureBaseScale: 0.5, // начальный масштаб постройки
    structureScalePerSize: 0.35, // рост по высоте и ширине на единицу размера кома
    wallExtraWidthPerSize: 0.35, // дополнительный рост стены по ширине
    wallMinAlpha: 0.78, // прозрачность почти разрушенной стены
    wallMinTint: 0x88, // минимальная яркость каждого канала серого оттенка
    wallHitIntervalMs: 220, // пауза между эффектами при непрерывном уроне
    wallHitParticles: 5, // снежинки на одно попадание
    wallShakeMs: 120, // длительность подрагивания стены
    wallShakeAngle: 7, // начальный размах в градусах
    wallShakeCycles: 2, // число колебаний за одно попадание
  },
  snowman: {
    range: 220, cooldownMs: 1200, shotPower: 1, idleSpeed: 3.5, idleTilt: 5.5, idleSquash: 0.05,
    rangePerSize: 48, // пиксели дальности за единицу размера сверх порога постройки
    cooldownPerSize: 0.34, // прибавка к частоте бросков за ту же единицу размера
  },

  tree: { x: 480, y: 320, hp: 10 },

  // toughness — какой силы нужен удар (размер кома), чтобы победить мышь.
  // wobble — насколько мышь виляет по пути (0 — идёт прямо).
  mouse: { speed: 55, grip: 6, iceGrip: 0.8, toughness: 0.6, damage: 1, gnawPerSecond: 1, score: 10, wobble: 0.2, walkFps: 10 },
  candleMouse: {
    speed: 45, grip: 6, iceGrip: 0.8, toughness: 1.2, damage: 2, gnawPerSecond: 1, score: 25, wobble: 0.2,
    meltRadius: 40,     // радиус, в котором свечка топит снег
    meltPerSecond: 1.5, // как быстро свечка топит стены и снеговиков
  },
  // Поведение всех мышей: обход стен, отлёт и разбегание от кома.
  mouseMoves: {
    lookAhead: 56,            // на сколько пикселей вперёд мышь проверяет стены
    stuckSeconds: 0.7,        // через сколько секунд на месте мышь идёт напролом
    breakThroughSeconds: 1.4, // сколько секунд ломает стену вместо обхода
    knockbackDistance: 110,
    knockbackMs: 280,
    fleeBallSize: 0.65,   // с какого размера кома в руках героя мыши начинают его оббегать
    fleeRadius: 210,      // на каком расстоянии мышь замечает ком и начинает обход
    fleeTreeZone: 110,    // если ком стоит прямо на ёлке, мыши не кружат вокруг него
    fleeStrength: 2.0,    // насколько широко мышь огибает ком вплотную
    fleeSpeedMult: 1.65,  // рывок при обгоне кома (всё равно вдвое медленнее героя и в 5 раз медленнее броска)
  },
  // Анимация мышей: бег, появление, укус ёлки и выход короля.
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
  fastMouse: { speed: 95, grip: 7, iceGrip: 0.75, toughness: 0.6, damage: 1, gnawPerSecond: 0.8, score: 15, wobble: 0.3 },
  fatMouse: { speed: 35, grip: 6, iceGrip: 0.8, toughness: 1.8, damage: 2, gnawPerSecond: 3, score: 40, wobble: 0.1 },
  // Король раз в summonIntervalMs зовёт summonCount помощников по бокам от себя.
  king: {
    speed: 28, grip: 4, iceGrip: 0.6, toughness: 2.2, crowns: 7, damage: 2, gnawPerSecond: 3, score: 300, wobble: 0.2,
    summonIntervalMs: 6000, summonCount: 2, summonOffset: 44,
    bounceDistance: 130, bounceSpeed: 200, // отскок от ёлки после удара
    angryCrowns: 3, angrySpeed: 40, angrySummonIntervalMs: 3500,
    smashPerSecond: 6, // доп. урон стенам, когда король идёт напролом сквозь баррикаду
    slamIntervalMs: 5500, angrySlamIntervalMs: 3800, // интервал прыжковой атаки по площади
    slamRadius: 155, slamDamage: 3.5,                // радиус волны и урон стенам/снеговикам (~2–3 удара)
    slamJumpHeight: 62, slamJumpMs: 320, slamHangMs: 150, slamDropMs: 140,
  },

  effects: {
    strikeFreezeMs: 120, // короткая «стоп-кадр» пауза при «Страйке»
    strikeShakeMs: 200,
    strikeShakeIntensity: 0.012,
    crownFreezeMs: 70,   // и при ударе по короне короля
    hitFreezeMs: 40, // короткая пауза при обычном попадании кома
    hitShakeMs: 80, // длительность лёгкой тряски при попадании
    hitShakeIntensity: 0.004, // сила лёгкой тряски при попадании
  },

  // Ночное освещение: насколько темно и какого размера пятна света (радиус в пикселях).
  light: {
    nightColor: 0x0b1030, // цвет ночи — тёмно-синий
    darkness: 0.82,       // 0 — день, 1 — полная тьма
    glowAlpha: 0.35,      // яркость цветных отблесков огня
    treeRadius: 260,
    fireplaceRadius: 210,
    playerRadius: 150,
    candleRadius: 95,
    kingRadius: 120,
    spotSize: 256, // сторона текстуры мягкого пятна
    spotAlpha: 0.9, // непрозрачность пятна в центре
    treeColor: 0xffd27f,
    treePulse: { amount: 0.025, periodMs: 3400 }, // небольшое изменение радиуса
    treeReflections: [
      // Смещения и радиусы в пикселях, периоды мерцания в миллисекундах.
      { x: -73, y: 33, radius: 57, color: 0xff5555, periodMs: 2500, phase: 0 },
      { x: 67, y: 13, radius: 54, color: 0x5cc4ff, periodMs: 3100, phase: 2 },
      { x: 32, y: 66, radius: 51, color: 0x55e68a, periodMs: 3900, phase: 4 },
    ],
    treeReflectionAlpha: 0.48, // средняя яркость цветных отблесков
    treeReflectionPulse: 0.32, // относительный размах изменения яркости
    fireplaceGlow: {
      color: 0xff8c3a,
      yOffset: 92, // центр светового пятна ниже камина
      squashY: 0.44, // высота пятна относительно его ширины
      flicker: { amount: 0.11, periodMs: 460 },
      flutter: { amount: 0.06, periodMs: 870, phase: 2 }, // второе колебание огня
    },
    moonbeam: {
      color: 0xb9d8ff,
      drift: -216, height: 310, // конец луча смещён вниз и влево от окна
      startWidth: 56, endWidth: 170, // луч расширяется к полу
      edgeFade: 0.46, // доля полуширины, на которой боковые края затухают
      fadeIn: 0.12, fadeOut: 0.42, // длина затухания у окна и на полу в долях высоты
      eraseAlpha: 0.46, glowAlpha: 0.34, // сила осветления и голубого отблеска
    },
    candleColor: 0xffa040,
    candleFlicker: { amount: 0.1, periodMs: 180 * Math.PI }, // прежний ритм свечек
    kingColor: 0xff3b3b,
  },

  // Камин в углу гостиной: светит и топит снег рядом с собой — там всегда лёд.
  fireplace: { x: 780, y: 40, meltRadius: 60 }, // не под кнопкой паузы на телефоне

  // candleChance / fastChance / fatChance — доля мышей со свечками, быстрых и толстяков в волне.
  waves: [
    { count: 5, intervalMs: 1700, candleChance: 0, fastChance: 0, fatChance: 0 },
    { count: 8, intervalMs: 1400, candleChance: 0.3, fastChance: 0.25, fatChance: 0 },
    { count: 12, intervalMs: 1100, candleChance: 0.5, fastChance: 0.25, fatChance: 0.15 },
  ],
  pauseBetweenWavesMs: 4000,
};
