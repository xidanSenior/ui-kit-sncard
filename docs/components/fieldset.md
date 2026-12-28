<script setup lang="ts">
import { SncFieldset } from 'ui-kit-sncard'

const playgroundControls = [
  { name: 'legend', label: 'Заголовок (legend)', type: 'text' as const, default: 'Сведения о терминале' },
  { name: 'toggleable', label: 'toggleable', type: 'boolean' as const, default: true },
  { name: 'collapsed', label: 'collapsed', type: 'boolean' as const, default: false }
]

const basicCode = `<SncFieldset legend="Основные параметры" toggleable>
  <p>Группа связанных полей и настроек формы.</p>
</SncFieldset>`

const ptSections = [
  { name: 'root', element: 'fieldset', description: 'Корневой элемент fieldset.' },
  { name: 'legend', element: 'legend', description: 'Элемент legend.' },
  { name: 'toggleButton', element: 'button', description: 'Кнопка сворачивания внутри legend.' },
  { name: 'toggleIcon', element: 'span', description: 'Иконка плюс/минус.' },
  { name: 'legendLabel', element: 'span', description: 'Текст заголовка.' },
  { name: 'contentContainer', element: 'div[role="region"]', description: 'Сворачиваемая область.' },
  { name: 'content', element: 'div', description: 'Контейнер содержимого.' }
]

const cssTokens = [
  {
    name: '--snc-fieldset-border-color',
    defaultValue: 'var(--snc-content-border-color)',
    description: 'Цвет рамки.'
  },
  {
    name: '--snc-fieldset-legend-padding',
    defaultValue: '0.5rem 0.75rem',
    description: 'Отступы заголовка legend.'
  }
]
</script>

# SncFieldset

Семантический контейнер `<fieldset>` с заголовком `<legend>` и опциональным сворачиванием (`toggleable`, `v-model:collapsed`).

## Импорт

```ts
import { SncFieldset } from 'ui-kit-sncard'
```

## Интерактивный Playground

<SncPlayground component-name="SncFieldset" :controls="playgroundControls" slot-content="Содержимое">
  <template #default="{ values }">
    <SncFieldset
      :legend="String(values.legend)"
      :toggleable="Boolean(values.toggleable)"
      :collapsed="Boolean(values.collapsed)"
    >
      Содержимое группы полей с поддержкой светлой и тёмной темы.
    </SncFieldset>
  </template>
</SncPlayground>

## Примеры

<Demo title="Сворачиваемый Fieldset" :code="basicCode">
  <SncFieldset legend="Основные параметры" toggleable>
    <p style="margin: 0">Группа связанных полей и настроек формы.</p>
  </SncFieldset>
</Demo>

## API

<ApiTable component="SncFieldset" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Использует нативные `<fieldset>` и `<legend>`. В режиме `toggleable` внутри `<legend>` рендерится `<button>` с `aria-expanded` и `aria-controls`.
