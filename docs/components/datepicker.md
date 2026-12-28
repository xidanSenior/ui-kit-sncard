<script setup lang="ts">
import { ref } from 'vue'
import { SncDatePicker } from 'ui-kit-sncard'

const singleDate = ref<Date | null>(new Date())
const rangeDates = ref<Array<Date | null> | null>(null)
const dateTime = ref<Date | null>(new Date())
const inlineDate = ref<Date | null>(new Date())

const playgroundControls = [
  { name: 'showIcon', label: 'showIcon', type: 'boolean' as const, default: true },
  { name: 'showButtonBar', label: 'showButtonBar', type: 'boolean' as const, default: true },
  { name: 'showClear', label: 'showClear', type: 'boolean' as const, default: true },
  { name: 'showTime', label: 'showTime', type: 'boolean' as const, default: false },
  { name: 'showWeek', label: 'showWeek', type: 'boolean' as const, default: false },
  { name: 'invalid', label: 'invalid', type: 'boolean' as const, default: false },
  { name: 'disabled', label: 'disabled', type: 'boolean' as const, default: false }
]

const rangeCode = `<SncDatePicker v-model="range" selection-mode="range" :number-of-months="2" show-icon placeholder="Выберите период" />`

const timeCode = `<SncDatePicker v-model="dateTime" show-time show-seconds show-icon show-button-bar />`

const inlineCode = `<SncDatePicker v-model="inlineDate" inline show-week />`

const ptSections = [
  { name: 'root', element: 'span', description: 'Корневой контейнер.' },
  { name: 'input', element: 'input', description: 'Поле ввода даты.' },
  { name: 'dropdown', element: 'button', description: 'Кнопка открытия календаря.' },
  { name: 'panel', element: 'div', description: 'Панель календаря.' },
  { name: 'day', element: 'button', description: 'Кнопка отдельного дня.' },
  { name: 'timePicker', element: 'div', description: 'Блок выбора времени.' },
  { name: 'buttonbar', element: 'div', description: 'Панель кнопок «Сегодня» и «Очистить».' }
]

const cssTokens = [
  {
    name: '--snc-datepicker-dropdown-border-color',
    defaultValue: 'var(--snc-form-field-border-color)',
    description: 'Цвет рамки кнопки календаря.'
  },
  {
    name: '--snc-datepicker-date-selected-background',
    defaultValue: 'var(--snc-primary-color)',
    description: 'Фон выбранной даты.'
  }
]
</script>

# SncDatePicker

Компонент выбора даты и времени на базе `date-fns` с поддержкой RU-локали (`firstDayOfWeek: 1`, `dd.mm.yy`), режимов `single`/`multiple`/`range`, выбора времени, нескольких месяцев, ограничений `minDate`/`maxDate` и режима `inline`.

## Импорт

```ts
import { SncDatePicker } from 'ui-kit-sncard'
// или точечно
import SncDatePicker from 'ui-kit-sncard/datepicker'
```

## Интерактивный Playground

<SncPlayground component-name="SncDatePicker" :controls="playgroundControls">
  <template #default="{ values }">
    <SncDatePicker v-model="singleDate" :show-icon="Boolean(values.showIcon)" :show-button-bar="Boolean(values.showButtonBar)" :show-clear="Boolean(values.showClear)" :show-time="Boolean(values.showTime)" :show-week="Boolean(values.showWeek)" :invalid="Boolean(values.invalid)" :disabled="Boolean(values.disabled)" />
  </template>
</SncPlayground>

## Примеры

### Выбор диапазона (2 месяца)

<Demo title="Range & Multiple Months" :code="rangeCode">
  <SncDatePicker v-model="rangeDates" selection-mode="range" :number-of-months="2" show-icon show-clear placeholder="Выберите период" />
</Demo>

### Дата и время (`showTime` + `showSeconds`)

<Demo title="Date & Time" :code="timeCode">
  <SncDatePicker v-model="dateTime" show-time show-seconds show-icon show-button-bar />
</Demo>

### Встроенный календарь (`inline`) с номерами недель

<Demo title="Inline & ISO Week" :code="inlineCode">
  <SncDatePicker v-model="inlineDate" inline show-week />
</Demo>

## API

<ApiTable component="SncDatePicker" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Календарь рендерится как `role="dialog"` с таблицей `role="grid"`, переключением месяцев/лет/десятилетий и закрытием по `Escape`.
- Кнопки навигации и времени используют локализованные `aria-label` из `SncLocale`.
