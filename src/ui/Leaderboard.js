// Владелец: Участник 2. Аркадная таблица рекордов (топ-10, ввод 3 букв, localStorage).
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { addPanel } from './Decor.js';
import { makeButton } from './Button.js';
import { TITLE_FONT, TEXT_FONT, BUTTON_FONT, TEXT_RES } from './Fonts.js';
import { Sound } from '../systems/Sound.js';

const STORAGE_KEY = 'nutcracker_leaderboard_v1';
const INITIALS_KEY = 'nutcracker_initials';
const MAX_ENTRIES = 10;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DEPTH = 30;
const PANEL = { width: 580, height: 490, innerWidth: 520 };
const RANK_COLORS = ['#ffd55a', '#dce6f5', '#e09c66'];
const BASE_STYLE = { fontFamily: TEXT_FONT, resolution: TEXT_RES };
const SLOT = { spacing: 96, width: 74, height: 86, y: 284, arrowOffset: 62 };
const TABLE = { headerY: 152, ruleY: 166, startY: 184, rowHeight: 29 };

export class Leaderboard {
  constructor(scene, { score = 0, wave = 0, readOnly = false, onClose = null } = {}) {
    this.scene = scene;
    this.score = Math.max(0, Math.floor(Number(score) || 0));
    this.wave = normalizeWave(wave);
    this.onClose = onClose;
    this.closed = false;
    this.viewItems = [];
    this.slots = [];
    this.highlightIndex = -1;
    this.mode = !readOnly && Leaderboard.qualifies(this.score) ? 'entry' : 'table';
    this.letters = loadInitials().split('');
    this.cursor = 0;

    this.createBackdrop();
    this.bindKeys();
    if (this.mode === 'entry') this.showEntry();
    else this.showTable(Leaderboard.load());
  }

  static load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw.map(normalizeEntry)
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, MAX_ENTRIES);
    } catch {
      return [];
    }
  }

  static save(entries) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES)));
    } catch {
      // Игнорируем отказ хранилища (приватный режим или переполненная квота).
    }
  }

  static qualifies(score) {
    const value = Math.floor(Number(score) || 0);
    if (value <= 0) return false;
    const entries = Leaderboard.load();
    return entries.length < MAX_ENTRIES || value > entries[MAX_ENTRIES - 1].score;
  }

  static add(name, score, wave = 0) {
    const value = Math.floor(Number(score) || 0);
    const entries = Leaderboard.load();
    if (value <= 0) return { entries, index: -1 };

    const entry = normalizeEntry({ name, score: value, wave });
    entries.push(entry);
    entries.sort((a, b) => b.score - a.score);
    const trimmed = entries.slice(0, MAX_ENTRIES);
    Leaderboard.save(trimmed);
    return { entries: trimmed, index: trimmed.indexOf(entry) };
  }

  createBackdrop() {
    const cx = CONFIG.width / 2;
    const cy = CONFIG.height / 2;
    this.shade = this.scene.add.rectangle(0, 0, CONFIG.width, CONFIG.height, 0x050712, 0.72)
      .setOrigin(0).setDepth(DEPTH).setInteractive();
    this.panel = addPanel(this.scene, cx - PANEL.width / 2, cy - PANEL.height / 2, PANEL.width, PANEL.height)
      .setDepth(DEPTH);
  }

  bindKeys() {
    this.onKey = (event) => this.handleKey(event);
    this.onShutdown = () => this.destroy();
    this.scene.input.keyboard?.on('keydown', this.onKey);
    this.scene.events.once('shutdown', this.onShutdown);
  }

  addView(obj) {
    obj.setDepth(DEPTH + 1);
    this.viewItems.push(obj);
    return obj;
  }

  clearView() {
    this.viewItems.forEach((item) => item?.active && item.destroy());
    this.viewItems = [];
    this.slots = [];
  }

  showEntry() {
    this.clearView();
    this.mode = 'entry';
    const cx = CONFIG.width / 2;
    this.addTitle(cx, 122, t('leaderboardEnterName'));

    const summary = `${t('score')}: ${this.score}   ·   ${t('wave')}: ${formatWave(this.wave)}`;
    const info = this.addView(this.scene.add.text(cx, 170, summary, {
      ...BASE_STYLE, fontSize: 21, color: '#fff1d1',
    }).setOrigin(0.5));
    fitWidth(info, PANEL.innerWidth);

    for (let i = 0; i < 3; i++) this.createSlot(i, cx + (i - 1) * SLOT.spacing);
    this.refreshSlots();

    this.addView(this.scene.add.text(cx, 404, t('leaderboardHint'), {
      ...BASE_STYLE, fontSize: 16, color: '#b7c4d8', align: 'center', wordWrap: { width: PANEL.innerWidth },
    }).setOrigin(0.5));

    this.addView(makeButton(this.scene, cx, 488, t('leaderboardSave'), () => this.submitName()));
  }

  createSlot(index, x) {
    const box = this.addView(this.scene.add.rectangle(x, SLOT.y, SLOT.width, SLOT.height, 0x131830, 0.95)
      .setStrokeStyle(2, 0x6c6282).setInteractive({ useHandCursor: true }));
    const label = this.addView(this.scene.add.text(x, SLOT.y, this.letters[index], {
      ...BASE_STYLE, fontFamily: BUTTON_FONT, fontSize: 44, color: '#fff6d6',
    }).setOrigin(0.5));

    const up = this.createArrow(x, SLOT.y - SLOT.arrowOffset, '▲', index, 1);
    const down = this.createArrow(x, SLOT.y + SLOT.arrowOffset, '▼', index, -1);
    box.on('pointerdown', () => {
      this.cursor = index;
      this.refreshSlots();
    });
    this.slots.push({ box, label, up, down });
  }

  createArrow(x, y, symbol, index, delta) {
    const arrow = this.addView(this.scene.add.text(x, y, symbol, {
      ...BASE_STYLE, fontSize: 22, color: '#f4c95d', padding: { x: 18, y: 6 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    arrow.on('pointerdown', () => {
      this.cursor = index;
      this.shiftLetter(delta);
    });
    return arrow;
  }

  refreshSlots() {
    this.slots.forEach(({ box, label, up, down }, i) => {
      const active = i === this.cursor;
      box.setStrokeStyle(active ? 3 : 2, active ? 0xf4c95d : 0x625a7a);
      box.setFillStyle(active ? 0x1d2546 : 0x12162b, 0.95);
      label.setText(this.letters[i]).setColor(active ? '#ffe29a' : '#dce6f3');
      up.setAlpha(active ? 1 : 0.45);
      down.setAlpha(active ? 1 : 0.45);
    });
  }

  shiftLetter(delta) {
    const pos = LETTERS.indexOf(this.letters[this.cursor]);
    const next = (pos + delta + LETTERS.length) % LETTERS.length;
    this.letters[this.cursor] = LETTERS[next];
    this.refreshSlots();
    new Sound(this.scene).play('build', 0.12);
  }

  submitName() {
    if (this.mode !== 'entry') return;
    const name = this.letters.join('');
    saveInitials(name);
    const { entries, index } = Leaderboard.add(name, this.score, this.wave);
    this.highlightIndex = index;
    new Sound(this.scene).play('build', 0.18);
    this.showTable(entries);
  }

  showTable(entries) {
    this.clearView();
    this.mode = 'table';
    const cx = CONFIG.width / 2;
    const left = cx - PANEL.width / 2 + 34;
    const right = cx + PANEL.width / 2 - 34;

    this.addTitle(cx, 112, t('leaderboardTitle'));
    this.addTableHeader(left, right);

    for (let i = 0; i < MAX_ENTRIES; i++) {
      this.addTableRow(i, entries[i] || null, left, right);
    }
    this.addView(makeButton(this.scene, cx, 514, t('leaderboardClose'), () => this.close(), { compact: true }));
  }

  addTitle(cx, y, text) {
    const title = this.addView(this.scene.add.text(cx, y, text, {
      ...BASE_STYLE, fontFamily: TITLE_FONT, fontSize: 30, color: '#ffe29a',
      stroke: '#241522', strokeThickness: 4,
    }).setOrigin(0.5));
    fitWidth(title, PANEL.innerWidth);
  }

  addTableHeader(left, right) {
    const style = { ...BASE_STYLE, fontSize: 16, color: '#f4c95d' };
    this.addView(this.scene.add.text(left + 10, TABLE.headerY, '#', style).setOrigin(0, 0.5));
    this.addView(this.scene.add.text(left + 56, TABLE.headerY, t('leaderboardName'), style).setOrigin(0, 0.5));
    this.addView(this.scene.add.text(right - 135, TABLE.headerY, t('leaderboardScore'), style).setOrigin(1, 0.5));
    this.addView(this.scene.add.text(right - 10, TABLE.headerY, t('leaderboardWave'), style).setOrigin(1, 0.5));

    const rule = this.addView(this.scene.add.graphics());
    rule.lineStyle(1, 0xcaa85f, 0.45).lineBetween(left, TABLE.ruleY, right, TABLE.ruleY);
  }

  addTableRow(index, entry, left, right) {
    const y = TABLE.startY + index * TABLE.rowHeight;
    const isNew = index === this.highlightIndex;
    if (isNew || index % 2 === 0) {
      this.addView(this.scene.add.rectangle(
        (left + right) / 2, y, right - left, TABLE.rowHeight - 2,
        isNew ? 0xf4c95d : 0xffffff, isNew ? 0.18 : 0.03,
      ));
    }

    const rankColor = isNew ? '#ffe29a' : (entry ? (RANK_COLORS[index] || '#dce6f3') : '#596278');
    const textColor = isNew ? '#fff6d6' : (entry ? '#edf2fb' : '#596278');
    const rowStyle = { ...BASE_STYLE, fontSize: 18, color: textColor };
    const nameText = entry ? entry.name : '---';
    const scoreText = entry ? String(entry.score) : '---';
    const waveText = entry ? formatWave(entry.wave) : '-';

    this.addView(this.scene.add.text(left + 10, y, `${index + 1}.`, { ...rowStyle, color: rankColor }).setOrigin(0, 0.5));
    this.addView(this.scene.add.text(left + 56, y, nameText, { ...rowStyle, fontFamily: BUTTON_FONT }).setOrigin(0, 0.5));
    this.addView(this.scene.add.text(right - 135, y, scoreText, rowStyle).setOrigin(1, 0.5));
    this.addView(this.scene.add.text(right - 10, y, waveText, { ...rowStyle, color: rankColor }).setOrigin(1, 0.5));
  }

  handleKey(event) {
    if (this.closed) return;
    if (this.mode === 'table') {
      if (event.code === 'Escape' || event.code === 'Enter' || event.code === 'Space') {
        event.preventDefault();
        this.close();
      }
      return;
    }

    if (handleNavKey(this, event)) event.preventDefault();
  }

  close() {
    if (this.closed) return;
    const callback = this.onClose;
    this.destroy();
    if (callback) callback();
  }

  destroy() {
    if (this.closed) return;
    this.closed = true;
    this.scene.input.keyboard?.off('keydown', this.onKey);
    this.scene.events.off('shutdown', this.onShutdown);
    this.clearView();
    if (this.shade?.active) this.shade.destroy();
    if (this.panel?.active) this.panel.destroy();
  }
}

function handleNavKey(board, event) {
  const { code, key } = event;
  if (code === 'ArrowUp' || code === 'KeyW') {
    board.shiftLetter(1);
    return true;
  }
  if (code === 'ArrowDown' || code === 'KeyS') {
    board.shiftLetter(-1);
    return true;
  }
  if (code === 'ArrowLeft' || code === 'KeyA') {
    board.cursor = (board.cursor + 2) % 3;
    board.refreshSlots();
    return true;
  }
  if (code === 'ArrowRight' || code === 'KeyD') {
    board.cursor = (board.cursor + 1) % 3;
    board.refreshSlots();
    return true;
  }
  if (code === 'Backspace') {
    board.cursor = Math.max(0, board.cursor - 1);
    board.refreshSlots();
    return true;
  }
  if (code === 'Enter' || code === 'Space') {
    board.submitName();
    return true;
  }
  if (key && /^[a-zA-Z]$/.test(key)) {
    board.letters[board.cursor] = key.toUpperCase();
    board.cursor = Math.min(2, board.cursor + 1);
    board.refreshSlots();
    return true;
  }
  return false;
}

function fitWidth(text, maxWidth) {
  if (text.width > maxWidth) text.setScale(maxWidth / text.width);
}

function normalizeName(name) {
  const cleaned = String(name || '').toUpperCase().replace(/[^A-Z]/g, '');
  return cleaned.padEnd(3, 'A').slice(0, 3);
}

function normalizeWave(wave) {
  if (wave === 'boss') return 'boss';
  return Math.max(0, Math.floor(Number(wave) || 0));
}

function normalizeEntry(raw) {
  return {
    name: normalizeName(raw?.name),
    score: Math.max(0, Math.floor(Number(raw?.score) || 0)),
    wave: normalizeWave(raw?.wave),
  };
}

function formatWave(wave) {
  if (wave === 'boss' || wave > CONFIG.waves.length) return t('leaderboardBoss');
  return wave > 0 ? String(wave) : '-';
}

function loadInitials() {
  try {
    return normalizeName(localStorage.getItem(INITIALS_KEY) || 'AAA');
  } catch {
    return 'AAA';
  }
}

function saveInitials(name) {
  try {
    localStorage.setItem(INITIALS_KEY, normalizeName(name));
  } catch {
    // Игнорируем отказ хранилища.
  }
}
