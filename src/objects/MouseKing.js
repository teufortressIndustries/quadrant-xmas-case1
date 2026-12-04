// Владелец: Участник 2. Босс — Мышиный король. Появляется после всех волн.
import { CONFIG } from '../config.js';
import { Mouse } from './Mouse.js';

export class MouseKing extends Mouse {
  constructor(scene, x, y) {
    super(scene, x, y, 'king', CONFIG.king);
  }

  // TODO(2): особая атака короля, например:
  // - раз в несколько секунд зовёт двух мышей-помощников;
  // - топает и растапливает снег вокруг себя (snowField.take в радиусе),
  //   чтобы игроку негде было лепить снежки рядом с ним.
}
