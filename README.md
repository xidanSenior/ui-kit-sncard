# ui-kit-sncard

Библиотека UI-компонентов на Vue 3 + TypeScript + чистый CSS с дизайн-токенами **Aura**, закладкой под **Dark Mode**, встроенной RU-локализацией и собственной tree-shakable системой SVG-иконок на базе Lucide.

- **Документация:** https://xidansenior.github.io/ui-kit-sncard/
- **Репозиторий:** https://github.com/xidanSenior/ui-kit-sncard

## Установка

```bash
bun add ui-kit-sncard
```

## Быстрый старт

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

Использование иконок:

```vue
<script setup lang="ts">
import { SncIcon, SncIconPlus } from 'ui-kit-sncard/icons'
</script>

<template>
  <SncIcon :icon="SncIconPlus" />
</template>
```

## Скрипты разработки

```bash
bun run type-check   # Проверка типов vue-tsc
bun run lint         # Проверка ESLint
bun run format:check # Проверка форматирования Prettier
bun run test         # Unit-тесты Vitest
bun run build        # Сборка библиотеки (ESM + .d.ts + style.css + tokens.css)
bun run docs:dev     # Локальный запуск документации VitePress
bun run docs:build   # Сборка документации VitePress
```

## Лицензия

MIT
