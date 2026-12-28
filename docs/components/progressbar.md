<script setup lang="ts">
import { SncProgressBar } from 'ui-kit-sncard'

const playgroundControls = [
  { name: 'value', label: 'Значение (0-100)', type: 'number' as const, default: 60, min: 0, max: 100, step: 5 },
  {
    name: 'mode',
    label: 'Режим (mode)',
    type: 'select' as const,
    default: 'determinate',
    options: ['determinate', 'indeterminate']
  },
  { name: 'showValue', label: 'showValue', type: 'boolean' as const, default: true }
]

const basicCode = `<SncProgressBar :value="45" />
<SncProgressBar :value="75">75 / 100</SncProgressBar>
<SncProgressBar mode="indeterminate" style="height: 6px" />`

const ptSections = [
  { name: 'root', element: 'div[role="progressbar"]', description: 'Трек прогресс-бара.' },
  { name: 'value', element: 'div', description: 'Заполненная полоса прогресса.' },
  { name: 'label', element: 'div', description: 'Текстовая подпись значения.' }
]

const cssTokens = [
  {
    name: '--snc-progressbar-height',
    defaultValue: '1.25rem',
    description: 'Высота полосы прогресса.'
  },
  {
    name: '--snc-progressbar-value-background',
    defaultValue: 'var(--snc-primary-color)',
    description: 'Цвет заполненной части.'
  }
]
</script>

# SncProgressBar

Линейный индикатор прогресса с режимами `determinate` и `indeterminate`.

## Импорт

```ts
import { SncProgressBar } from 'ui-kit-sncard'
```

## Интерактивный Playground

<SncPlayground component-name="SncProgressBar" :controls="playgroundControls">
  <template #default="{ values }">
    <SncProgressBar
      :value="Number(values.value)"
      :mode="values.mode as any"
      :show-value="Boolean(values.showValue)"
    />
  </template>
</SncPlayground>

## Примеры

<Demo title="Determinate, кастомный слот и Indeterminate" :code="basicCode">
  <div style="display: flex; flex-direction: column; gap: 1rem">
    <SncProgressBar :value="45" />
    <SncProgressBar :value="75">75 / 100</SncProgressBar>
    <SncProgressBar mode="indeterminate" style="height: 6px" />
  </div>
</Demo>

## API

<ApiTable component="SncProgressBar" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Использует `role="progressbar"`, а в режиме `determinate` — `aria-valuemin="0"`, `aria-valuemax="100"` и `aria-valuenow`.
