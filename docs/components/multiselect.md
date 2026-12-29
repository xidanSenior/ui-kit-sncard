<script setup lang="ts">
import { ref } from 'vue'
import { SncMultiSelect } from 'ui-kit-sncard'

const playgroundVal = ref<string[]>(['MOW', 'LED'])
const chipVal = ref<string[]>(['MOW', 'OVB'])

const cities = [
  { name: 'Москва', code: 'MOW' },
  { name: 'Санкт-Петербург', code: 'LED' },
  { name: 'Новосибирск', code: 'OVB' },
  { name: 'Екатеринбург', code: 'SVX' },
  { name: 'Казань', code: 'KZN' }
]

const playgroundControls = [
  {
    name: 'display',
    label: 'display',
    type: 'select' as const,
    default: 'comma',
    options: ['comma', 'chip']
  },
  { name: 'filter', label: 'filter', type: 'boolean' as const, default: true },
  { name: 'showToggleAll', label: 'showToggleAll', type: 'boolean' as const, default: true },
  { name: 'showClear', label: 'showClear', type: 'boolean' as const, default: true },
  { name: 'invalid', label: 'invalid', type: 'boolean' as const, default: false },
  { name: 'disabled', label: 'disabled', type: 'boolean' as const, default: false }
]

const chipCode = `<SncMultiSelect v-model="selected" :options="cities" option-label="name" option-value="code" display="chip" filter show-clear :max-selected-labels="3" placeholder="Выберите города" />`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер.' },
  { name: 'label', element: 'div', description: 'Область отображения выбранных элементов.' },
  { name: 'chip', element: 'span', description: 'Токен/чип выбранного элемента.' },
  { name: 'overlay', element: 'div', description: 'Выпадающая панель.' },
  { name: 'header', element: 'div', description: 'Шапка панели с «Выбрать все» и фильтром.' },
  { name: 'option', element: 'li', description: 'Элемент списка с чекбоксом.' }
]

const cssTokens = [
  {
    name: '--snc-multiselect-chip-background',
    defaultValue: 'var(--snc-surface-100)',
    description: 'Фон чипа выбранного элемента.'
  }
]
</script>

# SncMultiSelect

Выпадающий список множественного выбора с отображением через запятую или в виде чипов (`display="chip"`), чекбоксом «Выбрать все», фильтром и ограничением числа отображаемых меток (`maxSelectedLabels`).

## Импорт

```ts
import { SncMultiSelect } from 'ui-kit-sncard'
// или точечно
import SncMultiSelect from 'ui-kit-sncard/multiselect'
```

## Интерактивный Playground

<SncPlayground component-name="SncMultiSelect" :controls="playgroundControls">
  <template #default="{ values }">
    <SncMultiSelect v-model="playgroundVal" :options="cities" option-label="name" option-value="code" :display="values.display as any" :filter="Boolean(values.filter)" :show-toggle-all="Boolean(values.showToggleAll)" :show-clear="Boolean(values.showClear)" :invalid="Boolean(values.invalid)" :disabled="Boolean(values.disabled)" placeholder="Выберите города" style="width: 22rem; max-width: 100%" />
  </template>
</SncPlayground>

## Примеры

### Отображение в виде чипов (`display="chip"`)

<Demo title="Chips & Max Labels" :code="chipCode">
  <SncMultiSelect v-model="chipVal" :options="cities" option-label="name" option-value="code" display="chip" filter show-clear :max-selected-labels="3" placeholder="Выберите города" style="width: 22rem; max-width: 100%" />
</Demo>

## API

<ApiTable component="SncMultiSelect" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Использует `role="combobox"` и `role="listbox"` с `aria-multiselectable="true"`.
- Каждая кнопка удаления чипа имеет `aria-label`.
