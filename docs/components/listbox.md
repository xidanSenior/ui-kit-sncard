<script setup lang="ts">
import { ref } from 'vue'
import { SncListbox } from 'ui-kit-sncard'

const playgroundVal = ref('MOW')
const selectedCities = ref<string[]>(['MOW', 'LED'])
const groupedVal = ref<string | null>(null)

const cities = [
  { name: 'Москва', code: 'MOW' },
  { name: 'Санкт-Петербург', code: 'LED' },
  { name: 'Новосибирск', code: 'OVB' },
  { name: 'Екатеринбург', code: 'SVX' },
  { name: 'Казань', code: 'KZN' }
]

const groupedCities = [
  {
    label: 'Европейская часть',
    items: [
      { name: 'Москва', code: 'MOW' },
      { name: 'Санкт-Петербург', code: 'LED' }
    ]
  },
  {
    label: 'Сибирь и Урал',
    items: [
      { name: 'Новосибирск', code: 'OVB' },
      { name: 'Екатеринбург', code: 'SVX' }
    ]
  }
]

const playgroundControls = [
  { name: 'filter', label: 'filter', type: 'boolean' as const, default: true },
  { name: 'checkmark', label: 'checkmark', type: 'boolean' as const, default: true },
  { name: 'striped', label: 'striped', type: 'boolean' as const, default: false },
  { name: 'invalid', label: 'invalid', type: 'boolean' as const, default: false },
  { name: 'disabled', label: 'disabled', type: 'boolean' as const, default: false }
]

const multipleCode = `<SncListbox v-model="selectedCities" :options="cities" option-label="name" option-value="code" multiple checkmark filter />`

const groupCode = `<SncListbox v-model="city" :options="groupedCities" option-label="name" option-value="code" option-group-label="label" option-group-children="items" />`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер списка.' },
  { name: 'header', element: 'div', description: 'Шапка с полем фильтрации.' },
  { name: 'listContainer', element: 'div', description: 'Прокручиваемый контейнер.' },
  { name: 'list', element: 'ul', description: 'Список role="listbox".' },
  { name: 'optionGroup', element: 'li', description: 'Заголовок группы опций.' },
  { name: 'option', element: 'li', description: 'Элемент опции role="option".' }
]

const cssTokens = [
  {
    name: '--snc-listbox-background',
    defaultValue: 'var(--snc-form-field-background)',
    description: 'Фон списка.'
  },
  {
    name: '--snc-listbox-option-selected-background',
    defaultValue: 'var(--snc-highlight-background)',
    description: 'Фон выбранной опции.'
  }
]
</script>

# SncListbox

Список для выбора одного или нескольких элементов с поддержкой фильтрации, группировки, отметки галочкой (`checkmark`) и полной клавиатурной навигации.

## Импорт

```ts
import { SncListbox } from 'ui-kit-sncard'
// или точечно
import SncListbox from 'ui-kit-sncard/listbox'
```

## Интерактивный Playground

<SncPlayground component-name="SncListbox" :controls="playgroundControls">
  <template #default="{ values }">
    <SncListbox v-model="playgroundVal" :options="cities" option-label="name" option-value="code" :filter="Boolean(values.filter)" :checkmark="Boolean(values.checkmark)" :striped="Boolean(values.striped)" :invalid="Boolean(values.invalid)" :disabled="Boolean(values.disabled)" style="max-width: 18rem" />
  </template>
</SncPlayground>

## Примеры

### Множественный выбор с фильтром

<Demo title="Multiple & Filter" :code="multipleCode">
  <SncListbox v-model="selectedCities" :options="cities" option-label="name" option-value="code" multiple checkmark filter filter-placeholder="Поиск города..." style="max-width: 18rem" />
</Demo>

### Группировка опций

<Demo title="Option Groups" :code="groupCode">
  <SncListbox v-model="groupedVal" :options="groupedCities" option-label="name" option-value="code" option-group-label="label" option-group-children="items" style="max-width: 18rem" />
</Demo>

## API

<ApiTable component="SncListbox" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Использует `role="listbox"`, `role="option"`, `aria-selected`, `aria-multiselectable` и `aria-activedescendant`.
- Клавиатура: `ArrowDown` / `ArrowUp` — переход по опциям, `Home` / `End` — начало/конец списка, `Enter` / `Space` — выбор.
