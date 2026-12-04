// Владелец: Участник 4 (баланс).
// Все числа игры собраны здесь. Чтобы сделать игру легче или сложнее,
// меняй значения в этом файле — сам код трогать не нужно.

export const CONFIG = {
  width: 960,
  height: 640,

  // Размер одной клетки снежного поля в пикселях.
  cellSize: 32,

  player: {
    speed: 200,
    scoopSpeedFactor: 0.4, // во сколько раз медленнее идёт, пока собирает снег
  },

  snow: {
    scoopPerSecond: 1.5,   // сколько снега набирается за секунду
    regenPerSecond: 0.04,  // как быстро сугроб восстанавливается
    maxCharge: 3,          // максимальный размер снежка в руках
  },

  snowball: {
    speed: 450,
    minSize: 0.3,     // меньше этого бросить нельзя
    pierceSize: 2,    // снежок такого размера пробивает мышей насквозь
    lifetimeMs: 1500,
  },

  tree: { x: 480, y: 320, hp: 10 },

  mouse: { speed: 55, hp: 1, damage: 1, score: 10 },
  king: { speed: 30, hp: 15, damage: 5, score: 200 },

  waves: [
    { count: 5, intervalMs: 1600 },
    { count: 9, intervalMs: 1200 },
    { count: 14, intervalMs: 900 },
  ],
  pauseBetweenWavesMs: 4000,
};
