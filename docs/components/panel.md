<script setup lang="ts">
import { SncButton, SncPanel } from 'ui-kit-sncard'
import { SncIconSettings } from 'ui-kit-sncard/icons'

const playgroundControls = [
  { name: 'header', label: 'Заголовок (header)', type: 'text' as const, default: 'Заголовок панели' },
  { name: 'toggleable', label: 'toggleable', type: 'boolean' as const, default: true },
  { name: 'collapsed', label: 'collapsed', type: 'boolean' as const, default: false }
]

const basicCode = `<SncPanel header="Параметры синхронизации" toggleable>
  <template #icons>
    <SncButton :icon="SncIconSettings" text rounded size="small" aria-label="Настройки" />
  </template>
  <p>Основное содержимое сворачиваемой панели.</p>
  <template #footer>
    <small style="color: var(--snc-text-muted-color)">Обновлено только что</small>
  </template>
</SncPanel>`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер панели.' },
  { name: 'header', element: 'div', description: 'Шапка панели.' },
  { name: 'title', element: 'span', description: 'Текст заголовка.' },
  { name: 'headerActions', element: 'div', description: 'Контейнер иконок и кнопки сворачивания.' },
  { name: 'toggleButton', element: 'button', description: 'Кнопка сворачивания.' },
  { name: 'contentContainer', element: 'div[role="region"]', description: 'Сворачиваемая область.' },
  { name: 'content', element: 'div', description: 'Тело панели.' },
  { name: 'footer', element: 'div', description: 'Подвал панели.' }
]

const cssTokens = [
  {
    name: '--snc-panel-border-color',
    defaultValue: 'var(--snc-content-border-color)',
    description: 'Цвет рамки панели.'
  },
  {
    name: '--snc-panel-header-padding',
    defaultValue: '1.125rem',
    description: 'Отступы шапки панели.'
  }
]
</script>

# SncPanel

Контейнер с заголовком, опциональным сворачиванием (`toggleable`, `v-model:collapsed`), слотами `#header`, `#icons`, `#togglericon` и `#footer`.

## Импорт

```ts
import { SncPanel } from 'ui-kit-sncard'
```

## Интерактивный Playground

<SncPlayground component-name="SncPanel" :controls="playgroundControls" slot-content="Содержимое панели">
  <template #default="{ values }">
    <SncPanel
      :header="String(values.header)"
      :toggleable="Boolean(values.toggleable)"
      :collapsed="Boolean(values.collapsed)"
    >
      Содержимое панели. Нажмите кнопку справа в шапке, чтобы свернуть или развернуть блок.
    </SncPanel>
  </template>
</SncPlayground>

## Примеры

<Demo title="Сворачиваемая панель с #icons и #footer" :code="basicCode">
  <SncPanel header="Параметры синхронизации" toggleable>
    <template #icons>
      <SncButton :icon="SncIconSettings" text rounded size="small" aria-label="Настройки" />
    </template>
    <p style="margin: 0">Основное содержимое сворачиваемой панели.</p>
    <template #footer>
      <small style="color: var(--snc-text-muted-color)">Обновлено только что</small>
    </template>
  </SncPanel>
</Demo>

## API

<ApiTable component="SncPanel" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Кнопка сворачивания использует `aria-expanded` и `aria-controls`, связанный с областью `role="region"` и `aria-labelledby`.
