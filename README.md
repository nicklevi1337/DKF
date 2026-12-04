# DKF — интерактивно-игровой сайт

https://nicklevi1337.github.io/DKF/

**Интро**

DKF — интерактивно-игровой проект, вдохновлённый РПГ-квестами и историями для приятного времяпрепровождения с друзьями. Проект в стадии доработки, но уже активно использовался многими людьми для проведения игровых ивентов.

Разделы:

- **Главная** — переходы ко всем разделам
- **Колесо Фортуны** (`wheel/`) — p5.js + видео во время прокрутки
- **Лор** (`history/`) — история созданного мира
- **Герои** (`heroes/`) и **Инвентарь** (`inventory/?hero=<id>`) — учёт статистики игрока
- **Правила** (`rules/`), **Кубики** (`roll-dice/`), **Номинации** (`winner/`)

___________________________

## Запуск

```bash
npm install
npm run dev       # http://localhost:5173/DKF/
npm run build     # сборка в dist/
npm run preview   # посмотреть сборку локально
npm run lint
```

Деплой — GitHub Actions (`.github/workflows/deploy.yml`) при пуше в `main`.
В настройках репозитория: **Settings → Pages → Source: GitHub Actions**.

## Структура

```
index.html, index.css     главная
wheel/ history/ heroes/ inventory/ rules/ roll-dice/ winner/
                          страницы: index.html + styles.css + main.js
items/ effects/           старые прототипы инвентаря (в навигации не используются)

src/
  styles/cyberpunk.css    общая тема (cyberpunk-css by alddesign) — одна копия на весь сайт
  data/                   данные: герои, предметы, наборы колеса, иконки журнала
  lib/                    мелкие утилиты: пути к ассетам, localStorage, попапы

public/                   картинки, шрифты, видео — копируются в сборку как есть
```

### Стили страницы

У каждой страницы один вход `styles.css`, порядок там важен:

```css
@import "./index.css";                  /* стили страницы */
@import "/src/styles/cyberpunk.css";    /* общая тема */
@import "./cyberpunk-overrides.css";    /* правки темы под эту страницу (если есть) */
```

Раньше у каждой страницы была своя копия `cyberpunk.css` с ручными правками — теперь
эти правки лежат в `cyberpunk-overrides.css` рядом со страницей.

### Пути к картинкам

- В CSS и HTML — от корня сайта: `url("/images/wheel.png")`, `src="/items/images/007.png"`.
  Vite сам подставит `/DKF/`.
- В JS — через `asset('inventory/images/051.png')` из `src/lib/asset.js`.

### Где что менять

| Что | Файл |
|---|---|
| Герои (имя, кличка, портреты, досье) | `src/data/heroes.js` |
| Предметы инвентаря | `src/data/inventory-items.js` |
| Локации и статусы в журнале миссий | `src/data/journal-icons.js` |
| Списки колеса (предметы, события, баффы...) | `src/data/wheel-sets.js` |
| Видео колеса | `public/wheel/videos/` + список в `wheel/main.js` |

Подробнее про инвентарь и OBS — `inventory/README.md`.

___________________________

Технологии: HTML, CSS, JavaScript (ES-модули), Vite, p5.js.
