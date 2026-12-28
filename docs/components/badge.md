<script setup lang="ts">
import { SncBadge } from 'ui-kit-sncard'

const playgroundControls = [
  { name: 'value', label: 'Значение (value)', type: 'text' as const, default: '7' },
  {
    name: 'severity',
    label: 'Severity',
    type: 'select' as const,
    default: '',
    options: ['', 'secondary', 'info', 'success', 'warn', 'danger', 'contrast']
  },
  {
    name: 'size',
    label: 'Размер (size)',
    type: 'select' as const,
    default: '',
    options: ['', 'small', 'large', 'xlarge']
  }
]

const basicCode = `<SncBadge value="2" />
<SncBadge value="8" severity="secondary" />
<SncBadge value="12" severity="success" />
<SncBadge value="3" severity="info" />
<SncBadge value="5" severity="warn" />
<SncBadge value="99+" severity="danger" />
<SncBadge severity="danger" />`

const ptSections = [{ name: 'root', element: 'span', description: 'Корневой элемент бейджа.' }]

const cssTokens = [
  {
    name: '--snc-badge-border-radius',
    defaultValue: 'var(--snc-radius-md)',
    description: 'Скругление бейджа.'
  },
  { name: '--snc-badge-min-width', defaultValue: '1.5rem', description: 'Минимальная ширина.' },
  { name: '--snc-badge-height', defaultValue: '1.5rem', description: 'Высота бейджа.' }
]
</script>

# SncBadge

Компактный числовой или точечный индикатор состояния и счётчиков.

## Импорт

```ts
import { SncBadge } from 'ui-kit-sncard'
```

## Интерактивный Playground

<SncPlayground component-name="SncBadge" :controls="playgroundControls">
  <template #default="{ values }">
    <SncBadge
      :value="values.value === '' ? undefined : String(values.value)"
      :severity="(values.severity || undefined) as any"
      :size="(values.size || undefined) as any"
    />
  </template>
</SncPlayground>

## Примеры

<Demo title="Severity и режим точки (dot)" :code="basicCode">
  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem">
    <SncBadge value="2" />
    <SncBadge value="8" severity="secondary" />
    <SncBadge value="12" severity="success" />
    <SncBadge value="3" severity="info" />
    <SncBadge value="5" severity="warn" />
    <SncBadge value="99+" severity="danger" />
    <SncBadge severity="danger" />
  </div>
</Demo>

## API

<ApiTable component="SncBadge" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- При использовании бейджа как самостоятельного индикатора без текстового пояснения добавляйте `aria-label` или `title`.
