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

// Подмодуль SVG-иконок
import { SncIcon, SncIconPlus, SncIconTrash } from 'ui-kit-sncard/icons'

// Только дизайн-токены (без стилей компонентов)
import 'ui-kit-sncard/tokens.css'
```
