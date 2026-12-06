# Quadrant Xmas — Case 1

> **Рождественский геймдев-хакатон · 56 часов** · Кейс 1 — Christmas Game

Рождественская игра по мотивам сказки Гофмана «Щелкунчик и Мышиный король».

![Игровой скриншот: Щелкунчик защищает ёлку](./docs/game-screenshot.png)

## Тема и твист хакатона

- **Тематика:** «Щелкунчик и Мышиный король»
- **Твист:** «Всё решает снег: главная механика — катать, строить, таять и скользить»

---

## Запуск игры

Игре нужен локальный веб-сервер (браузер не загружает ES-модули через `file://`). Установка движка не требуется.

- **Windows:** запустить `start.bat` (нужен Python), откроется http://localhost:8000
- **Любая система:** выполнить `python -m http.server 8000` в папке проекта и открыть http://localhost:8000
- **VS Code:** через расширение Live Server (правый клик по `index.html` -> Open with Live Server)

Длительность сессии: 3–10 минут.

---

## О проекте

**«Щелкунчик: Полночь у ёлки».** В рождественскую ночь часы бьют полночь, и армия Мышиного короля идёт на ёлку Мари.
Щелкунчик катит снежный ком: по снегу ком растёт, а по голому полу тает. Ком можно толкнуть в мышей или использовать
для постройки: из обычного кома получается стена, из большого — снеговик, который кидает снежки, а из максимального —
снежный барс. Мыши со свечками топят снег, и на его месте появляется лёд. По льду скользят все, а брошенный ком летит
почти без торможения: три мыши одним ударом дают «СТРАЙК!».
Финал — битва с семиглавым Мышиным королём: у него 7 корон, и каждую сбивает только большой ком (плюс один раз помогает Мари со своей туфелькой).

Подробнее в [docs/GAME_DESIGN.md](./docs/GAME_DESIGN.md).

### Управление

| Действие | Клавиша / Кнопка |
|---|---|
| Передвижение (ком катится перед героем) | `WASD` / `Стрелки` |
| Толкнуть ком в сторону курсора | Левая кнопка мыши |
| Построить стену / снеговика / снежного барса | `E` |
| Помощь Мари (туфелька в бою с королём) | `Q` |
| Пауза / заново | `Esc` / `R` |

На сенсорных экранах доступны экранный джойстик и кнопки действий.

---

## Технический стек

- **Язык:** JavaScript (ES-модули)
- **Движок:** Phaser 3.90 (лежит в `lib/`, работает без интернета)
- **Платформа:** браузер, HTML5 / WebGL

### Структура кода

```
src/main.js            конфигурация Phaser и список сцен
src/config.js          параметры баланса
src/i18n.js            локализация (русский, казахский, английский)
src/scenes/            BootScene, MenuScene, IntroScene, GameScene, ResultScene
src/objects/           Player, SnowBall, SnowBallSurface, SnowWall, Snowman, MarieHelp, SnowLeopard, Mouse, CandleMouse, FastMouse, FatMouse, MouseKing
src/systems/           SnowField, SnowQuality, Room, WaveManager, Sound, Effects, Ambience, Footprints, Lighting
src/ui/                Hud, Tutorial, Button, Decor, Fonts, Leaderboard, TouchControls
```

---

## Команда

- [teufortressIndustries](https://github.com/teufortressIndustries)
- [Ernurku](https://github.com/Ernurku)
- [qlmiran](https://github.com/qlmiran)
- [Kich0](https://github.com/Kich0)

---

## Использованные ассеты и лицензии

Все сторонние материалы используются по свободным лицензиям (CC0, CC-BY и аналоги) либо созданы командой с нуля.

| Ассет | Тип | Автор / Источник | Лицензия |
|---|---|---|---|
| Phaser 3.90 | Движок | phaser.io | MIT |
| Шрифт PT Serif (`assets/fonts/PTSerif-*.ttf`) | Шрифт | ParaType, [Google Fonts](https://fonts.google.com/specimen/PT+Serif) | [SIL OFL 1.1](./assets/fonts/OFL-PTSerif.txt) |
| Шрифт Yeseva One (`assets/fonts/YesevaOne-Regular.ttf`) | Шрифт | Jovanny Lemonad, [Google Fonts](https://fonts.google.com/specimen/Yeseva+One) | [SIL OFL 1.1](./assets/fonts/OFL-YesevaOne.txt) |
| Щелкунчик (`assets/sprites/nutcracker.png`, `nutcracker-8dir.png`) | Спрайт и спрайт-лист | Создано командой Quadrant для проекта | Собственная графика |
| Обычная мышь (`assets/sprites/mouse.png`, `mouse-walk.png`) | Спрайт и спрайт-лист | Создано командой Quadrant для проекта | Собственная графика |
| Толстая мышь (`assets/sprites/fat-mouse.png`, `fat-mouse-walk.png`) | Спрайт и спрайт-лист | Создано командой Quadrant для проекта | Собственная графика |
| Мышь со свечой (`assets/sprites/candle-mouse.png`, `candle-mouse-walk.png`) | Спрайт и спрайт-лист | Reemax и AntumDeluge, [Rodents (Rat Rework)](https://opengameart.org/content/rodents-rat-rework), переработано командой | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Быстрая мышь (`assets/sprites/fast-mouse.png`, `fast-mouse-walk.png`) | Спрайт и спрайт-лист | Reemax и AntumDeluge, [Rodents (Rat Rework)](https://opengameart.org/content/rodents-rat-rework), шахтёрская каска добавлена командой | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Мышиный король (`assets/sprites/mouse-king.png`) | Спрайт | Reemax и AntumDeluge, [Rodents (Rat Rework)](https://opengameart.org/content/rodents-rat-rework), выбран кадр, размер подогнан | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Ёлка, подарки и норка мышей (`christmas-tree.png`, `gifts.png`, `mouse-hole.png`) | Спрайты | Создано командой Quadrant для проекта | Собственная графика |
| Бальный зал и интерьер (`room.png`, `rug.png`, `fireplace-sheet.png`, `clock-sheet.png`) | Фон и спрайт-листы | Создано командой Quadrant для проекта | Собственная графика |
| Снеговик (декор меню, `assets/sprites/snowman.png`) | Спрайт | MurphysDad, [Christmas Village Asset Pack](https://murphysdad.itch.io/christmas-village-asset-pack), размер подогнан | CC0 1.0 |
| Снежные стены, игровые снеговики, снежный барс, Мари, туфелька, финальный бал (`assets/sprites/`) | Спрайты и спрайт-листы | Создано командой Quadrant для проекта | Собственная графика |
| Комикс: полночь (`assets/sprites/comic-midnight.png`) | Кадр | MurphysDad, [Christmas Village Asset Pack](https://murphysdad.itch.io/christmas-village-asset-pack); композиция команды | CC0 1.0 |
| Комикс: мыши идут к ёлке (`assets/sprites/comic-mice-approach.png`) | Кадр | MurphysDad, [Christmas Village Asset Pack](https://murphysdad.itch.io/christmas-village-asset-pack); мыши: Reemax и AntumDeluge, [Rodents (Rat Rework)](https://opengameart.org/content/rodents-rat-rework) | CC0 1.0 + [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Комикс: Щелкунчик оживает (`assets/sprites/comic-nutcracker-awakes.png`) | Кадр | MurphysDad, [Christmas Village Asset Pack](https://murphysdad.itch.io/christmas-village-asset-pack); мыши: Reemax и AntumDeluge, [Rodents (Rat Rework)](https://opengameart.org/content/rodents-rat-rework); композиция команды | CC0 1.0 + [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Снежок, снежинка, свет (`snowball.png`, `flake.png`, `light.png`) | Спрайты и текстуры | Создано командой Quadrant для проекта | Собственная графика |
| Музыка (`assets/audio/music.mp3`) | Музыка | «Dance of the Sugar Plum Fairy» — Kevin MacLeod, [incompetech.com](https://incompetech.com/music/royalty-free/mp3-royaltyfree/Dance%20of%20the%20Sugar%20Plum%20Fairy.mp3) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Удар по кому (`assets/audio/kick.mp3`) | Звук | bajko, [Freesound #378058](https://freesound.org/people/bajko/sounds/378058) | CC0 1.0 |
| Постройка (`assets/audio/build.mp3`) | Звук | bajko, [Freesound #378057](https://freesound.org/people/bajko/sounds/378057) | CC0 1.0 |
| Попадание по мыши (`assets/audio/hit.mp3`) | Звук | Breviceps, [Freesound #445958](https://freesound.org/people/Breviceps/sounds/445958) | CC0 1.0 |
| Удар по ёлке (`assets/audio/treeHit.mp3`) | Звук | egomassive, [Freesound #536777](https://freesound.org/people/egomassive/sounds/536777) | CC0 1.0 |
| Победа (`assets/audio/win.mp3`) | Звук | el_boss, [Freesound #677859](https://freesound.org/people/el_boss/sounds/677859) | CC0 1.0 |
| Поражение (`assets/audio/lose.mp3`) | Звук | Rolly-SFX, [Freesound #626260](https://freesound.org/people/Rolly-SFX/sounds/626260) | CC0 1.0 |
| Бой часов (`assets/audio/clockBell.wav`) | Звук | Подготовлено командой для проекта | Материалы проекта |

---

## Документация

- [ТЗ хакатона и чеклист MVP](./docs/TZ.md)
- [Оригинальный PDF с ТЗ](./docs/tz.pdf)
- [Геймдизайн-документ](./docs/GAME_DESIGN.md)
