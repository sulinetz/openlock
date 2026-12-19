<div align="center">

# ⚡ OpenLock — 100% Free & Open-Source Deadlock Coach

**Персональный AI-тренер, разбор матчей, билды, тир-лист и 2D-карта смертей для Valve Deadlock — полностью бесплатно, без подписок и дневных лимитов.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-openlock--five.vercel.app-F59E0B?style=for-the-badge&logo=vercel&logoColor=black)](https://openlock-five.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge)](LICENSE)
[![Cost: $0 Forever](https://img.shields.io/badge/Price-0_₽_Forever-F59E0B?style=for-the-badge)](#почему-openlock-полностью-бесплатный)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fsulinetz%2Fopenlock&env=SESSION_SECRET&envDescription=Random%20secret%20for%20Steam%20OpenID%20cookies)

[Возможности](#-ключевые-возможности) • [Скриншоты](#-скриншоты-интерфейса) • [Архитектура](#-архитектура) • [Быстрый старт](#-быстрый-старт) • [Аплоадер матчей](#-бесплатный-локальный-аплоадер-матчей)

<br />

<img src="docs/screenshots/landing.png" alt="OpenLock Landing Page" width="100%" />

</div>

---

## 🎯 Что такое OpenLock?

**OpenLock** — это открытая и полностью бесплатная платформа коучинга и аналитики для **Deadlock**, работающая на живых данных [`deadlock-api.com`](https://deadlock-api.com).

Вместо того чтобы просто показывать сухую статистику или закрывать базовые функции за Pro-подписками, OpenLock сравнивает каждый твой матч с эталонами игроков **Oracle+**, находит **главную ошибку матча**, строит **светофор разбора**, рисует **2D-карту смертей** и формирует персональные **цели и тренировки (Drills)**.

---

## 💎 Почему OpenLock полностью бесплатный?

| Функция | Платные трекеры (Pro) | **OpenLock (Open Source)** |
| :--- | :---: | :---: |
| **Разборы матчей в день** | Лимит на Free / платно | ✅ **Безлимит (0 ₽)** |
| **Главная ошибка матча + Светофор vs Oracle+** | Частично / лимит | ✅ **Полностью открыто** |
| **Прогресс по всем героям** | Только мейн-герой на Free | ✅ **Все 44 героя** |
| **2D-карта смертей и кривая душ** | Платно / рендер | ✅ **Мгновенно в браузере** |
| **Свежие матчи сразу после игры** | Платный Steam-бот | ✅ **Бесплатный локальный аплоадер (`scripts/uploader.mjs`)** |
| **Персональный тренер, Drills, Друзья, LFG** | Freemium | ✅ **100% бесплатно и без рекламы** |
| **Двуязычный интерфейс (RU / EN)** | ✅ | ✅ **Мгновенное переключение в сайдбаре** |

---

## 📸 Скриншоты интерфейса

### 🔍 Глубокий разбор матча: главная ошибка и «Светофор» vs Oracle+
Оценка матча `0–100`, главная ошибка с реальным названием предмета и точным отставанием по таймингу, а также светофор по 5 категориям: **Фарм**, **Выживаемость**, **Драки**, **Объекты**, **Тайминги закупки**.

<img src="docs/screenshots/match-review.png" alt="OpenLock Match Review and Traffic Light" width="100%" />

### 📈 Кривая душ по минутам, 2D-карта смертей и таблица 12 игроков
Интерактивный график нетворса в сравнении с пунктирным темпом игроков Oracle+, 2D-карта координат всех смертей (с выделением ранних смертей до 10-й минуты) и кликабельный скорборд — можно разобрать игру любого участника матча.

<img src="docs/screenshots/match-timeline-map.png" alt="Souls Timeline and 2D Death Map" width="100%" />

### 🛡️ Билды всех 44 героев, контрпики и порядок закупки (Oracle+)
Актуальные публичные игровые ID билдов (копируются в 1 клик), лучшие и худшие матчапы (`Strong Against` / `Hardest Counters`) и таблица реальных предметов со слотами (`weapon` / `vitality` / `spirit`), средним временем покупки и винрейтом.

<table>
  <tr>
    <td><img src="docs/screenshots/hero-build.png" alt="Hero Build and Counters" width="100%" /></td>
    <td><img src="docs/screenshots/hero-items.png" alt="Hero Item Purchase Order" width="100%" /></td>
  </tr>
</table>

### 🏆 Живой тир-лист героев и Персональный тренер
<table>
  <tr>
    <td><img src="docs/screenshots/tier-list.png" alt="Live Deadlock Hero Tier List" width="100%" /></td>
    <td><img src="docs/screenshots/coach.png" alt="Personal Coach Goals" width="100%" /></td>
  </tr>
</table>

---

## ✨ Ключевые возможности (v2.0)

- **🔐 Steam OpenID 2.0 + поиск по никнейму без входа:** входи через Steam (никнейм и аватарка подтягиваются автоматически **даже без `STEAM_API_KEY`**) или ищи любого игрока прямо по имени через живой автокомплит.
- **🏅 Официальные ранги Deadlock (`Obscurus` → `Eternus`) + статистика напарников и врагов:** эмблемы рангов игроков и лобби, а также карточки лучших тиммейтов в дуо/пати и самых частых соперников.
- **⚔️ Разбор лайнинга 1v1 / 2v2 (0–9 мин) и Советник контр-закупки:** оценка дуэли на линии по душам/крипам/денаям и автоматическая проверка, купил ли ты антихил (*Healbane / Toxic Bullets*), защиту от контроля (*Debuff Reducer / Unstoppable*) или броню против пика врага.
- **🔴 Live-сканер активного матча (`/live`):** разведка живого лобби прямо во время игры — ранги всех 12 игроков, их профили и герои.
- **🤝 Калькулятор синергий дуо (`/synergies`):** выбор лучших напарников на линию по реальному винрейту связок на ранге Oracle+.
- **🎬 Интерактивный 2D-плеер реплеев (`/replay`):** проигрывание хронологии всех киллов, векторов атак и перевеса по душам по секундам + инспекция локальных `.dem` файлов прямо в браузере (0 нагрузки на сервер).
- **🖼️ Динамические карточки-превью для Discord и Telegram (`next/og`):** при отправке ссылки на любой матч автоматически генерируется `1200×630` карточка с героем, счётом, оценкой коуча и главной ошибкой.
- **🖥️ Windows System Tray аплоадер (`/uploader`):** лёгкое трей-приложение без зависимостей (`OpenLock-Tray.ps1` + `Start-OpenLock-Tray.bat`) с всплывающими уведомлениями после окончания матча.

---

## 🏗️ Архитектура

```mermaid
flowchart LR
    User["Игрок (Браузер / ПК)"] --> Next["OpenLock (Next.js 16 App Router)"]
    User --> Uploader["scripts/uploader.mjs (Read-Only Steam Cache)"]

    Uploader -->|"match_id + metadata/replay salt"| DeadlockAPI["api.deadlock-api.com"]
    Next -->|"Steam OpenID 2.0"| Steam["Steam Community"]
    Next -->|"Hero Stats, Builds, Counters, Items, Match Metadata"| DeadlockAPI
    Next --> Engine["Coach Engine (Oracle+ Benchmarks + Traffic Light)"]
```

### Технологический стек
- **Framework:** Next.js 16 (App Router, Turbopack, SSR + API Routes)
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS v4 + Lucide Icons
- **Data Source:** [`deadlock-api.com`](https://deadlock-api.com) (живая аналитика, метаданные матчей, ассеты предметов, контрпики, билды)
- **Auth:** Native Steam OpenID 2.0 с HMAC-SHA256 подписанными HTTP-only куками

---

## 🚀 Быстрый старт

### 1. Клонирование и запуск локально

```bash
git clone https://github.com/sulinetz/openlock.git
cd openlock
npm install
npm run dev
```

Открой [http://localhost:3000](http://localhost:3000) в браузере.

### 2. Переменные окружения (опционально)

Скопируй `.env.example` в `.env.local`:

```env
# Случайная строка для подписи сессионных кук Steam OpenID
SESSION_SECRET=your-long-random-secret

# Опционально: Steam Web API ключ (https://steamcommunity.com/dev/apikey)
# Подтягивает никнейм и аватарку при входе. Вход через Steam работает и без него.
STEAM_API_KEY=
```

### 3. Бесплатный деплой на Vercel

1. Нажми **Import Project** на [vercel.com/new](https://vercel.com/new) и выбери репозиторий `sulinetz/openlock`.
2. В настройках проекта добавь переменную `SESSION_SECRET` (и при желании `STEAM_API_KEY`).
3. Нажми **Deploy** — готово!

---

## ⚡ Бесплатный локальный аплоадер матчей

Чтобы твои свежие матчи попадали в разбор **через пару минут после игры** (без покупки платных Steam-ботов), в репозиторий встроен открытый скрипт [`scripts/uploader.mjs`](scripts/uploader.mjs):

```bash
node scripts/uploader.mjs
```

- Читает локальный кэш `Steam/appcache/httpcache/` строго в режиме **read-only**.
- Не читает пароли, не инжектится в игру, полностью безопасен для VAC.
- Автоматически отправляет `match_id` + соли в `deadlock-api.com`.

Если Steam установлен в нестандартную папку:
```powershell
$env:STEAM_PATH="D:\Steam"; node scripts/uploader.mjs
```

---

## 📁 Структура проекта

```text
openlock/
├── docs/screenshots/          # Скриншоты интерфейса для README
├── scripts/
│   └── uploader.mjs           # Бесплатный локальный аплоадер матчей (Steam httpcache)
└── src/
    ├── app/
    │   ├── api/               # Steam OpenID, /api/player/[id], /api/match/[id]
    │   ├── builds/            # Все 44 героя + страница билдов и контрпиков
    │   ├── coach/             # Персональный тренер и активные цели
    │   ├── drills/            # Тренировочные задания по ошибкам
    │   ├── highlights/        # Свежие матчи и быстрый разбор по Match ID
    │   ├── match/[matchId]/   # Светофор, главная ошибка, кривая душ, 2D-карта смертей
    │   ├── profile/           # История матчей и прогресс по всем героям
    │   ├── style/             # Стиль игры vs Oracle+
    │   ├── tier-list/         # Живой тир-лист героев (All Ranks / Oracle+)
    │   ├── friends/           # Сравнение с друзьями
    │   ├── teammates/         # LFG-поиск тиммейтов
    │   ├── uploader/          # Страница инструкции по локальному аплоадеру
    │   └── feedback/          # Баги и идеи
    ├── components/            # AppShell, TierListView, HighlightsView, HeroAvatar
    └── lib/
        ├── coach-engine.ts    # Движок разбора матчей и генерации целей
        ├── deadlock-api.ts    # Типизированный клиент deadlock-api.com
        ├── heroes.ts          # Каталог всех 44 героев Deadlock
        └── steam-auth.ts      # Steam OpenID 2.0 + HMAC сессии
```

---

## 📄 Лицензия и дисклеймер

Проект распространяется под лицензией **MIT** — см. файл [LICENSE](LICENSE).

> OpenLock is a community open-source project and is not affiliated with Valve Corporation. Deadlock and Steam are trademarks of Valve Corporation.
