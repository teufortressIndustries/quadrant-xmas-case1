import { CONFIG } from '../config.js';
import { Mouse } from './Mouse.js';

export class FatMouse extends Mouse {
  constructor(scene, x, y) {
    super(scene, x, y, 'fatMouse', CONFIG.fatMouse);
  }

  get canFlee() {
    return false;
  }
}
