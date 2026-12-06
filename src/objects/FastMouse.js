import { CONFIG } from '../config.js';
import { Mouse } from './Mouse.js';

export class FastMouse extends Mouse {
  constructor(scene, x, y) {
    super(scene, x, y, 'fastMouse', CONFIG.fastMouse);
  }
}
