<script setup lang="ts">
import { SncTag } from 'ui-kit-sncard'
import { SncIconCheck, SncIconInfo, SncIconAlertTriangle } from 'ui-kit-sncard/icons'

const playgroundControls = [
  { name: 'value', label: 'Текст (value)', type: 'text' as const, default: 'Активен' },
  {
    name: 'severity',
    label: 'Severity',
    type: 'select' as const,
    default: 'success',
    options: ['', 'secondary', 'info', 'success', 'warn', 'danger', 'contrast']
  },
  { name: 'rounded', label: 'rounded', type: 'boolean' as const, default: false }
]

const basicCode = `<SncTag value="Primary" />
<SncTag value="Secondary" severity="secondary" />
<SncTag value="Success" severity="success" :icon="SncIconCheck" />
<SncTag value="Info" severity="info" :icon="SncIconInfo" rounded />
<SncTag value="Warn" severity="warn" :icon="SncIconAlertTriangle" rounded />
<SncTag value="Danger" severity="danger" />
<SncTag value="Contrast" severity="contrast" />`

const ptSections = [
  { name: 'root', element: 'span', description: 'Корневой элемент тега.' },
  { name: 'icon', element: 'span', description: 'Контейнер иконки.' },
  { name: 'label', element: 'span', description: 'Текстовое содержимое тега.' }
]

const cssTokens = [
  { name: '--snc-tag-padding', defaultValue: '0.25rem 0.5rem', description: 'Внутренние отступы.' },
  { name: '--snc-tag-font-size', defaultValue: '0.875rem', description: 'Размер шрифта.' },
  {
    name: '--snc-tag-border-radius',
    defaultValue: 'var(--snc-content-border-radius)',
    description: 'Скругление углов.'
  }
]
</script>

# SncTag

Компактная метка для отображения статусов, категорий и кратких атрибутов.

## Импорт

```ts
import { SncTag } from 'ui-kit-sncard'
```

## Интерактивный Playground

<SncPlayground component-name="SncTag" :controls="playgroundControls">
  <template #default="{ values }">
    <SncTag
      :value="String(values.value)"
      :severity="(values.severity || undefined) as any"
      :rounded="Boolean(values.rounded)"
    />
  </template>
</SncPlayground>

## Примеры

<Demo title="Severity, скругление и иконки" :code="basicCode">
  <div style="display: flex; flex-wrap: wrap; gap: 0.5rem">
    <SncTag value="Primary" />
    <SncTag value="Secondary" severity="secondary" />
    <SncTag value="Success" severity="success" :icon="SncIconCheck" />
    <SncTag value="Info" severity="info" :icon="SncIconInfo" rounded />
    <SncTag value="Warn" severity="warn" :icon="SncIconAlertTriangle" rounded />
    <SncTag value="Danger" severity="danger" />
    <SncTag value="Contrast" severity="contrast" />
  </div>
</Demo>

## API

<ApiTable component="SncTag" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Тег является неинтерактивным элементом `<span>` и читается скринридерами как обычный текст; декоративные иконки скрыты через `aria-hidden="true"`.
