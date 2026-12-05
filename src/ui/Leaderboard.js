// Владелец: Участник 2. Аркадная таблица рекордов (топ-10 по режимам, ввод 3 букв, localStorage).
import { CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { addPanel } from './Decor.js';
import { makeButton } from './Button.js';
import { TITLE_FONT, TEXT_FONT, BUTTON_FONT, TEXT_RES } from './Fonts.js';
import { Sound } from '../systems/Sound.js';

const STORAGE_KEYS = {
  story: 'nutcracker_leaderboard_v1',
  endless: 'nutcracker_leaderboard_endless_v1',
};
const INITIALS_KEY = 'nutcracker_initials';
const MAX_ENTRIES = 10;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DEPTH = 30;
const PANEL = { width: 600, height: 520, innerWidth: 536 };
const RANK_COLORS = ['#ffd55a', '#dce6f5', '#e09c66'];
const BASE_STYLE = { fontFamily: TEXT_FONT, resolution: TEXT_RES };
const SLOT = { spacing: 96, width: 74, height: 86, y: 282, arrowOffset: 62 };
const TABLE = { tabY: 132, headerY: 166, ruleY: 180, startY: 197, rowHeight: 28 };

export class Leaderboard {
  constructor(scene, { score = 0, wave = 0, timeMs = 0, endless = false, readOnly = false, onClose = null } = {}) {
    this.scene = scene;
    this.score = Math.max(0, Math.floor(Number(score) || 0));
    this.endless = Boolean(endless);
    this.wave = normalizeWave(wave);
    this.timeMs = Math.max(0, Math.floor(Number(timeMs) || 0));
    this.onClose = onClose;
    this.closed = false;
    this.viewItems = [];
    this.slots = [];
    this.highlightIndex = -1;
    this.activeTab = this.endless ? 'endless' : 'story';
    this.mode = !readOnly && Leaderboard.qualifies(this.score, this.endless) ? 'entry' : 'table';
    this.letters = loadInitials().split('');
    this.cursor = 0;

    this.createBackdrop();
    this.bindKeys();
    if (this.mode === 'entry') this.showEntry();
    else this.showTable();
  }

  static load(endless = false) {
    try {
      const raw = JSON.parse(localStorage.getItem(storageKey(endless)) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw.map(normalizeEntry)
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, MAX_ENTRIES);
    } catch {
      return [];
    }
  }

  static save(entries, endless = false) {
    try {
      localStorage.setItem(storageKey(endless), JSON.stringify(entries.slice(0, MAX_ENTRIES)));
    } catch {
      // Игнорируем отказ хранилища (приватный режим или переполненная квота).
    }
  }

  static qualifies(score, endless = false) {
    const value = Math.floor(Number(score) || 0);
    if (value <= 0) return false;
    const entries = Leaderboard.load(endless);
    return entries.length < MAX_ENTRIES || value > entries[MAX_ENTRIES - 1].score;
  }

  static add(name, score, wave = 0, { endless = false, timeMs = 0 } = {}) {
    const value = Math.floor(Number(score) || 0);
    const entries = Leaderboard.load(endless);
    if (value <= 0) return { entries, index: -1 };

    const entry = normalizeEntry({ name, score: value, wave, timeMs });
    entries.push(entry);
    entries.sort((a, b) => b.score - a.score);
    const trimmed = entries.slice(0, MAX_ENTRIES);
    Leaderboard.save(trimmed, endless);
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
    this.addTitle(cx, 114, t('leaderboardEnterName'));

    const parts = [
      `${t('score')}: ${this.score}`,
      `${t('wave')}: ${formatWave(this.wave, this.endless)}`,
    ];
    if (this.endless) parts.push(`${t('statTime')}: ${formatTime(this.timeMs)}`);
    const info = this.addView(this.scene.add.text(cx, 162, parts.join('   ·   '), {
      ...BASE_STYLE, fontSize: 20, color: '#fff1d1',
    }).setOrigin(0.5));
    fitWidth(info, PANEL.innerWidth);

    for (let i = 0; i < 3; i++) this.createSlot(i, cx + (i - 1) * SLOT.spacing);
    this.refreshSlots();

    this.addView(this.scene.add.text(cx, 408, t('leaderboardHint'), {
      ...BASE_STYLE, fontSize: 16, color: '#b7c4d8', align: 'center', wordWrap: { width: PANEL.innerWidth },
    }).setOrigin(0.5));

    this.addView(makeButton(this.scene, cx, 498, t('leaderboardSave'), () => this.submitName()));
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
    const { entries, index } = Leaderboard.add(name, this.score, this.wave, {
      endless: this.endless,
      timeMs: this.timeMs,
    });
    this.highlightIndex = index;
    this.activeTab = this.endless ? 'endless' : 'story';
    new Sound(this.scene).play('build', 0.18);
    this.showTable(entries);
  }

  showTable(preloaded = null) {
    this.clearView();
    this.mode = 'table';
    const isEndless = this.activeTab === 'endless';
    const entries = preloaded || Leaderboard.load(isEndless);
    const cx = CONFIG.width / 2;
    const left = cx - PANEL.width / 2 + 32;
    const right = cx + PANEL.width / 2 - 32;

    this.addTitle(cx, 94, t('leaderboardTitle'));
    this.addTabs(cx);
    this.addTableHeader(left, right, isEndless);

    for (let i = 0; i < MAX_ENTRIES; i++) {
      this.addTableRow(i, entries[i] || null, left, right, isEndless);
    }
    this.addView(makeButton(this.scene, cx, 524, t('leaderboardClose'), () => this.close(), { compact: true }));
  }

  addTabs(cx) {
    this.createTab(cx - 94, 'story', t('leaderboardStory'));
    this.createTab(cx + 94, 'endless', t('leaderboardEndless'));
  }

  createTab(x, tab, label) {
    const active = this.activeTab === tab;
    const box = this.addView(this.scene.add.rectangle(x, TABLE.tabY, 174, 28, active ? 0x7c1626 : 0x14192e, 0.95)
      .setStrokeStyle(active ? 2 : 1.5, active ? 0xf4c95d : 0x5c5472)
      .setInteractive({ useHandCursor: true }));
    const text = this.addView(this.scene.add.text(x, TABLE.tabY, label, {
      ...BASE_STYLE, fontSize: 15, color: active ? '#fff6d6' : '#a9b6ca',
    }).setOrigin(0.5));
    fitWidth(text, 158);
    box.on('pointerdown', () => this.switchTab(tab));
  }

  switchTab(tab) {
    if (this.activeTab === tab || this.mode !== 'table') return;
    this.activeTab = tab;
    new Sound(this.scene).play('build', 0.12);
    this.showTable();
  }

  addTitle(cx, y, text) {
    const title = this.addView(this.scene.add.text(cx, y, text, {
      ...BASE_STYLE, fontFamily: TITLE_FONT, fontSize: 28, color: '#ffe29a',
      stroke: '#241522', strokeThickness: 4,
    }).setOrigin(0.5));
    fitWidth(title, PANEL.innerWidth);
  }

  addTableHeader(left, right, isEndless) {
    const style = { ...BASE_STYLE, fontSize: 15, color: '#f4c95d' };
    const cols = tableColumns(left, right, isEndless);
    this.addView(this.scene.add.text(cols.rank, TABLE.headerY, '#', style).setOrigin(0, 0.5));
    this.addView(this.scene.add.text(cols.name, TABLE.headerY, t('leaderboardName'), style).setOrigin(0, 0.5));
    this.addView(this.scene.add.text(cols.score, TABLE.headerY, t('leaderboardScore'), style).setOrigin(1, 0.5));
    this.addView(this.scene.add.text(cols.wave, TABLE.headerY, t('leaderboardWave'), style).setOrigin(1, 0.5));
    if (isEndless) {
      this.addView(this.scene.add.text(cols.time, TABLE.headerY, t('statTime'), style).setOrigin(1, 0.5));
    }

    const rule = this.addView(this.scene.add.graphics());
    rule.lineStyle(1, 0xcaa85f, 0.45).lineBetween(left, TABLE.ruleY, right, TABLE.ruleY);
  }

  addTableRow(index, entry, left, right, isEndless) {
    const y = TABLE.startY + index * TABLE.rowHeight;
    const isOwnTab = (this.endless ? 'endless' : 'story') === this.activeTab;
    const isNew = isOwnTab && index === this.highlightIndex;
    if (isNew || index % 2 === 0) {
      this.addView(this.scene.add.rectangle(
        (left + right) / 2, y, right - left, TABLE.rowHeight - 2,
        isNew ? 0xf4c95d : 0xffffff, isNew ? 0.18 : 0.03,
      ));
    }

    const cols = tableColumns(left, right, isEndless);
    const rankColor = isNew ? '#ffe29a' : (entry ? (RANK_COLORS[index] || '#dce6f3') : '#596278');
    const textColor = isNew ? '#fff6d6' : (entry ? '#edf2fb' : '#596278');
    const rowStyle = { ...BASE_STYLE, fontSize: 17, color: textColor };

    this.addView(this.scene.add.text(cols.rank, y, `${index + 1}.`, { ...rowStyle, color: rankColor }).setOrigin(0, 0.5));
    this.addView(this.scene.add.text(cols.name, y, entry ? entry.name : '---', { ...rowStyle, fontFamily: BUTTON_FONT }).setOrigin(0, 0.5));
    this.addView(this.scene.add.text(cols.score, y, entry ? String(entry.score) : '---', rowStyle).setOrigin(1, 0.5));
    this.addView(this.scene.add.text(cols.wave, y, entry ? formatWave(entry.wave, isEndless) : '-', { ...rowStyle, color: rankColor }).setOrigin(1, 0.5));
    if (isEndless) {
      this.addView(this.scene.add.text(cols.time, y, entry ? formatTime(entry.timeMs) : '--:--', rowStyle).setOrigin(1, 0.5));
    }
  }

  handleKey(event) {
    if (this.closed) return;
    if (this.mode === 'table') {
      if (handleTableKey(this, event)) event.preventDefault();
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

function handleTableKey(board, event) {
  const { code } = event;
  if (code === 'ArrowLeft' || code === 'KeyA') {
    board.switchTab('story');
    return true;
  }
  if (code === 'ArrowRight' || code === 'KeyD') {
    board.switchTab('endless');
    return true;
  }
  if (code === 'Escape' || code === 'Enter' || code === 'Space') {
    board.close();
    return true;
  }
  return false;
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

function tableColumns(left, right, isEndless) {
  if (!isEndless) {
    return { rank: left + 10, name: left + 56, score: right - 130, wave: right - 10 };
  }
  return { rank: left + 10, name: left + 52, score: right - 205, wave: right - 105, time: right - 10 };
}

function storageKey(endless) {
  return endless ? STORAGE_KEYS.endless : STORAGE_KEYS.story;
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
    timeMs: Math.max(0, Math.floor(Number(raw?.timeMs) || 0)),
  };
}

function formatWave(wave, endless = false) {
  if (wave === 'boss') return t('leaderboardBoss');
  if (!endless && wave > CONFIG.waves.length) return t('leaderboardBoss');
  return wave > 0 ? String(wave) : '-';
}

function formatTime(timeMs) {
  const seconds = Math.max(0, Math.round(timeMs / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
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
