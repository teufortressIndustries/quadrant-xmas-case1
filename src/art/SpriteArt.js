// Владелец: Участник 4. Спрайты, нарисованные кодом: заглушки, пока нет картинок.

export function drawSprites(scene) {
  drawPlayer(scene);
  drawMouse(scene);
  drawCandleMouse(scene);
  drawKing(scene);
  drawSnowball(scene);
  drawFlake(scene);
  drawWall(scene);
  drawSnowman(scene);
  drawTree(scene);
  drawFireplace(scene);
  // Для быстрой мыши кодом ничего не рисуем (она перекрашивает обычную), но её PNG тоже подгоняем.
  if (scene.textures.exists('fastMouse')) fitToSize(scene, 'fastMouse', 34, 34);
  // Кадры комикса и принц — тоже пиксель-арт: при увеличении на экране должны остаться чёткими.
  ['playerWalk', 'mouseWalk', 'prince', 'comic1', 'comic2', 'comic3'].forEach((key) => makeCrisp(scene, key));
}

// Фиксируем игровой размер PNG отдельно от размеров кодовых заглушек.
const PNG_SIZES = { player: [32, 40], mouse: [24, 24], candleMouse: [36, 36], king: [80, 80], tree: [104, 128] };

// Пиксель-арт: при масштабировании берём ближайший пиксель, а не размываем соседние («мыло»).
function makeCrisp(scene, key) {
  if (scene.textures.exists(key)) scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
}

// Если картинка с этим ключом уже загружена (PNG из assets/sprites) — берём её, но в игровом размере.
// Иначе рисуем спрайт кодом.
function makeTexture(scene, key, width, height, draw) {
  if (scene.textures.exists(key)) {
    const [pngWidth, pngHeight] = PNG_SIZES[key] || [width, height];
    fitToSize(scene, key, pngWidth, pngHeight);
    return;
  }

  const graphics = scene.make.graphics({ add: false });
  draw(graphics);
  graphics.generateTexture(key, width, height);
  graphics.destroy();
}

// Приводит загруженную картинку к размеру width×height: обрезает пустые прозрачные поля
// и растягивает рисунок на весь размер, сохраняя пропорции (по центру).
// Размер важен: от него зависят попадания — радиус мыши равен половине её ширины,
// поэтому мелкая мышь в большом прозрачном квадрате выглядела бы меньше, чем бьётся.
function fitToSize(scene, key, width, height) {
  const source = scene.textures.get(key).getSourceImage();
  if (source.width === width && source.height === height) {
    makeCrisp(scene, key);
    return;
  }
  const box = opaqueBounds(source);
  const scale = Math.min(width / box.width, height / box.height);
  const drawWidth = box.width * scale;
  const drawHeight = box.height * scale;

  const canvas = scene.textures.createCanvas(`${key}Fitted`, width, height);
  const ctx = canvas.getContext();
  ctx.imageSmoothingEnabled = false; // пиксель-арт: без размытия
  ctx.drawImage(source, box.x, box.y, box.width, box.height,
    (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
  canvas.refresh();
  scene.textures.remove(key);
  scene.textures.renameTexture(`${key}Fitted`, key);
  makeCrisp(scene, key);
}

// Прямоугольник, в котором у картинки есть непрозрачные пиксели.
function opaqueBounds(image) {
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0);
  const alpha = ctx.getImageData(0, 0, image.width, image.height).data;

  let left = image.width, top = image.height, right = -1, bottom = -1;
  for (let i = 3; i < alpha.length; i += 4) {
    if (alpha[i] === 0) continue;
    const x = ((i - 3) / 4) % image.width;
    const y = Math.floor((i - 3) / 4 / image.width);
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  if (right < 0) return { x: 0, y: 0, width: image.width, height: image.height };
  return { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
}

function drawPlayer(scene) {
  makeTexture(scene, 'player', 28, 40, (g) => {
    g.fillStyle(0x171923).fillEllipse(14, 36, 22, 6);
    g.fillStyle(0x171923).fillRoundedRect(4, 32, 9, 6, 2).fillRoundedRect(15, 32, 9, 6, 2);
    g.fillStyle(0x8f1f28).fillRoundedRect(4, 15, 20, 19, 5);
    g.fillStyle(0xd94b3d).fillRoundedRect(6, 17, 16, 15, 4);
    g.fillStyle(0xf4e7c7).fillTriangle(7, 18, 14, 23, 11, 29).fillTriangle(21, 18, 14, 23, 17, 29);
    g.fillStyle(0xf0bd8e).fillCircle(14, 12, 7);
    g.fillStyle(0x15151b).fillRoundedRect(6, 3, 16, 9, 3).fillRect(8, 0, 12, 8);
    g.fillStyle(0xd5a83b).fillCircle(14, 5, 2.5);
    g.fillStyle(0x25171b).fillTriangle(7, 13, 12, 14, 10, 16).fillTriangle(21, 13, 16, 14, 18, 16);
    g.fillStyle(0xffffff).fillCircle(12, 11, 1).fillCircle(16, 11, 1);
    g.fillStyle(0xe8d8b6).fillTriangle(14, 13, 8, 17, 14, 16).fillTriangle(14, 13, 20, 17, 14, 16);
    g.fillStyle(0xb78a33).fillCircle(14, 25, 1).fillCircle(14, 29, 1);
  });
}

function drawMouse(scene) {
  makeTexture(scene, 'mouse', 24, 24, (g) => {
    g.fillStyle(0x39434d).fillEllipse(12, 19, 12, 4);
    g.lineStyle(1.5, 0x7c8790).beginPath().moveTo(16, 18).lineTo(21, 21).lineTo(23, 20).strokePath();
    g.fillStyle(0xc38c91).fillCircle(6, 7, 4).fillCircle(17, 7, 4);
    g.fillStyle(0xf0b2b2).fillCircle(6, 7, 2).fillCircle(17, 7, 2);
    g.fillStyle(0x697782).fillEllipse(12, 14, 15, 13);
    g.fillStyle(0x9aa8af).fillEllipse(12, 13, 8, 9);
    g.fillStyle(0x17202a).fillCircle(9, 12, 1.2).fillCircle(15, 12, 1.2);
    g.fillStyle(0xe38c98).fillCircle(12, 15, 1.5);
  });
}

function drawCandleMouse(scene) {
  makeTexture(scene, 'candleMouse', 24, 24, (g) => {
    g.fillStyle(0x313b49).fillEllipse(12, 19, 13, 4);
    g.fillStyle(0xc08a91).fillCircle(6, 8, 4).fillCircle(17, 8, 4);
    g.fillStyle(0xefaeb3).fillCircle(6, 8, 2).fillCircle(17, 8, 2);
    g.fillStyle(0x586777).fillEllipse(12, 15, 16, 13);
    g.fillStyle(0x9ba8ae).fillEllipse(11, 14, 8, 8);
    g.fillStyle(0x171e28).fillCircle(9, 12, 1).fillCircle(14, 12, 1);
    g.fillStyle(0xf6e4a2).fillRoundedRect(16, 8, 3, 10, 1);
    g.fillStyle(0xffb02e).fillTriangle(17.5, 1, 14, 8, 21, 8);
    g.fillStyle(0xffef88).fillTriangle(17.5, 3, 16, 7, 19, 7);
    g.fillStyle(0x7b4330).fillRect(16, 8, 3, 1);
  });
}

function drawKing(scene) {
  makeTexture(scene, 'king', 56, 56, (g) => {
    g.fillStyle(0x201a31).fillEllipse(28, 48, 42, 8);
    g.fillStyle(0x46305f).fillEllipse(28, 37, 48, 32);
    g.fillStyle(0x68458a).fillEllipse(28, 34, 42, 28);
    g.fillStyle(0xf2e9d4).fillEllipse(28, 46, 43, 7);
    g.fillStyle(0x40304c).fillEllipse(28, 45, 37, 5);
    g.fillStyle(0xf2e9d4).fillCircle(11, 46, 1.5).fillCircle(19, 48, 1.5).fillCircle(28, 46, 1.5).fillCircle(37, 48, 1.5).fillCircle(45, 46, 1.5);
    g.fillStyle(0x5b626b).fillCircle(28, 25, 18);
    g.fillStyle(0x737d84).fillEllipse(28, 31, 22, 18);
    g.fillStyle(0xb27c85).fillCircle(15, 15, 7).fillCircle(41, 15, 7);
    g.fillStyle(0xe2a0a1).fillCircle(15, 15, 3).fillCircle(41, 15, 3);
    g.fillStyle(0x22232b).fillTriangle(16, 23, 25, 25, 20, 27).fillTriangle(40, 23, 31, 25, 36, 27);
    g.fillStyle(0xe24748).fillCircle(20, 27, 2).fillCircle(36, 27, 2);
    g.fillStyle(0x343440).fillTriangle(28, 28, 24, 35, 32, 35);
    g.fillStyle(0x9a5262).fillCircle(28, 36, 4);
  });
}

function drawSnowball(scene) {
  makeTexture(scene, 'snowball', 32, 32, (g) => {
    g.fillStyle(0x8eb6d7).fillEllipse(16, 24, 25, 12);
    g.fillStyle(0xf4fbff).fillCircle(16, 15, 14);
    g.fillStyle(0xd9efff).fillEllipse(16, 19, 23, 12);
    g.fillStyle(0xffffff).fillCircle(16, 14, 12);
    g.lineStyle(1.5, 0x9ec6e2).strokeCircle(16, 15, 14);
    g.fillStyle(0xb4d4eb).fillCircle(10, 11, 2).fillCircle(21, 15, 2).fillCircle(14, 21, 2.5).fillCircle(22, 23, 1.5);
    g.fillStyle(0xffffff).fillCircle(11, 9, 1.5).fillCircle(19, 19, 1);
  });
}

function drawFlake(scene) {
  makeTexture(scene, 'flake', 8, 8, (g) => {
    g.fillStyle(0xffffff).fillCircle(4, 4, 3.5);
  });
}

function drawWall(scene) {
  makeTexture(scene, 'wall', 32, 32, (g) => {
    g.fillStyle(0x789bb8).fillRoundedRect(1, 4, 30, 26, 5);
    g.fillStyle(0xdff3ff).fillRoundedRect(1, 1, 30, 25, 5);
    g.lineStyle(2, 0x8db6d3).beginPath().moveTo(3, 11).lineTo(29, 11).moveTo(3, 20).lineTo(29, 20).moveTo(12, 3).lineTo(12, 11).moveTo(22, 11).lineTo(22, 20).moveTo(10, 20).lineTo(10, 25).strokePath();
    g.fillStyle(0xffffff).fillEllipse(9, 6, 8, 3).fillEllipse(23, 6, 7, 3);
  });
}

function drawSnowman(scene) {
  makeTexture(scene, 'snowman', 32, 44, (g) => {
    g.fillStyle(0x91b8d3).fillEllipse(16, 39, 27, 7);
    g.fillStyle(0xcfe4f2).fillCircle(16, 30, 13);
    g.fillStyle(0xf7fcff).fillCircle(15, 28, 11);
    g.fillStyle(0xcfe4f2).fillCircle(16, 13, 9);
    g.fillStyle(0xf7fcff).fillCircle(15, 12, 7.5);
    g.fillStyle(0x182431).fillCircle(12, 11, 1.2).fillCircle(18, 11, 1.2);
    g.fillStyle(0xf28b36).fillTriangle(15, 13, 15, 16, 23, 14);
    g.fillStyle(0x9d2637).fillRoundedRect(7, 19, 18, 4, 2);
    g.fillStyle(0xd94348).fillTriangle(20, 22, 24, 22, 24, 30);
    g.fillStyle(0x273444).fillRoundedRect(8, 2, 16, 3, 1).fillRoundedRect(11, 0, 10, 4, 1);
    g.fillStyle(0xffffff).fillCircle(14, 26, 1.5).fillCircle(14, 31, 1.5).fillCircle(14, 36, 1.5);
  });
}

function drawTree(scene) {
  makeTexture(scene, 'tree', 64, 80, (g) => {
    g.fillStyle(0x553725).fillRoundedRect(27, 64, 10, 15, 2);
    g.fillStyle(0x07523e).fillTriangle(32, 9, 9, 39, 55, 39);
    g.fillStyle(0x08704e).fillTriangle(32, 23, 4, 56, 60, 56);
    g.fillStyle(0x07523e).fillTriangle(32, 38, 0, 72, 64, 72);
    g.lineStyle(2, 0xffd45c).beginPath().moveTo(19, 38).lineTo(46, 45).lineTo(15, 55).lineTo(49, 63).strokePath();
    g.fillStyle(0xff5964).fillCircle(23, 38, 2.5).fillCircle(35, 43, 2.5).fillCircle(26, 51, 2.5).fillCircle(39, 58, 2.5).fillCircle(22, 63, 2.5);
    g.fillStyle(0x54d9ff).fillCircle(42, 38, 2.5).fillCircle(16, 47, 2.5).fillCircle(47, 53, 2.5).fillCircle(31, 62, 2.5);
    g.fillStyle(0xffdc61).fillTriangle(32, 0, 34, 5, 40, 5).fillTriangle(32, 0, 30, 5, 24, 5).fillTriangle(32, 0, 29, 8, 35, 8).fillCircle(32, 5, 2);
  });
}

function drawFireplace(scene) {
  makeTexture(scene, 'fireplace', 72, 52, (g) => {
    g.fillStyle(0x452b36).fillRoundedRect(1, 1, 70, 50, 5);
    g.fillStyle(0xb95b43).fillRoundedRect(3, 3, 66, 46, 4);
    g.fillStyle(0x743c38).fillRect(4, 12, 64, 3).fillRect(4, 28, 64, 3).fillRect(4, 43, 64, 3);
    g.fillStyle(0xe19a61).fillRect(18, 5, 3, 7).fillRect(48, 15, 3, 13).fillRect(29, 31, 3, 12).fillRect(57, 31, 3, 12);
    g.fillStyle(0x292331).fillRoundedRect(13, 17, 46, 34, 10);
    g.fillStyle(0xff7841).fillTriangle(23, 49, 34, 24, 43, 49).fillTriangle(34, 49, 47, 30, 54, 49);
    g.fillStyle(0xffd064).fillTriangle(28, 49, 36, 34, 43, 49);
    g.fillStyle(0xffefaa).fillEllipse(36, 46, 8, 5);
    g.fillStyle(0x5a302c).fillRoundedRect(22, 46, 28, 4, 2);
    g.fillStyle(0xffd47b).fillEllipse(35, 5, 22, 4);
  });
}
