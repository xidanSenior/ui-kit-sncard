# Спецификация: UI-kit `ui-kit-sncard` и миграция с PrimeVue

> Живой технический документ (source of truth) для разработки самостоятельной библиотеки компонентов `ui-kit-sncard` и последующего поэтапного перевода `version_control` (и других Vue 3 проектов) с PrimeVue 4.

- **Репозиторий пакета:** `https://github.com/xidanSenior/ui-kit-sncard` (публичный)
- **Имя npm-пакета:** `ui-kit-sncard`
- **Способ доставки:** публикация версий (semver) в package registry + установка через `bun add ui-kit-sncard`
- **Документация:** VitePress с публикацией на GitHub Pages (`https://xidansenior.github.io/ui-kit-sncard/`)
- **Подход к разработке:** независимая разработка и релиз пакета в отдельном проекте; обновление в приложениях-потребителях через обновление версии пакета

---

## 1. Цели и ключевые принципы

1. **Полный отказ от `primevue`, `@primeuix/themes` и `primeicons`** во фронтенде `version_control` и других проектах на Vue 3.
2. **Визуальный перенос 1-в-1** с текущей темы PrimeVue **Aura** (светлая тема по умолчанию), чтобы пользователи не испытали резкого редизайна при миграции.
3. **Закладка под темизацию и Dark Mode с первого дня** через многоуровневую систему CSS-переменных.
4. **Компоненты с нуля на Vue 3 + TypeScript + чистый CSS** — без UI/headless-фреймворков (вроде Reka UI / Radix / PrimeUIX). Точечные не-UI утилиты допускаются **только там, где они реально оправданы**:
   - `@floating-ui/dom` — математика позиционирования выпадашек/поповеров/тултипов (flip, shift, nested scroll);
   - `date-fns` — календарная арифметика и форматирование дат в `SncDatePicker`.
5. **Чистая универсальная библиотека без проектных фич:** доменная логика `version_control` (подсветка активной строки `activeRow`, пресеты `tableOptions`, чанкинг станций и т.п.) **не переносится** внутрь `ui-kit-sncard`, а реализуется в приложении поверх штатных API пакета (`pt`, `rowClass`, слоты, события, глобальная конфигурация).
6. **API максимально совместимый с PrimeVue 4** (с префиксом `Snc*`: `SncButton`, `SncDialog`, `SncDataTable` и т.д.) — чтобы миграция 502 файлов в `version_control` была предсказуемой и безопасной, а оба стека могли сосуществовать в одном файле без конфликтов имён.
7. **Независимость от CSS-фреймворков потребителя:** пакет поставляет собственный скомпилированный CSS в `@layer snc-ui` и работает в любом Vue 3 проекте (с Tailwind 4, Sass или без них).
8. **Собственная SVG-система иконок** внутри пакета на базе Lucide SVG (MIT), без иконочных шрифтов и `primeicons`.

---

## 2. Исходные метрики по `version_control` (база анализа)

Зафиксировано по текущему состоянию `version_control/frontend/src`:

- **Файлы с импортами PrimeVue:** 502 из 1111 файлов (`~45%` кодовой базы).
- **Уникальных модулей/компонентов PrimeVue:** ~65 компонентов, сервисов и директив.
- **Упоминаний иконок `pi-*`:** 131 уникальное имя (из них ~128 реальных иконок, плюс служебные классы вроде `pi-spin`).
- **Используемых CSS-переменных темы `--p-*`:** 59 уникальных переменных.
- **Использований `:pt=` (PassThrough):** 450 мест.
- **Текущая конфигурация PrimeVue (`frontend/src/plugins/primevue/primevue.ts`):**
  - пресет: `Aura` (`@primeuix/themes/aura`), `darkModeSelector: false`;
  - CSS layer: `name: 'primevue'`, `order: 'theme,base,reset,primevue'`;
  - локаль: `frontend/src/lang/ru/primevue/primevue.json`;
  - сервисы: `ConfirmationService`, `ToastService`;
  - директивы: `v-ripple`, `v-tooltip`;
  - компоненты **не** регистрируются глобально (для сохранения малого eager-чанка).

---

## 3. Архитектура репозитория `ui-kit-sncard`

### 3.1. Стек пакета

- **Runtime peer dependency:** `vue >= 3.5.0` (опциональный peer для `SncChart`: `chart.js >= 4.0.0`).
- **Допустимые runtime dependencies:** `@floating-ui/dom`, `date-fns`.
- **Пакетный менеджер:** Bun (`packageManager: "bun@..."`, `bun.lock`).
- **Язык и сборка:** TypeScript (strict), Vite (library mode, ESM, `preserveModules: true` для tree-shaking), `vite-plugin-dts` (генерация `.d.ts`).
- **Тестирование:** Vitest + `@vue/test-utils` + `jsdom`.
- **Качество кода:** ESLint (flat config, `eslint-plugin-vue`, `@vue/eslint-config-typescript`, `@vitest/eslint-plugin`), Prettier, `vue-tsc --noEmit`.
- **Документация:** VitePress + `vue-component-meta` (автоизвлечение Props / Events / Slots / Exposed).

### 3.2. Структура директорий

```text
ui-kit-sncard/
├── .github/
│   └── workflows/
│       ├── ci.yml                # lint, format:check, type-check, test, build, docs:build
│       ├── docs.yml              # деплой VitePress на GitHub Pages при пуше в main
│       └── release.yml           # сборка и публикация в registry по тегу v*
├── src/
│   ├── index.ts                  # общий barrel-экспорт (полностью tree-shakable)
│   ├── styles/
│   │   ├── index.css             # входная точка стилей (слои + токены + базовые стили)
│   │   ├── layers.css            # @layer snc-ui-tokens, snc-ui;
│   │   ├── tokens-primitive.css  # палитра Aura (emerald, slate, red, blue, amber, ...)
│   │   ├── tokens-semantic.css   # семантические токены (light по умолчанию + dark закладка)
│   │   └── animations.css        # transitions (dialog, popover, collapse, ripple, spin)
│   ├── config/
│   │   ├── plugin.ts             # SncUI Vue-плагин (locale, ripple, pt, zIndex, unstyled)
│   │   ├── symbols.ts            # injection keys
│   │   └── types.ts              # SncUIConfig
│   ├── locale/
│   │   ├── types.ts              # SncLocale (1-в-1 ключи с primevue.json)
│   │   ├── ru.ts                 # встроенная русская локаль (по умолчанию)
│   │   └── en.ts                 # базовая английская локаль
│   ├── composables/
│   │   ├── usePassThrough.ts     # лёгкий pt (merge global + local class/style/attrs)
│   │   ├── useZIndex.ts          # управляемый стек z-index для оверлеев
│   │   ├── useEscapeStack.ts     # закрытие по Esc только верхнего активного оверлея
│   │   ├── useFocusTrap.ts       # удержание фокуса и возврат фокуса при закрытии Dialog/Drawer
│   │   ├── useOverlayPosition.ts # обёртка над @floating-ui/dom (flip, shift, offset, autoUpdate)
│   │   ├── useClickOutside.ts    # закрытие поповеров/выпадашек по клику вне
│   │   └── useId.ts              # генерация стабильных aria-id
│   ├── directives/
│   │   ├── tooltip/              # v-snc-tooltip
│   │   └── ripple/               # v-snc-ripple
│   ├── services/
│   │   ├── toast/                # SncToastService, useSncToast, шина событий
│   │   └── confirm/              # SncConfirmService, useSncConfirm, шина событий
│   ├── icons/
│   │   ├── index.ts              # экспорт всех SncIcon* + SncIcon
│   │   ├── SncIcon.vue           # обёртка для кастомных SVG / размеров / спиннера
│   │   └── icons/                # tree-shakable SVG-компоненты (SncIconPlus.vue и др.)
│   └── components/
│       ├── button/
│       │   ├── SncButton.vue
│       │   ├── SncButton.css
│       │   ├── types.ts
│       │   ├── index.ts
│       │   └── SncButton.spec.ts
│       ├── dialog/
│       ├── datatable/
│       └── ...                   # по одной папке на компонент / семейство
├── docs/                         # сайт документации VitePress
│   ├── .vitepress/
│   │   ├── config.ts             # навигация, поиск, base для GitHub Pages
│   │   ├── theme/                # подключение ui-kit-sncard + <Demo> + <ApiTable> + <Playground>
│   │   └── scripts/              # генерация API-метаданных через vue-component-meta
│   ├── index.md
│   ├── guide/                    # установка, конфигурация, локализация, токены, dark mode, pt
│   ├── icons/                    # интерактивный каталог иконок + таблица миграции pi-*
│   └── components/               # по одной странице на каждый компонент
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
└── eslint.config.js
```

### 3.3. Контракт `package.json` и экспорты

```json
{
  "name": "ui-kit-sncard",
  "version": "0.1.0",
  "type": "module",
  "sideEffects": ["**/*.css"],
  "main": "./dist/index.js",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    },
    "./style.css": "./dist/style.css",
    "./tokens.css": "./dist/tokens.css",
    "./icons": {
      "types": "./dist/icons/index.d.ts",
      "import": "./dist/icons/index.js"
    },
    "./*": {
      "types": "./dist/components/*/index.d.ts",
      "import": "./dist/components/*/index.js"
    }
  },
  "files": ["dist", "README.md", "LICENSE"],
  "peerDependencies": {
    "vue": "^3.5.0"
  }
}
```

**Варианты импорта для потребителей (работают оба):**
```ts
// Общий вход (tree-shakable за счёт preserveModules + sideEffects)
import { SncButton, SncDialog, useSncToast } from 'ui-kit-sncard'
import { SncIconPlus, SncIconTrash } from 'ui-kit-sncard/icons'

// Точечный subpath-импорт (аналогично primevue/button)
import SncButton from 'ui-kit-sncard/button'

// Стили — один раз в main.ts приложения
import 'ui-kit-sncard/style.css'
```

---

## 4. Дизайн-система: CSS-токены, слои и темизация

### 4.1. CSS-слои (`@layer`)

Все стили библиотеки оборачиваются в каскадный слой:

```css
@layer snc-ui-tokens, snc-ui;
```

Это гарантирует, что в любом проекте-потребителе (в том числе с Tailwind CSS 4, где утилиты лежат в `@layer utilities` или выше, а также обычные классы приложения без `@layer`) внешние стили **всегда** предсказуемо переопределяют дефолтные стили компонентов без `!important`.

### 4.2. Трёхуровневая система токенов (Aura 1-в-1)

1. **Primitive tokens (`tokens-primitive.css`)** — сырая палитра Aura:
   - шкалы `50..950` для `emerald` (дефолтный primary в Aura), `slate` / `zinc` (`surface`), `red`, `blue`, `green`, `amber`/`yellow`, `purple`, `sky`, `orange`;
   - шкала скруглений (`--snc-radius-xs: 2px`, `sm: 4px`, `md: 6px`, `lg: 8px`, `xl: 12px`, `full: 9999px`);
   - шкала теней (`--snc-shadow-sm`, `md`, `lg`, `overlay`);
   - типографика (`--snc-font-family`, размеры шрифтов, `line-height`);
   - длительности переходов (`--snc-transition-fast: 150ms`, `normal: 200ms`).
2. **Semantic tokens (`tokens-semantic.css`)** — смысловые роли:
   - `--snc-primary-50` .. `--snc-primary-950`, `--snc-primary-color`, `--snc-primary-hover-color`, `--snc-primary-active-color`, `--snc-primary-contrast-color`;
   - `--snc-surface-0` .. `--snc-surface-950`;
   - `--snc-content-background`, `--snc-content-hover-background`, `--snc-content-border-color`, `--snc-content-border-radius`;
   - `--snc-text-color`, `--snc-text-hover-color`, `--snc-text-muted-color`, `--snc-text-hover-muted-color`;
   - `--snc-highlight-background`, `--snc-highlight-color`, `--snc-highlight-focus-background`;
   - `--snc-form-field-background`, `--snc-form-field-border-color`, `--snc-form-field-hover-border-color`, `--snc-form-field-focus-border-color`, `--snc-form-field-invalid-border-color`, `--snc-form-field-color`, `--snc-form-field-placeholder-color`, `--snc-form-field-padding-x`, `--snc-form-field-padding-y`, `--snc-form-field-border-radius`;
   - `--snc-overlay-background`, `--snc-overlay-border-color`, `--snc-overlay-shadow`, `--snc-mask-background`;
   - `--snc-focus-ring-width`, `--snc-focus-ring-color`, `--snc-focus-ring-offset`;
   - `--snc-disabled-opacity`, `--snc-icon-size`.
3. **Component tokens** (внутри CSS каждого компонента) — ссылаются на semantic-токены (`--snc-button-*`, `--snc-dialog-*`, `--snc-datatable-*`, `--snc-popover-*`, `--snc-tag-*`, `--snc-badge-*`, `--snc-floatlabel-*`, `--snc-datepicker-*`, `--snc-toolbar-*` и т.д.).

### 4.3. Закладка под Dark Mode и кастомные темы

- По умолчанию на `:root` активна светлая тема Aura.
- В `tokens-semantic.css` сразу описывается блок тёмной темы под селектором `[data-snc-theme="dark"], .snc-dark` (переопределяет только semantic-токены: инверсия `surface-*`, фонов, бордеров, текста, теней и primary-акцентов).
- Смена фирменного цвета в любом проекте сводится к переопределению `--snc-primary-*` в CSS приложения.

### 4.4. Реестр `--p-*` переменных, используемых в `version_control` (59 шт.)

Все эти переменные должны иметь прямой эквивалент `--snc-*` для бесшовной миграции:

- **Палитра и поверхность:** `--p-primary-50/100/200/500/600`, `--p-primary-color`, `--p-primary-contrast-color`, `--p-primary-hover-color`, `--p-surface-0/50/100/200/600`, `--p-blue-50/300/400/500/700`, `--p-bluegray-400`, `--p-green-600`, `--p-red-400/500/600`, `--p-yellow-300`, `--p-purple-400`.
- **Контент и текст:** `--p-content-background`, `--p-content-border-color`, `--p-content-border-radius`, `--p-content-hover-background`, `--p-text-color`, `--p-text-muted-color`, `--p-highlight-color`, `--p-icon-size`.
- **Компонентные:** `--p-badge-border-radius`, `--p-button-sm-icon-only-width`, `--p-card-background`, `--p-confirmpopup-arrow-left`, `--p-confirmpopup-arrow-offset`, `--p-datatable-border-color`, `--p-datatable-row-toggle-button-size`, `--p-datepicker-dropdown-border-color`, `--p-floatlabel-active-font-size`, `--p-floatlabel-active-font-weight`, `--p-floatlabel-color`, `--p-floatlabel-over-active-top`, `--p-form-field-padding-x`, `--p-inputtext-background`, `--p-inputtext-border-color`, `--p-inputtext-border-radius`, `--p-inputtext-color`, `--p-inputtext-focus-border-color`, `--p-inputtext-invalid-border-color`, `--p-inputtext-padding-x`, `--p-inputtext-padding-y`, `--p-popover-background`, `--p-popover-border-color`, `--p-popover-gutter`, `--p-toolbar-border-color`, `--p-toolbar-border-radius`.

---

## 5. Единые контракты компонентов

### 5.1. Плагин конфигурации `SncUI`

```ts
import { SncUI, SncToastService, SncConfirmService, vSncTooltip, vSncRipple } from 'ui-kit-sncard'

app.use(SncUI, {
  ripple: true,
  locale: { ... }, // опциональное частичное переопределение поверх встроенного ru
  pt: {            // опциональные глобальные PassThrough-переопределения
    dialog: { ... }
  },
  zIndex: {
    modal: 1100,
    overlay: 1000,
    menu: 1000,
    tooltip: 1200
  }
})
```

Плагин **никогда** не регистрирует компоненты глобально.

### 5.2. Лёгкий PassThrough (`pt`)

Каждый компонент принимает проп `pt?: SncPassThrough<SectionKeys>` и использует общий composable `usePassThrough(sectionName, context)`:

- Значением секции может быть:
  - объект `{ class?: ..., style?: ..., 'data-*'?: ..., ...attrs }`;
  - функция `(ctx: { props, state, context }) => PassThroughObject`;
  - строка (трактуется как `class`, для краткости).
- Порядок слияния: базовые атрибуты компонента → глобальный `pt` из `SncUI` → локальный `:pt` компонента (`class` и `style` объединяются, прочие атрибуты переопределяются).
- Имена ключевых секций `pt` сохраняем совместимыми с PrimeVue там, где они критичны (`root`, `header`, `content`, `footer`, `tableContainer`, `table`, `thead`, `tbody`, `bodyRow`, `bodyCell`, `headerCell`, `columnHeaderContent`, `mask`, `pcPaginator` и т.д.).

### 5.3. Единые пропсы и соглашения API

- **Совместимость с PrimeVue 4:**
  - двусторонняя привязка: `v-model` (`modelValue` + `update:modelValue`), для диалогов/дроверов `v-model:visible`, для таблиц `v-model:selection`, `v-model:filters`, `v-model:expandedRows`, `v-model:expandedKeys`, `v-model:first`, `v-model:rows`, `v-model:sortField`, `v-model:sortOrder`;
  - общие пропсы: `size?: 'small' | 'large'`, `severity?: 'secondary' | 'info' | 'success' | 'warn' | 'danger' | 'contrast'`, `variant?: 'outlined' | 'text' | 'filled'`, `outlined?: boolean`, `text?: boolean`, `rounded?: boolean`, `raised?: boolean`, `plain?: boolean`, `invalid?: boolean`, `disabled?: boolean`, `loading?: boolean`, `fluid?: boolean`;
  - списки и опции: `options`, `optionLabel`, `optionValue`, `optionDisabled`, `optionGroupLabel`, `optionGroupChildren`, `filter`, `showClear`, `placeholder`, `emptyMessage`, `emptyFilterMessage`.
- **Управляемость оверлеев:**
  - `useZIndex` назначает возрастающий `z-index` при каждом открытии;
  - `useEscapeStack` гарантирует, что нажатие `Esc` закрывает **только верхний** открытый `SncDialog` / `SncDrawer` / `SncPopover` / dropdown (а не все диалоги сразу);
  - `useFocusTrap` удерживает `Tab` внутри модального окна и возвращает фокус на элемент-триггер после закрытия.
- **Локализация (`SncLocale`):**
  - встроенный `ru` по умолчанию содержит полный набор ключей из `version_control/frontend/src/lang/ru/primevue/primevue.json` (месяцы, дни недели, `firstDayOfWeek: 1`, `dateFormat: 'dd.mm.yy'`, фильтры, кнопки подтверждения, `aria.*`);
  - потребитель может передать частичный объект `locale` в `app.use(SncUI, { locale })`, без зависимости от `vue-i18n`.

---

## 6. Система иконок (`ui-kit-sncard/icons`)

### 6.1. Архитектура

- Базовый набор: **Lucide SVG** (лицензия MIT, единый стиль `viewBox="0 0 24 24"`, `stroke="currentColor"`, `fill="none"`, `stroke-linecap="round"`, `stroke-linejoin="round"`).
- Каждая иконка экспортируется как отдельный функциональный/лёгкий Vue-компонент (`SncIconPlus`, `SncIconTrash`, `SncIconChevronDown`, ...) — в бандл потребителя попадают только импортированные иконки.
- Универсальная обёртка `<SncIcon>` поддерживает пропсы: `icon?: Component`, `size?: number | string` (по умолчанию `1em`), `strokeWidth?: number` (по умолчанию `2`), `spin?: boolean`.
- В компонентах (`SncButton`, `SncTag`, `SncMessage`, `SncMenu`, `SncSplitButton`, `SncInputIcon`):
  - проп `icon?: Component` принимает компонент иконки (`:icon="SncIconPlus"`);
  - всегда доступен именованный слот `#icon` для произвольной разметки/кастомного SVG;
  - служебные иконки (крестик закрытия, шеврон, сортировка, галочка, спиннер, календарь) импортируются внутри самого компонента напрямую.

### 6.2. Чеклист всех `pi-*` из `version_control` для таблицы маппинга (131 шт.)

> Служебные/ошибочные токены (`pi-spin`, `pi-name`, `pi-reference`) отфильтровываются отдельно (`pi-spin` → проп `spin` на `<SncIcon>` / анимация `.snc-icon-spin`). Остальные ~128 иконок должны войти в первый релиз `ui-kit-sncard/icons` + таблицу миграции в документации:

`pi-address-book`, `pi-angle-double-down`, `pi-angle-double-up`, `pi-angle-down`, `pi-angle-left`, `pi-angle-right`, `pi-angle-up`, `pi-arrow-down`, `pi-arrow-left`, `pi-arrow-right`, `pi-arrow-right-arrow-left`, `pi-arrows-alt`, `pi-arrow-up`, `pi-ban`, `pi-bars`, `pi-bell`, `pi-book`, `pi-bookmark`, `pi-box`, `pi-briefcase`, `pi-calendar-clock`, `pi-cart-plus`, `pi-chart-pie`, `pi-check`, `pi-check-circle`, `pi-check-square`, `pi-chevron-down`, `pi-chevron-right`, `pi-chevron-up`, `pi-clipboard`, `pi-clock`, `pi-clone`, `pi-cloud`, `pi-cloud-download`, `pi-cloud-upload`, `pi-code`, `pi-cog`, `pi-comments`, `pi-copy`, `pi-database`, `pi-desktop`, `pi-directions`, `pi-directions-alt`, `pi-download`, `pi-ellipsis-v`, `pi-envelope`, `pi-eraser`, `pi-exclamation-circle`, `pi-exclamation-triangle`, `pi-external-link`, `pi-eye`, `pi-eye-slash`, `pi-file`, `pi-file-arrow-up`, `pi-file-check`, `pi-file-edit`, `pi-file-excel`, `pi-file-export`, `pi-file-import`, `pi-file-pdf`, `pi-file-plus`, `pi-flag`, `pi-folder`, `pi-folder-open`, `pi-gauge`, `pi-globe`, `pi-hammer`, `pi-hashtag`, `pi-headphones`, `pi-history`, `pi-home`, `pi-image`, `pi-images`, `pi-inbox`, `pi-info-circle`, `pi-key`, `pi-link`, `pi-list`, `pi-list-check`, `pi-lock`, `pi-lock-open`, `pi-map-marker`, `pi-maps`, `pi-megaphone`, `pi-minus`, `pi-minus-circle`, `pi-mobile`, `pi-pencil`, `pi-pen-to-square`, `pi-phone`, `pi-plus`, `pi-plus-circle`, `pi-power-off`, `pi-print`, `pi-question-circle`, `pi-receipt`, `pi-refresh`, `pi-replay`, `pi-save`, `pi-search`, `pi-search-minus`, `pi-search-plus`, `pi-send`, `pi-shop`, `pi-sign-out`, `pi-sitemap`, `pi-sliders-h`, `pi-sort-numeric-down`, `pi-spinner`, `pi-stop`, `pi-sync`, `pi-table`, `pi-tags`, `pi-th-large`, `pi-times`, `pi-times-circle`, `pi-trash`, `pi-undo`, `pi-upload`, `pi-user`, `pi-user-edit`, `pi-user-plus`, `pi-users`, `pi-verified`, `pi-wave-pulse`, `pi-window-maximize`, `pi-window-minimize`, `pi-wrench`.

---

## 7. Полный каталог компонентов по волнам реализации

Все компоненты, используемые в `version_control`, разбиты на 8 последовательных волн — от фундамента к сложным виджетам. В скобках указано число файлов в `version_control`, где компонент используется (для понимания приоритета и охвата).

### Wave 0 — Фундамент и инфраструктура (`v0.1.0`)
- Инициализация репозитория (`package.json`, TypeScript, Vite lib build с `preserveModules`, `vite-plugin-dts`, ESLint, Prettier, Vitest).
- CSS-слои, токены Aura (`primitive` + `semantic` + закладка `dark`), базовые анимации.
- Плагин `SncUI`, встроенные локали (`ru` по умолчанию + `en`), `FilterMatchMode` enum/константы, базовые типы `SncMenuItem`, `SncTreeNode`.
- Базовые composables: `usePassThrough`, `useZIndex`, `useEscapeStack`, `useFocusTrap`, `useOverlayPosition` (`@floating-ui/dom`), `useClickOutside`, `useId`.
- Подмодуль `ui-kit-sncard/icons` (`SncIcon` + базовый и полный набор SVG из Lucide).
- Каркас документации VitePress (`<Demo>`, `<Playground>`, автогенератор API-таблиц `vue-component-meta`) + GitHub Actions (`ci.yml`, `docs.yml`, `release.yml`).

### Wave 1 — Базовые примитивы и отображение (`v0.2.0`)
- `SncButton` (248) — `label`, `icon`, `iconPos`, `severity`, `variant`/`outlined`/`text`, `rounded`, `raised`, `size`, `loading`, `badge`, `as`, `link`, `fluid`, `pt`.
- `SncButtonGroup` (3)
- `SncTag` (60) — `value`, `severity`, `rounded`, `icon`, `pt`.
- `SncBadge` (6) — `value`, `severity`, `size`, `pt`.
- `SncAvatar` (3) — `label`, `icon`, `image`, `size`, `shape`, `pt`.
- `SncDivider` (25) — `layout` (`horizontal` | `vertical`), `type` (`solid` | `dashed` | `dotted`), `align`, `pt`.
- `SncCard` (69) — слоты `#header`, `#title`, `#subtitle`, `#content`, `#footer`, `pt`.
- `SncPanel` (29) — `header`, `toggleable`, `collapsed`, слоты `#header`, `#icons`, `#footer`, `pt`.
- `SncFieldset` (14) — `legend`, `toggleable`, `collapsed`, `pt`.
- `SncToolbar` (4) — слоты `#start`, `#center`, `#end`, `pt`.
- `SncProgressSpinner` (59) — `strokeWidth`, `fill`, `animationDuration`, `pt`.
- `SncProgressBar` (6) — `value`, `mode` (`determinate` | `indeterminate`), `showValue`, `pt`.
- `SncSkeleton` (11) — `shape`, `size`, `width`, `height`, `borderRadius`, `animation`, `pt`.
- `SncMessage` (36) и `SncInlineMessage` (3 — алиас/компактный режим `SncMessage`) — `severity`, `closable`, `life`, `icon`, `size`, `variant`, `pt`.

### Wave 2 — Директивы и оверлейные компоненты (`v0.3.0`)
- `v-snc-tooltip` (14) — на `@floating-ui/dom`, позиции `top`/`bottom`/`left`/`right`, задержка, `disabled`, модификаторы.
- `v-snc-ripple` (3) — лёгкий CSS/JS ripple-эффект, отключаемый через `SncUI` config.
- `SncToast` (7) + `SncToastService` (18) + `useSncToast()` (117) — `add`, `remove`, `removeGroup`, `removeAllGroups`, `position`, `group`, `life`, `closable`, `severity`, `summary`, `detail`, кастомный `#message` слот.
- `SncDialog` (110) — `v-model:visible`, `modal`, `header`, `closable`, `dismissableMask`, `closeOnEscape`, `draggable`, `maximizable`, `position`, `blockScroll`, `appendTo`, `Teleport`, стек `Esc` и focus-trap, слоты `#header`, `#default`, `#footer`, `#container`, `pt`.
- `SncConfirmDialog` (26) + `SncConfirmPopup` (1) + `SncConfirmService` (12) + `useSncConfirm()` (67) — `require({ target, group, header, message, icon, acceptProps, rejectProps, accept, reject })`.
- `SncDrawer` (3) — `v-model:visible`, `position` (`left` | `right` | `top` | `bottom` | `full`), `modal`, `header`, `closable`, `pt`.
- `SncPopover` (21) — `toggle(event, target)`, `show`, `hide`, позиционирование на `@floating-ui/dom`, стрелка, `dismissable`, `pt`.

### Wave 3 — Базовые поля ввода и обёртки форм (`v0.4.0`)
- `SncInputText` (77) — `v-model`, `size`, `variant`, `invalid`, `fluid`, `pt`.
- `SncTextarea` (32) — `v-model`, `autoResize`, `size`, `variant`, `invalid`, `fluid`, `pt`.
- `SncInputNumber` (37) — `v-model`, `min`, `max`, `step`, `minFractionDigits`, `maxFractionDigits`, `useGrouping`, `locale`, `prefix`, `suffix`, `mode` (`decimal` | `currency`), `showButtons`, `buttonLayout`, `invalid`, `fluid`, `pt`.
- `SncPassword` (4) — `v-model`, `toggleMask`, `feedback`, `promptLabel`, `weakLabel`, `mediumLabel`, `strongLabel`, `invalid`, `fluid`, `pt`.
- `SncInputMask` (2) — `v-model`, `mask`, `slotChar`, `autoClear`, `unmask`, `invalid`, `fluid`, `pt`.
- `SncCheckbox` (23) — `v-model` (boolean или array), `binary`, `value`, `indeterminate`, `invalid`, `size`, `pt`.
- `SncRadioButton` (5) — `v-model`, `value`, `name`, `invalid`, `size`, `pt`.
- `SncToggleSwitch` (15) — `v-model`, `trueValue`, `falseValue`, `invalid`, `pt`.
- `SncToggleButton` (1) — `v-model`, `onLabel`, `offLabel`, `onIcon`, `offIcon`, `invalid`, `size`, `pt`.
- `SncSelectButton` (8) — `v-model`, `options`, `optionLabel`, `optionValue`, `optionDisabled`, `multiple`, `allowEmpty`, `size`, `invalid`, `pt`.
- `SncFloatLabel` (47) — `variant` (`over` | `in` | `on`), корректная работа с `SncInputText`, `SncSelect`, `SncMultiSelect`, `SncDatePicker`, `SncInputNumber`, `SncTextarea`, `SncAutoComplete`.
- `SncIconField` (7) + `SncInputIcon` (7)
- `SncInputGroup` (4) + `SncInputGroupAddon` (3)

### Wave 4 — Сложные поля выбора, календарь и загрузка файлов (`v0.5.0`)
- `SncListbox` (2) — `v-model`, `options`, `multiple`, `checkmark`, `filter`, `optionGroupLabel`, клавиатурная навигация, `pt`.
- `SncSelect` (70) — `v-model`, `options`, `optionLabel`, `optionValue`, `optionDisabled`, `optionGroupLabel`, `filter`, `filterFields`, `showClear`, `editable`, `loading`, `virtualScrollerOptions` (опционально), слоты `#value`, `#option`, `#optiongroup`, `#header`, `#footer`, `#empty`, `pt`.
- `SncMultiSelect` (15) — всё из `SncSelect` + `display` (`comma` | `chip`), `maxSelectedLabels`, `selectedItemsLabel`, `selectAll`, `showToggleAll`, `pt`.
- `SncAutoComplete` (5) — `v-model`, `suggestions`, `@complete`, `dropdown`, `multiple`, `forceSelection`, `delay`, `minLength`, `optionLabel`, `pt`.
- `SncDatePicker` (13) — на `date-fns`: `v-model` (`Date | Date[] | null`), `selectionMode` (`single` | `multiple` | `range`), `dateFormat`, `showTime`, `hourFormat`, `showSeconds`, `timeOnly`, `view` (`date` | `month` | `year`), `minDate`, `maxDate`, `disabledDates`, `showIcon`, `showButtonBar`, `inline`, `manualInput`, `numberOfMonths`, локаль из `SncUI`, `pt`.
- `SncFileUpload` (10) — `mode` (`basic` | `advanced`), `customUpload`, `auto`, `multiple`, `accept`, `maxFileSize`, `fileLimit`, drag-and-drop, `@select`, `@uploader`, `@remove`, слоты `#header`, `#content`, `#empty`, `pt`.

### Wave 5 — Навигация, табы, шаги и меню (`v0.6.0`)
- `SncTabs` (11) + `SncTabList` (9) + `SncTab` (9) + `SncTabPanels` (11) + `SncTabPanel` (11) — `v-model:value`, `scrollable`, `lazy`, клавиатура (стрелки/Home/End), `pt`.
- `SncTabMenu` (4) — `model: SncMenuItem[]`, `activeIndex`, слот `#item`, `pt`.
- `SncAccordion` (7) + `SncAccordionPanel` (6) + `SncAccordionHeader` (6) + `SncAccordionContent` (6) (плюс совместимость/замена устаревшего `AccordionTab` (1)) — `v-model:value`, `multiple`, `pt`.
- `SncStepper` (4) + `SncStepList` (2) + `SncStep` (2) + `SncStepPanels` (4) + `SncStepPanel` (4) — `v-model:value`, `linear`, `pt`.
- `SncMenu` (18) — `model: SncMenuItem[]`, `popup`, `toggle`/`show`/`hide`, группы/разделители, слот `#item`, `pt`.
- `SncMenubar` (1) — горизонтальное меню с вложенными подменю и мобильным режимом, `pt`.
- `SncBreadcrumb` (1) — `home`, `model: SncMenuItem[]`, слот `#item`, `#separator`, `pt`.
- `SncSplitButton` (2) — основная кнопка + выпадающее `SncMenu`, `severity`, `size`, `pt`.
- `SncPaginator` (1) — `first`, `rows`, `totalRecords`, `rowsPerPageOptions`, `template`, `currentPageReportTemplate`, `@page`, `pt`.

### Wave 6 — Деревья и таблицы (`v0.7.0` — ключевой сложный блок)
- `SncTree` (11) — `value: SncTreeNode[]`, `selectionMode` (`single` | `multiple` | `checkbox`), `v-model:selectionKeys`, `v-model:expandedKeys`, `filter`, `filterMode` (`lenient` | `strict`), `filterBy`, `loading`, слоты `#default`, `#togglericon`, `@node-select`/`unselect`/`expand`/`collapse`, `pt`.
- `SncTreeSelect` (3) — поле ввода + оверлей с `SncTree`, `display` (`comma` | `chip`), `selectionMode`, `showClear`, `pt`.
- `SncColumn` (92), `SncColumnGroup` (8), `SncRow` (8) — декларативное описание колонок и сгруппированных шапок/футеров для `SncDataTable` и `SncTreeTable`.
- `SncDataTable` (90) — `value`, `dataKey`, `loading`, `scrollable`, `scrollHeight`, `stripedRows`, `showGridlines`, `size`, `paginator`, `rows`, `first`, `totalRecords`, `rowsPerPageOptions`, `lazy`, `sortField`, `sortOrder`, `multiSortMeta`, `removableSort`, `v-model:filters` + `FilterMatchMode` (`CONTAINS`, `EQUALS`, `IN`, `STARTS_WITH`, `ENDS_WITH`, `LT`, `LTE`, `GT`, `GTE`, `DATE_IS`, ...), `globalFilterFields`, `selectionMode` (`single` | `multiple`), `v-model:selection`, `v-model:expandedRows`, `rowGroupMode="subheader"` + `groupRowsBy` + `#groupheader`/`#groupfooter`, `rowClass`, `rowStyle`, `@row-click`, `@page`, `@sort`, `@filter`, слоты `#header`, `#footer`, `#empty`, `#loading`, `#expansion`, `pt`.
- `SncTreeTable` (11) — `value: SncTreeNode[]`, `v-model:expandedKeys`, `v-model:selectionKeys`, `selectionMode`, `scrollable`, `scrollHeight`, `paginator`, `lazy`, `sortField`, `sortOrder`, `filters`, `rowHover`, `size`, `showGridlines`, `rowClass`, `@node-expand`/`collapse`/`select`/`unselect`, слоты `#header`, `#footer`, `#empty`, `pt`.
- `SncDataView` (1) — `value`, `layout` (`list` | `grid`), `paginator`, `rows`, слоты `#list`, `#grid`, `#header`, `#empty`, `pt`.

### Wave 7 — Редкие и специализированные компоненты (`v0.8.0`)
- `SncCarousel` (1) — `value`, `numVisible`, `numScroll`, `circular`, `autoplayInterval`, `responsiveOptions`, `#item`, `pt`.
- `SncKnob` (1) — `v-model`, `min`, `max`, `step`, `size`, `strokeWidth`, `valueColor`, `rangeColor`, `valueTemplate`, `readonly`, SVG-рендер, `pt`.
- `SncChart` (5) — тонкая обёртка над `chart.js` (`peerDependencies` с `optional: true`, чтобы проекты без графиков не тащили `chart.js`): `type`, `data`, `options`, `plugins`, `width`, `height`, expose `getChart()`/`refresh()`, `pt`.

---

## 8. Документация на VitePress (формат «как в PrimeVue»)

### 8.1. Структура сайта

- **Главная страница:** обзор `ui-kit-sncard`, быстрая установка, ключевые преимущества, ссылка на каталог компонентов.
- **Раздел «Руководство» (`/guide/`):**
  - Установка (`bun add ui-kit-sncard`) и подключение стилей;
  - Конфигурация плагина `SncUI`, сервисов и директив;
  - Дизайн-токены, кастомизация цветов и Dark Mode;
  - PassThrough (`pt`) — гайд с примерами;
  - Локализация (`SncLocale`);
  - Гайд миграции с PrimeVue 4.
- **Раздел «Иконки» (`/icons/`):**
  - Интерактивный поиск по всем иконкам с кликом «Скопировать импорт»;
  - Таблица соответствия `primeicons` (`pi-*`) → `SncIcon*`.
- **Раздел «Компоненты» (`/components/`):** сгруппирован в сайдбаре по категориям (как в PrimeVue): *Form, Button, Data, Panel, Overlay, File, Menu, Chart, Messages, Media, Misc, Directives*.

### 8.2. Обязательный шаблон страницы каждого компонента

Каждая страница компонента в `docs/components/<name>.md` строится по единому стандарту:

1. **Заголовок и краткое описание** + блок импорта (`import { SncButton } from 'ui-kit-sncard'`).
2. **Интерактивный `<SncPlayground>`** — панель живого переключения основных пропсов (например, `severity`, `size`, `outlined`, `disabled`, `loading`) с моментальным предпросмотром и сгенерированным кодом.
3. **Разделы с живыми примерами через `<Demo>`** (Basic, Variants, Sizes, States, Icons, Slots, Custom `pt`, Edge-cases):
   - живой рендер реального компонента;
   - кнопки «Показать/скрыть код» и «Скопировать код»;
   - переключатель Light / Dark превью прямо в шапке демки (проверка закладки под тёмную тему).
4. **Секция API (автогенерируется из TypeScript через `vue-component-meta`)** во вкладках:
   - **Props** (имя, тип, значение по умолчанию, описание);
   - **Events** (имя, payload, описание);
   - **Slots** (имя, slot props, описание);
   - **Exposed** (методы вроде `toggle`, `show`, `hide`, `focus`);
   - **PassThrough (`pt`)** (список секций и DOM-элементов);
   - **CSS Tokens** (локальные `--snc-<component>-*` переменные).
5. **Accessibility:** роли ARIA и таблица клавиатурных сокращений.

### 8.3. Деплой на GitHub Pages

- В `docs/.vitepress/config.ts` задаётся `base: '/ui-kit-sncard/'`.
- Workflow `.github/workflows/docs.yml` запускается на push в `main`, собирает `bun run docs:build` и публикует `docs/.vitepress/dist` через официальные `actions/upload-pages-artifact` + `actions/deploy-pages`.

---

## 9. Стандарты качества и Definition of Done для компонента

Компонент считается готовым к релизу только при выполнении всех пунктов:

1. **Реализация:** строгий TypeScript (без `any`), корректный `defineOptions({ name: 'Snc...' })`, поддержка `pt`, `@layer snc-ui` стили на токенах `--snc-*` (визуально 1-в-1 с PrimeVue Aura + корректный вид в `.snc-dark`).
2. **Доступность:** ARIA-атрибуты, клавиатурная навигация, focus-visible состояния.
3. **Тесты (`*.spec.ts` на Vitest + `@vue/test-utils`):**
   - рендер базового и всех вариантов (`severity`, `size`, `disabled`, `invalid`, `loading`);
   - двусторонняя привязка `v-model` и все emit-события;
   - работа слотов и `pt`;
   - клавиатура, `Esc` и edge-cases (пустые данные, `null`/`undefined`).
4. **Документация:** оформлена страница `docs/components/<name>.md` по шаблону из раздела 8.2, прогнана генерация API-таблиц, `docs:build` зелёный.
5. **Проверки CI:** `bun run lint`, `bun run format:check`, `bun run type-check`, `bun run test`, `bun run build`, `bun run docs:build` — все зелёные с 0 предупреждений.

---

## 10. Стратегия публикации и миграции `version_control`

### 10.1. Публикация пакета `ui-kit-sncard`

- Версионирование по semver:
  - `0.1.0` .. `0.8.0` — выпуск волн компонентов (Wave 0..7);
  - `1.0.0` — полный паритет по всем компонентам и стабильный API после обкатки в `version_control`.
- Публикация через `.github/workflows/release.yml` по git-тегу `v*` в выбранный registry (npm / GitHub Packages / корпоративный registry — настраивается через `publishConfig.registry` и токен в секретах репозитория).
- В `version_control/frontend/package.json` пакет ставится и обновляется штатно: `bun add ui-kit-sncard@<version>` / `bun update ui-kit-sncard`.

### 10.2. Поэтапная миграция `version_control`

1. **Подключение рядом с PrimeVue:** ставим `ui-kit-sncard`, подключаем `import 'ui-kit-sncard/style.css'`, `SncUI`, `SncToastService`, `SncConfirmService`, `v-snc-tooltip`, `v-snc-ripple`. На этом этапе оба UI-стека работают параллельно без конфликтов (префикс `Snc*` + отдельный CSS-слой `@layer snc-ui`).
2. **Миграция по волнам (снизу вверх):**
   - простые примитивы (`Button`, `Tag`, `Card`, `Panel`, `Divider`, `Spinner`, `Message`, иконки `pi-*` → `SncIcon*`);
   - формы и поля ввода (`InputText`, `Textarea`, `InputNumber`, `Checkbox`, `ToggleSwitch`, `Select`, `MultiSelect`, `DatePicker`, `FloatLabel`);
   - оверлеи и сервисы (`Dialog`, `ConfirmDialog`, `Toast`, `Popover`, `Drawer`, `Tooltip`);
   - навигация (`Tabs`, `Accordion`, `Menu`, `Stepper`, `Paginator`);
   - таблицы и деревья (`DataTable`, `TreeTable`, `Tree`, `TreeSelect`) — с переносом `version_control`-специфичных обёрток (`activeRow`, `tableOptions`, `dialogsNotDraggable`) поверх штатных `pt`/`rowClass`/событий `SncDataTable` и `SncDialog`;
   - редкие виджеты (`Carousel`, `Knob`, `Chart`, `DataView`).
3. **Замена CSS-переменных:** `--p-*` → `--snc-*` в шаблонах и `main.sass`, удаление кастомных `.p-*` селекторов и патчей `plugins/primevue/`.
4. **Финальная очистка:** удаление `primevue`, `@primeuix/themes`, `primeicons` из `package.json`, регенерация `bun.lock`, полный прогон `type-check`, `lint:ci`, `test`, `build`, `bun audit`.

---

## 11. Чеклист старта нового проекта `ui-kit-sncard`

Когда будешь готов приступить к реализации:

1. Клонировать пустой репозиторий в отдельную рабочую папку (например, `C:\Users\dev25\WebstormProjects\ui-kit-sncard`).
2. Скопировать этот файл спецификации в новый репозиторий (например, в `SPEC.md` или `docs/SPEC.md`).
3. Настроить в GitHub репозитории:
   - **Settings → Pages → Source:** `GitHub Actions` (для автодеплоя VitePress);
   - **Settings → Secrets and variables → Actions:** токен публикации в выбранный registry (`NPM_TOKEN` или аналогичный).
4. Открыть проект `ui-kit-sncard` в отдельной сессии и начать с **Wave 0** (каркас пакета + дизайн-токены Aura + базовые composables + иконки + VitePress + CI/GitHub Pages).
