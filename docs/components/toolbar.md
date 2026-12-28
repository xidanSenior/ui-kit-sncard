<script setup lang="ts">
import { SncButton, SncToolbar } from 'ui-kit-sncard'
import { SncIconDownload, SncIconPlus, SncIconRefresh } from 'ui-kit-sncard/icons'

const basicCode = `<SncToolbar aria-label="Панель действий">
  <template #start>
    <SncButton label="Добавить" :icon="SncIconPlus" size="small" />
  </template>
  <template #center>
    <span>Список версий</span>
  </template>
  <template #end>
    <SncButton :icon="SncIconRefresh" severity="secondary" text rounded size="small" aria-label="Обновить" />
    <SncButton label="Экспорт" :icon="SncIconDownload" severity="secondary" outlined size="small" />
  </template>
</SncToolbar>`

const ptSections = [
  { name: 'root', element: 'div[role="toolbar"]', description: 'Корневой контейнер.' },
  { name: 'start', element: 'div', description: 'Левая секция.' },
  { name: 'center', element: 'div', description: 'Центральная секция.' },
  { name: 'end', element: 'div', description: 'Правая секция.' }
]

const cssTokens = [
  {
    name: '--snc-toolbar-border-color',
    defaultValue: 'var(--snc-content-border-color)',
    description: 'Цвет рамки панели инструментов.'
  },
  {
    name: '--snc-toolbar-border-radius',
    defaultValue: 'var(--snc-content-border-radius)',
    description: 'Скругление углов.'
  }
]
</script>

# SncToolbar

Горизонтальная панель инструментов со слотами `#start`, `#center` и `#end`.

## Импорт

```ts
import { SncToolbar } from 'ui-kit-sncard'
```

## Примеры

<Demo title="Панель с кнопками и заголовком" :code="basicCode">
  <SncToolbar aria-label="Панель действий">
    <template #start>
      <SncButton label="Добавить" :icon="SncIconPlus" size="small" />
    </template>
    <template #center>
      <strong>Список версий</strong>
    </template>
    <template #end>
      <SncButton
        :icon="SncIconRefresh"
        severity="secondary"
        text
        rounded
        size="small"
        aria-label="Обновить"
      />
      <SncButton
        label="Экспорт"
        :icon="SncIconDownload"
        severity="secondary"
        outlined
        size="small"
      />
    </template>
  </SncToolbar>
</Demo>

## API

<ApiTable component="SncToolbar" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Корневой контейнер имеет `role="toolbar"`. Передавайте `aria-label` или `aria-labelledby`, если на странице несколько панелей инструментов.
