<script setup lang="ts">
import { ref } from 'vue'
import { SncInputText } from 'ui-kit-sncard'

const playgroundVal = ref('')
const basicVal = ref('')
const filledVal = ref('Заполненное поле')
const invalidVal = ref('')

const playgroundControls = [
  { name: 'placeholder', label: 'placeholder', type: 'text' as const, default: 'Введите значение...' },
  {
    name: 'size',
    label: 'Размер (size)',
    type: 'select' as const,
    default: '',
    options: ['', 'small', 'large']
  },
  {
    name: 'variant',
    label: 'Вариант (variant)',
    type: 'select' as const,
    default: 'outlined',
    options: ['outlined', 'filled']
  },
  { name: 'invalid', label: 'invalid', type: 'boolean' as const, default: false },
  { name: 'fluid', label: 'fluid', type: 'boolean' as const, default: false },
  { name: 'disabled', label: 'disabled', type: 'boolean' as const, default: false }
]

const basicCode = `<SncInputText v-model="value" placeholder="Имя пользователя" />`

const variantsCode = `<SncInputText v-model="outlined" placeholder="Outlined" />
<SncInputText v-model="filled" variant="filled" placeholder="Filled" />
<SncInputText v-model="invalid" invalid placeholder="Ошибка валидации" />
<SncInputText model-value="Недоступно" disabled />`

const sizesCode = `<SncInputText size="small" placeholder="Small" />
<SncInputText placeholder="Normal" />
<SncInputText size="large" placeholder="Large" />`

const ptSections = [{ name: 'root', element: 'input', description: 'Корневой элемент input.' }]

const cssTokens = [
  {
    name: '--snc-inputtext-background',
    defaultValue: 'var(--snc-form-field-background)',
    description: 'Фон поля ввода.'
  },
  {
    name: '--snc-inputtext-border-color',
    defaultValue: 'var(--snc-form-field-border-color)',
    description: 'Цвет рамки в обычном состоянии.'
  },
  {
    name: '--snc-inputtext-focus-border-color',
    defaultValue: 'var(--snc-form-field-focus-border-color)',
    description: 'Цвет рамки при фокусе.'
  },
  {
    name: '--snc-inputtext-invalid-border-color',
    defaultValue: 'var(--snc-form-field-invalid-border-color)',
    description: 'Цвет рамки при invalid.'
  },
  {
    name: '--snc-inputtext-padding-x',
    defaultValue: 'var(--snc-form-field-padding-x)',
    description: 'Горизонтальный внутренний отступ.'
  },
  {
    name: '--snc-inputtext-padding-y',
    defaultValue: 'var(--snc-form-field-padding-y)',
    description: 'Вертикальный внутренний отступ.'
  }
]
</script>

# SncInputText

Базовое однострочное текстовое поле ввода с поддержкой `v-model`, размеров, вариантов оформления (`outlined` / `filled`), состояния `invalid` и `fluid`.

## Импорт

```ts
import { SncInputText } from 'ui-kit-sncard'
// или точечно
import SncInputText from 'ui-kit-sncard/inputtext'
```

## Интерактивный Playground

<SncPlayground component-name="SncInputText" :controls="playgroundControls">
  <template #default="{ values }">
    <SncInputText v-model="playgroundVal" :placeholder="String(values.placeholder)" :size="(values.size || undefined) as any" :variant="values.variant as any" :invalid="Boolean(values.invalid)" :fluid="Boolean(values.fluid)" :disabled="Boolean(values.disabled)" />
  </template>
</SncPlayground>

## Примеры

### Базовое использование

<Demo title="Basic" :code="basicCode">
  <div style="display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap">
    <SncInputText v-model="basicVal" placeholder="Имя пользователя" />
    <span>Значение: {{ basicVal || '—' }}</span>
  </div>
</Demo>

### Варианты и состояния

<Demo title="Variants & States" :code="variantsCode">
  <div style="display: flex; flex-wrap: wrap; gap: 0.75rem">
    <SncInputText placeholder="Outlined" />
    <SncInputText v-model="filledVal" variant="filled" placeholder="Filled" />
    <SncInputText v-model="invalidVal" invalid placeholder="Ошибка валидации" />
    <SncInputText model-value="Недоступно" disabled />
  </div>
</Demo>

### Размеры

<Demo title="Sizes" :code="sizesCode">
  <div style="display: flex; flex-direction: column; gap: 0.75rem; max-width: 18rem">
    <SncInputText size="small" placeholder="Small" />
    <SncInputText placeholder="Normal" />
    <SncInputText size="large" placeholder="Large" />
  </div>
</Demo>

## API

<ApiTable component="SncInputText" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Основан на нативном `<input>`, поддерживает все стандартные атрибуты (`id`, `name`, `autocomplete`, `placeholder`, `aria-label`).
- При `invalid` выставляет `aria-invalid="true"`.
- Для видимой связи с подписью используйте `<label for="...">` или `SncFloatLabel`.
