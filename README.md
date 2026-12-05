# Quadrant Xmas — Case 1

> **Рождественский геймдев-хакатон · 56 часов** · Кейс 1 — Christmas Game

Рождественская игра по мотивам сказки Гофмана «Щелкунчик и Мышиный король».

![Игровой скриншот: Щелкунчик защищает ёлку](./docs/game-screenshot.png)

## Тема и твист хакатона

- **Тематика:** «Щелкунчик и Мышиный король»
- **Твист:** «Всё решает снег: главная механика — катать, строить, таять и скользить»

---

## Запуск игры

Игре нужен локальный веб-сервер (браузер не загружает модули с `file://`). Установка движка не нужна.

- **Windows:** дважды щёлкнуть `start.bat` (нужен Python) → откроется http://localhost:8000
- **Любая система:** `python -m http.server 8000` в папке проекта → открыть http://localhost:8000
- **VS Code:** расширение Live Server → правый клик по `index.html` → Open with Live Server

Длительность сессии: 3–10 минут.

---

## О проекте

**«Щелкунчик: Полночь у ёлки».** Рождественская ночь, часы бьют полночь — армия Мышиного короля идёт на ёлку Мари.
Щелкунчик катит снежный ком: по снегу ком растёт, по голому полу тает. Ком можно толкнуть в мышей или поставить
стеной, а большой — снеговиком, который сам кидает снежки. Мыши со свечками топят снег, и он становится льдом:
по льду скользят все, а ком летит, как шар в боулинге — три мыши одним ударом дают «СТРАЙК!».
Финал — битва с семиглавым Мышиным королём: 7 корон, каждую сбивает только большой ком.

Подробно — [docs/GAME_DESIGN.md](./docs/GAME_DESIGN.md).

### Управление

| Действие | Клавиша / Кнопка |
|---|---|
| Передвижение (ком катится перед героем) | `WASD` / `Стрелки` |
| Толкнуть ком в сторону курсора | левая кнопка мыши |
| Поставить ком стеной / снеговиком | `E` |
| Пауза / заново | `Esc` / `R` |

---

## Технический стек

- **Язык:** JavaScript (ES-модули)
- **Движок:** Phaser 3.90 (лежит в `lib/`, интернет не нужен)
- **Платформа:** браузер, HTML5 / WebGL

### Структура кода

```
src/main.js            настройки игры, список сцен
src/config.js          все числа баланса
src/i18n.js            тексты на русском, казахском, английском
src/scenes/            Boot (загрузка), Menu, Game (уровень), Result
src/objects/           Player, SnowBall, SnowWall, Snowman, Mouse, CandleMouse, MouseKing
src/systems/           SnowField (снежное поле), WaveManager (волны), Sound, Effects (снег, пыль), Lighting (ночной свет)
src/ui/                Hud (надписи), Tutorial (обучение)
```

Как команда работает с кодом — [TEAM.md](./TEAM.md) и [AGENTS.md](./AGENTS.md).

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
| Щелкунчик (`assets/sprites/nutcracker.png`) | Спрайт | Создано командой Quadrant по эскизу участника | Собственная графика |
| Ходьба Щелкунчика (`assets/sprites/nutcracker-8dir.png`) | Спрайт-лист | Создано командой Quadrant для проекта | Собственная графика |
| Мышь (`assets/sprites/mouse.png`) | Спрайт | Создано командой Quadrant для проекта | Собственная графика |
| Кадры бега мыши (`assets/sprites/mouse-walk.png`) | Спрайт-лист | Создано командой Quadrant для проекта | Собственная графика |
| Мышь со свечой (`assets/sprites/candle-mouse.png`) | Спрайт | Reemax и AntumDeluge, [Rodents (Rat Rework)](https://opengameart.org/content/rodents-rat-rework), кадр изменён, свеча добавлена командой | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Мышиный король (`assets/sprites/mouse-king.png`) | Спрайт | Reemax и AntumDeluge, [Rodents (Rat Rework)](https://opengameart.org/content/rodents-rat-rework), выбран кадр, размер подогнан | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Ёлка (`assets/sprites/christmas-tree.png`) | Спрайт | Создано командой Quadrant для проекта | Собственная графика |
| Подарки (`assets/sprites/gifts.png`) | Спрайт | Создано командой Quadrant для проекта | Собственная графика |
| Норка мышей (`assets/sprites/mouse-hole.png`) | Спрайт | Создано командой Quadrant для проекта | Собственная графика |
| Бальный зал (`assets/sprites/room.png`) и его предметы: окна с терриконами Караганды на стене, напольные часы, ковёр, мраморный камин (огонь — кадры камина Джони) (`room.png`, `rug.png`, `fireplace-sheet.png`, `clock-sheet.png`) | Фон уровня | Создано командой Quadrant для проекта | Собственная графика |
| Толстая мышь и её шаг (`assets/sprites/fat-mouse.png`, `fat-mouse-walk.png`) | Спрайт | Создано командой Quadrant для проекта | Собственная графика |
| Снеговик (`assets/sprites/snowman.png`) | Спрайт | MurphysDad, [Christmas Village Asset Pack](https://murphysdad.itch.io/christmas-village-asset-pack), размер подогнан | CC0 1.0 |
| Снежные стены, игровые снеговики, кадры барса и Мари (`assets/sprites/`) | Спрайты и спрайт-листы | Нарисовано командой | Собственная графика |
| Фон гостиной (`assets/sprites/living-room.png`) | Фон | MurphysDad, [Christmas Village Asset Pack](https://murphysdad.itch.io/christmas-village-asset-pack) (паркет, ковёр, диван); террикон и композиция созданы командой | CC0 1.0 |
| Комикс: полночь (`assets/sprites/comic-midnight.png`) | Кадр | MurphysDad, [Christmas Village Asset Pack](https://murphysdad.itch.io/christmas-village-asset-pack); композиция команды | CC0 1.0 |
| Комикс: мыши идут к ёлке (`assets/sprites/comic-mice-approach.png`) | Кадр | MurphysDad, [Christmas Village Asset Pack](https://murphysdad.itch.io/christmas-village-asset-pack); мыши: Reemax и AntumDeluge, [Rodents (Rat Rework)](https://opengameart.org/content/rodents-rat-rework) | CC0 1.0 + [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Комикс: Щелкунчик оживает (`assets/sprites/comic-nutcracker-awakes.png`) | Кадр | MurphysDad, [Christmas Village Asset Pack](https://murphysdad.itch.io/christmas-village-asset-pack); мыши: Reemax и AntumDeluge, [Rodents (Rat Rework)](https://opengameart.org/content/rodents-rat-rework); композиция команды | CC0 1.0 + [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Снежок (`assets/sprites/snowball.png`) | Спрайт | Создано командой Quadrant для проекта | Собственная графика |
| Снежинка (`assets/sprites/flake.png`) | Текстура частиц | Создано командой Quadrant для проекта | Собственная графика |
| Камин и анимация огня (`assets/sprites/fireplace.png`, `fireplace-sheet.png`) | Спрайт и спрайт-лист | Создано командой Quadrant для проекта | Собственная графика |
| Напольные часы с маятником (`assets/sprites/clock-sheet.png`) | Спрайт-лист | Создано командой Quadrant для проекта | Собственная графика |
| Быстрая мышь (`assets/sprites/fast-mouse.png`) | Спрайт | Reemax и AntumDeluge, [Rodents (Rat Rework)](https://opengameart.org/content/rodents-rat-rework), шахтёрская каска добавлена командой | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Принц (`assets/sprites/prince.png`) | Спрайт | MurphysDad, [Christmas Village Asset Pack](https://murphysdad.itch.io/christmas-village-asset-pack), корона и плащ добавлены командой | CC0 1.0 |
| Свет (`assets/sprites/light.png`) | Текстура освещения | Создано командой Quadrant для проекта | Собственная графика |
| Музыка (`assets/audio/music.mp3`) | Музыка | «Dance of the Sugar Plum Fairy» — Kevin MacLeod, [incompetech.com](https://incompetech.com/music/royalty-free/mp3-royaltyfree/Dance%20of%20the%20Sugar%20Plum%20Fairy.mp3) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Удар по кому (`assets/audio/kick.mp3`) | Звук | bajko, [Freesound #378058](https://freesound.org/people/bajko/sounds/378058) | CC0 1.0 |
| Постройка (`assets/audio/build.mp3`) | Звук | bajko, [Freesound #378057](https://freesound.org/people/bajko/sounds/378057) | CC0 1.0 |
| Попадание по мыши (`assets/audio/hit.mp3`) | Звук | Breviceps, [Freesound #445958](https://freesound.org/people/Breviceps/sounds/445958) | CC0 1.0 |
| Удар по ёлке (`assets/audio/treeHit.mp3`) | Звук | egomassive, [Freesound #536777](https://freesound.org/people/egomassive/sounds/536777) | CC0 1.0 |
| Победа (`assets/audio/win.mp3`) | Звук | el_boss, [Freesound #677859](https://freesound.org/people/el_boss/sounds/677859) | CC0 1.0 |
| Поражение (`assets/audio/lose.mp3`) | Звук | Rolly-SFX, [Freesound #626260](https://freesound.org/people/Rolly-SFX/sounds/626260) | CC0 1.0 |

---

## Документация

- [ТЗ хакатона и чеклист MVP](./docs/TZ.md)
- [Оригинальный PDF с ТЗ](./docs/tz.pdf)
- [Геймдизайн-документ и план команды](./docs/GAME_DESIGN.md)
