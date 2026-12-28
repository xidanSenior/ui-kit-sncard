<script setup lang="ts">
import { ref } from 'vue'
import { SncBadge, SncMenubar } from 'ui-kit-sncard'
import { SncIconFileText, SncIconFolder, SncIconHome, SncIconSettings } from 'ui-kit-sncard/icons'

const selected = ref('—')

const items = [
  { label: 'Главная', icon: SncIconHome, command: () => (selected.value = 'Главная') },
  {
    label: 'Проекты',
    icon: SncIconFolder,
    items: [
      { label: 'Активные', icon: SncIconFileText, command: () => (selected.value = 'Активные') },
      {
        label: 'Отчёты',
        items: [
          { label: 'За месяц', command: () => (selected.value = 'За месяц') },
          { label: 'За год', command: () => (selected.value = 'За год') }
        ]
      }
    ]
  },
  { label: 'Настройки', icon: SncIconSettings, command: () => (selected.value = 'Настройки') }
]

const basicCode = `<SncMenubar :model="items">
  <template #start><strong>SNCard</strong></template>
  <template #end><SncBadge value="3" severity="info" /></template>
</SncMenubar>`

const ptSections = [
  { name: 'root', element: 'nav', description: 'Корневая панель навигации.' },
  { name: 'rootList', element: 'ul', description: 'Список пунктов верхнего уровня.' },
  { name: 'submenu', element: 'ul', description: 'Выпадающее подменю.' },
  { name: 'button', element: 'button', description: 'Кнопка-гамбургер в мобильном режиме.' }
]

const cssTokens = [
  { name: '--snc-menubar-background', defaultValue: 'var(--snc-content-background)', description: 'Фон панели.' },
  { name: '--snc-menubar-submenu-shadow', defaultValue: 'var(--snc-overlay-shadow)', description: 'Тень выпадающих подменю.' }
]
</script>

# SncMenubar

Горизонтальная навигационная панель с многоуровневыми выпадающими подменю, слотами `#start` / `#end` и адаптивным мобильным режимом (`breakpoint`).

## Импорт

```ts
import { SncMenubar } from 'ui-kit-sncard'
// или точечно
import SncMenubar from 'ui-kit-sncard/menubar'
```

## Примеры

### Панель с вложенными подменю

<Demo title="Basic" :code="basicCode">
  <div style="width: 100%; display: flex; flex-direction: column; gap: 0.75rem">
    <SncMenubar :model="items">
      <template #start><strong>SNCard</strong></template>
      <template #end><SncBadge value="3" severity="info" /></template>
    </SncMenubar>
    <span style="font-size: 0.875rem; color: var(--snc-text-muted-color)">Выбрано: {{ selected }}</span>
  </div>
</Demo>

## API

<ApiTable component="SncMenubar" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Использует `nav`, `role="menubar"`, `role="menu"`, `aria-haspopup="menu"`, `aria-expanded`.
- Нажатие `Escape` или клик снаружи закрывает открытые подменю и мобильный список.
