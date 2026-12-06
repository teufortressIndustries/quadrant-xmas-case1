// Владелец: Участник 4. Настройки игры и баланс.
// Чтобы сделать игру легче или сложнее, меняй здесь параметры баланса.

export const CONFIG = {
  width: 960,
  height: 640,

  // Чем меньше клетка в пикселях, тем плавнее края тропинок и льда.
  snowQuality: {
    levels: { low: 16, medium: 8, high: 4 },
    default: 'medium',
  },

  // Масштабы героя, снега и теней.
  room: {
    treeScale: 1,
    playerScale: 1, // 1 пиксель картинки = 1 пиксель игры, у всех спрайтов одинаковые пиксели
    snowAlphaMax: 0.78,
    iceAlpha: 0.64,
    shadowAlpha: 0.32,
    clockFps: 4, // маятник: 4 кадра — один мах туда-обратно в секунду
  },

  // grip — как быстро персонаж набирает нужную скорость. На льду он маленький: скольжение.
  player: { speed: 190, grip: 12, iceGrip: 1.2, moveThreshold: 20, walkFps: 8 },

  snow: {
    regenPerSecond: 0.05, // как быстро снег снова нападывает на голый пол
    iceSeconds: 12,       // сколько держится лёд на месте растаявшего снега
    meltThreshold: 0.1,  // сколько снега должно быть в клетке, чтобы свечка обновила лёд
    gatherSize: 32,      // ком берёт снег с квадрата 32×32 при любом качестве
    plough: 1.6,         // как чисто ком расчищает след (больше — меньше снега остаётся в следе)
    ridgeWidth: 12,      // ширина рыхлого валика по краям следа, пиксели
    pileMax: 1.8,        // сколько снега может собраться в валике (1 — ровный снег)
    settlePerSecond: 0.03, // как быстро валики оседают до ровного снега
  },

  // Следы на снегу. step — через сколько пикселей новый след, spread — насколько ноги в стороны,
  // feetY — где ноги относительно центра спрайта (в долях высоты). На льду и голом полу следов нет.
  footprints: {
    color: 0x6c7f9e, alpha: 0.6, lifeSeconds: 2.5, minSnow: 0.4, maxPrints: 400,
    player: { step: 10, spread: 3, feetY: 0.42, w: 3, h: 4 },
    leopard: { step: 10, spread: 4, feetY: 0.36, w: 4, h: 3, pair: true },
    mouse: { spread: 2, feetY: 0.36, pawRatio: 1 / 18, stepRatio: 0.25, pair: true }, // мышь ставит лапки парой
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
    shatterSpeed: 260,     // быстрее этого ком разбивается о стену, медленнее — отскакивает (сквозь снеговика проходит)
    bounceKeep: 0.55,      // какая доля скорости остаётся у кома после отскока
    shatterPuff: 26,       // сколько снежинок разлетается при разбитии о стену
    shatterFreezeMs: 60,   // короткий стоп-кадр, чтобы удар почувствовался
    shatterShakeMs: 120,
    shatterShake: 0.006,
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

  build: { wallMinSize: 1, snowmanMinSize: 2.2, leopardMinSize: 3.2, wallHpPerSize: 3 },
  structures: {
    // Пороги идут от большего к меньшему, чтобы выбрать первый подходящий спрайт.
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
    rangePerSize: 48, // пиксели дальности за единицу размера сверх порога постройки
    cooldownPerSize: 0.34, // прибавка к частоте бросков за ту же единицу размера
  },
  snowLeopard: {
    runFps: 10,
    runSpeed: 125,        // скорость погони: быстрее любой мыши, медленнее героя
    returnSpeed: 90,      // бег к ёлке, когда целей нет
    grip: 12,            // как быстро меняет скорость и направление на бегу
    dashRange: 120,      // с какого расстояния начинает рывок
    dashSpeed: 430,      // начальная скорость рывка
    snowFriction: 4,     // на снегу быстро тормозит
    iceFriction: 1.1,    // на льду скользит заметно дальше
    stopSpeed: 70,       // ниже этой скорости скольжение заканчивается и барс снова бежит
    dashCooldownMs: 250, // короткая передышка после остановки
    dashes: 12,          // запас рывков до рассыпания
    power: 1.8,          // хватает на всех мышей, кроме короля
    meltPerSecond: 1.5,  // сколько рывков запаса съедает секунда рядом со свечкой
  },

  marie: {
    windupMs: 320,
    throwFps: 6,
    flyMs: 680,    // время полёта туфельки
    arcHeight: 72, // подъём над прямой от Мари до короля, в пикселях
    spinTurns: 3,  // полные обороты за бросок
    stayMs: 1000,  // сколько Мари стоит после броска до исчезновения
    freezeMs: 110, // стоп-кадр при попадании
  },

  tree: { x: 480, y: 320, hp: 10 },

  // toughness — какой силы нужен удар (размер кома), чтобы победить мышь.
  // wobble — насколько мышь виляет по пути (0 — идёт прямо).
  // scale — во сколько раз мышь крупнее своей картинки; радиус удара растёт вместе с ней.
  mouse: { speed: 55, grip: 6, iceGrip: 0.8, toughness: 0.6, damage: 1, gnawPerSecond: 1, score: 10, wobble: 0.2, walkFps: 10, scale: 1.5 },
  candleMouse: {
    speed: 45, grip: 6, iceGrip: 0.8, toughness: 1.2, damage: 2, gnawPerSecond: 1, score: 25, wobble: 0.2, scale: 1.5,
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
    fleeGripMult: 1.8,    // при обгоне кома мышь резче меняет направление
    spawnTopY: 90,        // мыши сверху выходят у плинтуса (высота верхней стены комнаты)
    wallPad: 6,           // запас в пикселях вокруг стены при проверке пути
    stuckMinMove: 12,     // сдвинулась меньше — считаем, что мышь застряла
    kingSmashReach: 26,   // на каком расстоянии король достаёт стену при таране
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
  fastMouse: { speed: 95, grip: 7, iceGrip: 0.75, toughness: 0.6, damage: 1, gnawPerSecond: 0.8, score: 15, wobble: 0.3, scale: 1.35 },
  fatMouse: { speed: 35, grip: 6, iceGrip: 0.8, toughness: 1.8, damage: 2, gnawPerSecond: 3, score: 40, wobble: 0.1, walkFps: 6, scale: 1.25 }, // толстяк переставляет лапы медленнее
  // Король раз в summonIntervalMs зовёт summonCount помощников по бокам от себя.
  king: {
    speed: 28, grip: 4, iceGrip: 0.6, toughness: 2.2, crowns: 7, damage: 2, gnawPerSecond: 3, score: 300, wobble: 0.2,
    summonIntervalMs: 6000, summonCount: 2, summonOffset: 44,
    maxActiveMice: 8, // король не зовёт помощников, если мышей уже столько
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
    windowRadius: 195,
    playerRadius: 150,
    candleRadius: 95,
    sconceRadius: 48,     // подсвечники на стене зала
    kingRadius: 120,
  },

  // Камин в углу гостиной: светит и топит снег рядом с собой — там всегда лёд.
  fireplace: { x: 780, y: 60, meltRadius: 60, fps: 8 }, // мраморный камин стоит на полу у стены, очаг чуть заходит на паркет; x — не под кнопкой паузы на телефоне

  // candleChance / fastChance / fatChance — доля мышей со свечками, быстрых и толстяков в волне.
  waves: [
    { count: 8, intervalMs: 1700, candleChance: 0, fastChance: 0, fatChance: 0 },
    { count: 12, intervalMs: 1400, candleChance: 0.3, fastChance: 0.25, fatChance: 0 },
    { count: 18, intervalMs: 1100, candleChance: 0.5, fastChance: 0.25, fatChance: 0.15 },
    { count: 20, intervalMs: 1000, candleChance: 0.35, fastChance: 0.3, fatChance: 0.2 },
  ],
  pauseBetweenWavesMs: 5000, // успеть скатать ком и построить стену до следующей волны

  // Бесконечный режим: после 4-й волны сложность растёт, король выходит каждые 3 волны.
  endless: {
    enabled: false,     // по умолчанию выключен, чтобы сюжет проходился до победы
    growth: 0.1,        // +10% к числу мышей, частоте спавна и скорости за волну
    minIntervalMs: 320, // нижний предел интервала появления
    maxSpeedMult: 2,    // потолок ускорения мышей
    bossEvery: 3,       // король на 5-й волне и дальше каждые 3 волны (5, 8, 11...)
  },

  // Быстрый раунд для показа: те же обучение, волны и король, только всё идёт быстрее.
  quick: {
    gameSpeed: 1.6,           // вся игра в 1,6 раза быстрее: герой, ком, мыши, таймеры
    spawnFaster: 1.6,         // и мыши выходят ещё в 1,6 раза чаще
    growFaster: 1.4,          // ком набирает снег в 1,4 раза быстрее
    pauseBetweenWavesMs: 2000,
  },
};
