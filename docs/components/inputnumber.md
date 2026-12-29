<script setup lang="ts">
import { ref } from 'vue'
import { SncInputNumber } from 'ui-kit-sncard'

const playgroundVal = ref<number | null>(42)
const decimalVal = ref<number | null>(1250.75)
const currencyVal = ref<number | null>(19990)
const stackedVal = ref<number | null>(5)
const horizontalVal = ref<number | null>(10)
const verticalVal = ref<number | null>(3)

const playgroundControls = [
  { name: 'showButtons', label: 'showButtons', type: 'boolean' as const, default: true },
  {
    name: 'buttonLayout',
    label: 'buttonLayout',
    type: 'select' as const,
    default: 'stacked',
    options: ['stacked', 'horizontal', 'vertical']
  },
  {
    name: 'size',
    label: 'Размер (size)',
    type: 'select' as const,
    default: '',
    options: ['', 'small', 'large']
  },
  { name: 'useGrouping', label: 'useGrouping', type: 'boolean' as const, default: true },
  { name: 'invalid', label: 'invalid', type: 'boolean' as const, default: false },
  { name: 'disabled', label: 'disabled', type: 'boolean' as const, default: false }
]

const formatCode = `<SncInputNumber v-model="decimal" locale="ru-RU" :min-fraction-digits="2" :max-fraction-digits="2" suffix=" кг" />
<SncInputNumber v-model="currency" mode="currency" currency="RUB" locale="ru-RU" />`

const buttonsCode = `<SncInputNumber v-model="stacked" show-buttons button-layout="stacked" :min="0" :max="100" />
<SncInputNumber v-model="horizontal" show-buttons button-layout="horizontal" :step="5" />
<SncInputNumber v-model="vertical" show-buttons button-layout="vertical" :min="0" :max="10" style="width: 4.5rem" />`

const ptSections = [
  { name: 'root', element: 'span', description: 'Корневой контейнер компонента.' },
  { name: 'input', element: 'input', description: 'Числовое поле ввода (role="spinbutton").' },
  { name: 'buttonGroup', element: 'span', description: 'Контейнер кнопок в режиме stacked.' },
  { name: 'incrementButton', element: 'button', description: 'Кнопка увеличения значения.' },
  { name: 'decrementButton', element: 'button', description: 'Кнопка уменьшения значения.' }
]

const cssTokens = [
  {
    name: '--snc-inputnumber-button-width',
    defaultValue: '2.5rem',
    description: 'Ширина кнопок шага.'
  },
  {
    name: '--snc-inputnumber-button-background',
    defaultValue: 'transparent',
    description: 'Фон кнопок шага.'
  },
  {
    name: '--snc-inputnumber-button-hover-background',
    defaultValue: 'var(--snc-surface-100)',
    description: 'Фон кнопок при наведении.'
  }
]
</script>

# SncInputNumber

Числовое поле ввода с локализованным форматированием (`Intl.NumberFormat`), валютой, префиксами/суффиксами, ограничениями `min`/`max` и кнопками шага.

## Импорт

```ts
import { SncInputNumber } from 'ui-kit-sncard'
// или точечно
import SncInputNumber from 'ui-kit-sncard/inputnumber'
```

## Интерактивный Playground

<SncPlayground component-name="SncInputNumber" :controls="playgroundControls">
  <template #default="{ values }">
    <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem">
      <SncInputNumber v-model="playgroundVal" :show-buttons="Boolean(values.showButtons)" :button-layout="values.buttonLayout as any" :size="(values.size || undefined) as any" :use-grouping="Boolean(values.useGrouping)" :invalid="Boolean(values.invalid)" :disabled="Boolean(values.disabled)" />
      <span style="font-size: 0.85rem; color: var(--snc-text-muted-color)">Значение: <strong>{{ playgroundVal ?? 'null' }}</strong></span>
    </div>
  </template>
</SncPlayground>

## Примеры

### Форматирование, суффиксы и валюта

<Demo title="Formatting & Currency" :code="formatCode">
  <div style="display: flex; flex-wrap: wrap; gap: 0.75rem">
    <SncInputNumber v-model="decimalVal" locale="ru-RU" :min-fraction-digits="2" :max-fraction-digits="2" suffix=" кг" />
    <SncInputNumber v-model="currencyVal" mode="currency" currency="RUB" locale="ru-RU" />
  </div>
</Demo>

### Кнопки изменения значения

<Demo title="Buttons Layout" :code="buttonsCode">
  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 1rem">
    <SncInputNumber v-model="stackedVal" show-buttons button-layout="stacked" :min="0" :max="100" />
    <SncInputNumber v-model="horizontalVal" show-buttons button-layout="horizontal" :step="5" />
    <SncInputNumber v-model="verticalVal" show-buttons button-layout="vertical" :min="0" :max="10" style="width: 4.5rem" />
  </div>
</Demo>

## API

<ApiTable component="SncInputNumber" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Использует `role="spinbutton"` с атрибутами `aria-valuemin`, `aria-valuemax`, `aria-valuenow`.
- Клавиатура: `ArrowUp` / `ArrowDown` — изменение на `step`, `PageUp` / `PageDown` — изменение на `10 * step`, `Home` / `End` — переход к `min` / `max`.
