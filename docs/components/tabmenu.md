<script setup lang="ts">
import { ref } from 'vue'
import { SncTabMenu } from 'ui-kit-sncard'
import { SncIconFileText, SncIconHome, SncIconSettings, SncIconUsers } from 'ui-kit-sncard/icons'

const activeIndex = ref(0)

const items = [
  { label: 'Обзор', icon: SncIconHome },
  { label: 'Документы', icon: SncIconFileText },
  { label: 'Пользователи', icon: SncIconUsers },
  { label: 'Настройки', icon: SncIconSettings, disabled: true }
]

const basicCode = `<SncTabMenu v-model:active-index="activeIndex" :model="items" />`

const ptSections = [
  { name: 'root', element: 'nav', description: 'Корневой элемент навигации.' },
  { name: 'tablist', element: 'ul', description: 'Список пунктов меню.' },
  { name: 'item', element: 'li', description: 'Отдельный пункт.' },
  { name: 'activeBar', element: 'li', description: 'Активная нижняя полоса.' }
]

const cssTokens = [
  { name: '--snc-tabmenu-item-active-color', defaultValue: 'var(--snc-primary-color)', description: 'Цвет активного пункта.' },
  { name: '--snc-tabmenu-active-bar-background', defaultValue: 'var(--snc-primary-color)', description: 'Цвет индикатора активного пункта.' }
]
</script>

# SncTabMenu

Горизонтальное навигационное меню вкладок на базе `SncMenuItem[]` с двусторонней привязкой `v-model:activeIndex` и кастомным слотом `#item`.

## Импорт

```ts
import { SncTabMenu } from 'ui-kit-sncard'
// или точечно
import SncTabMenu from 'ui-kit-sncard/tabmenu'
```

## Примеры

### Базовое использование

<Demo title="Basic" :code="basicCode">
  <div style="width: 100%">
    <SncTabMenu v-model:active-index="activeIndex" :model="items" />
    <p style="margin-top: 0.75rem; color: var(--snc-text-muted-color)">Активный индекс: {{ activeIndex }}</p>
  </div>
</Demo>

## API

<ApiTable component="SncTabMenu" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Использует `nav` и `role="menubar"` с пунктами `role="menuitem"` и `aria-current="page"`.
- Клавиатура: `ArrowLeft` / `ArrowRight` / `Home` / `End`.
