// Владелец: Участник 1. Сохраняет выбор качества снега между играми.
import { CONFIG } from '../config.js';

const levels = Object.keys(CONFIG.snowQuality.levels);

export function getSnowQuality() {
  const saved = localStorage.getItem('snowQuality');
  return levels.includes(saved) ? saved : CONFIG.snowQuality.default;
}

export function cycleSnowQuality() {
  const index = levels.indexOf(getSnowQuality());
  const next = levels[(index + 1) % levels.length];
  localStorage.setItem('snowQuality', next);
  return next;
}
