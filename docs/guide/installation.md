# Установка

## Требования

- **Vue:** `>= 3.5.0`
- **Пакетный менеджер:** Bun / npm / pnpm

## Установка пакета

```bash
bun add ui-kit-sncard
```

## Подключение в приложении

Подключите плагин `SncUI` и таблицу стилей один раз в `main.ts`:

```ts
import { createApp } from 'vue'
import { SncUI } from 'ui-kit-sncard'
import 'ui-kit-sncard/style.css'
import App from './App.vue'

const app = createApp(App)

app.use(SncUI, {
  ripple: true
})

app.mount('#app')
```

> [!TIP]
> Плагин `SncUI` **не регистрирует** компоненты глобально, чтобы сохранять минимальный размер начального чанка и полный tree-shaking.

## Варианты импорта

```ts
// Общий barrel-вход (полностью tree-shakable)
import { SncUI, FilterMatchMode, usePassThrough } from 'ui-kit-sncard'

// Точечный импорт отдельных компонентов и модулей
import SncButton from 'ui-kit-sncard/button'
import { enLocale, ruLocale } from 'ui-kit-sncard/locale'
import { SncToastService, useSncToast } from 'ui-kit-sncard/services'
import { vSncTooltip, vSncRipple } from 'ui-kit-sncard/directives'
import { useOverlayPosition, useZIndex } from 'ui-kit-sncard/composables'

// Подмодуль SVG-иконок
import { SncIcon, SncIconPlus, SncIconTrash } from 'ui-kit-sncard/icons'

// Только дизайн-токены (без стилей компонентов)
import 'ui-kit-sncard/tokens.css'
```

## Покомпонентное подключение стилей

По умолчанию `import 'ui-kit-sncard/style.css'` подключает минифицированный бандл всех стилей библиотеки. Если нужно минимизировать CSS и подключать стили только используемых компонентов, подключите базовый слой (`base.css`) и нужные компоненты:

```ts
// Базовый слой: @layer snc-ui, дизайн-токены Aura, анимации и стили SncIcon
import 'ui-kit-sncard/base.css'

// Стили отдельных компонентов и директив
import 'ui-kit-sncard/button/style.css'
import 'ui-kit-sncard/dialog/style.css'
import 'ui-kit-sncard/tooltip.css'
import 'ui-kit-sncard/icons/style.css'
```

> [!NOTE]
> У составных субкомпонентов нет отдельного CSS-файла — их стили входят в родительский компонент:
> - `SncAccordionPanel`, `SncAccordionHeader`, `SncAccordionContent`, `SncAccordionTab` → `ui-kit-sncard/accordion/style.css`
> - `SncTabList`, `SncTab`, `SncTabPanels`, `SncTabPanel` → `ui-kit-sncard/tabs/style.css`
> - `SncStepList`, `SncStep`, `SncStepPanels`, `SncStepPanel` → `ui-kit-sncard/stepper/style.css`
> - `SncInlineMessage` → `ui-kit-sncard/message/style.css`
> - `SncColumn`, `SncColumnGroup`, `SncRow` — декларативные компоненты без собственных стилей (используют `ui-kit-sncard/datatable/style.css` или `ui-kit-sncard/treetable/style.css`).
