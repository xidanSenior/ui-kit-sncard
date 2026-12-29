<script setup lang="ts">
import { ref } from 'vue'
import { SncSelect } from 'ui-kit-sncard'

const playgroundVal = ref('MOW')
const filteredVal = ref<string | null>(null)
const editableVal = ref('')
const virtualVal = ref<string | null>(null)

const cities = [
  { name: 'Москва', code: 'MOW' },
  { name: 'Санкт-Петербург', code: 'LED' },
  { name: 'Новосибирск', code: 'OVB' },
  { name: 'Екатеринбург', code: 'SVX' },
  { name: 'Казань', code: 'KZN', disabled: true }
]

const largeItems = Array.from({ length: 1000 }, (_, i) => ({
  name: `Станция #${i + 1}`,
  code: i + 1
}))

const playgroundControls = [
  { name: 'placeholder', label: 'placeholder', type: 'text' as const, default: 'Выберите город' },
  { name: 'filter', label: 'filter', type: 'boolean' as const, default: true },
  { name: 'showClear', label: 'showClear', type: 'boolean' as const, default: true },
  { name: 'checkmark', label: 'checkmark', type: 'boolean' as const, default: false },
  { name: 'loading', label: 'loading', type: 'boolean' as const, default: false },
  { name: 'invalid', label: 'invalid', type: 'boolean' as const, default: false },
  { name: 'disabled', label: 'disabled', type: 'boolean' as const, default: false }
]

const filterCode = `<SncSelect v-model="city" :options="cities" option-label="name" option-value="code" option-disabled="disabled" filter show-clear placeholder="Поиск города" />`

const editableCode = `<SncSelect v-model="value" :options="cities" option-label="name" option-value="name" editable placeholder="Выберите или введите" />`

const virtualCode = `<SncSelect v-model="station" :options="largeItems" option-label="name" option-value="code" filter :virtual-scroller-options="{ itemSize: 38 }" placeholder="1000 элементов" />`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер.' },
  { name: 'label', element: 'span / input', description: 'Отображаемое значение или редактируемое поле.' },
  { name: 'dropdown', element: 'div', description: 'Триггер раскрытия.' },
  { name: 'overlay', element: 'div', description: 'Выпадающая панель на @floating-ui/dom.' },
  { name: 'option', element: 'li', description: 'Элемент списка опций.' }
]

const cssTokens = [
  {
    name: '--snc-select-background',
    defaultValue: 'var(--snc-form-field-background)',
    description: 'Фон поля выбора.'
  },
  {
    name: '--snc-select-focus-border-color',
    defaultValue: 'var(--snc-form-field-focus-border-color)',
    description: 'Цвет рамки в фокусе.'
  }
]
</script>

# SncSelect

Выпадающий список с поиском, очисткой (`showClear`), редактируемым режимом (`editable`), группировкой, позиционированием через `@floating-ui/dom` и опциональной виртуализацией (`virtualScrollerOptions`).

## Импорт

```ts
import { SncSelect } from 'ui-kit-sncard'
// или точечно
import SncSelect from 'ui-kit-sncard/select'
```

## Интерактивный Playground

<SncPlayground component-name="SncSelect" :controls="playgroundControls">
  <template #default="{ values }">
    <SncSelect v-model="playgroundVal" :options="cities" option-label="name" option-value="code" option-disabled="disabled" :placeholder="String(values.placeholder)" :filter="Boolean(values.filter)" :show-clear="Boolean(values.showClear)" :checkmark="Boolean(values.checkmark)" :loading="Boolean(values.loading)" :invalid="Boolean(values.invalid)" :disabled="Boolean(values.disabled)" style="width: 18rem; max-width: 100%" />
  </template>
</SncPlayground>

## Примеры

### Фильтрация, очистка и отключённые опции

<Demo title="Filter & Clear" :code="filterCode">
  <SncSelect v-model="filteredVal" :options="cities" option-label="name" option-value="code" option-disabled="disabled" filter show-clear placeholder="Поиск города" style="width: 18rem; max-width: 100%" />
</Demo>

### Редактируемый список (`editable`)

<Demo title="Editable" :code="editableCode">
  <SncSelect v-model="editableVal" :options="cities" option-label="name" option-value="name" editable placeholder="Выберите или введите" style="width: 18rem; max-width: 100%" />
</Demo>

### Виртуальный скролл (1000 опций)

<Demo title="Virtual Scroller" :code="virtualCode">
  <SncSelect v-model="virtualVal" :options="largeItems" option-label="name" option-value="code" filter :virtual-scroller-options="{ itemSize: 38 }" placeholder="Выберите станцию" style="width: 18rem; max-width: 100%" />
</Demo>

## API

<ApiTable component="SncSelect" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Триггер имеет `role="combobox"`, `aria-expanded`, `aria-controls` и `aria-haspopup="listbox"`.
- Клавиатура: `ArrowDown` / `ArrowUp` — открыть и перемещаться, `Enter` / `Space` — выбрать, `Escape` — закрыть только верхний оверлей и вернуть фокус.
