<script setup lang="ts">
import { ref } from 'vue'
import { SncTextarea } from 'ui-kit-sncard'

const playgroundVal = ref('')
const autoVal = ref('Введите несколько строк текста,\nчтобы увидеть автоматическое расширение высоты.')

const playgroundControls = [
  { name: 'placeholder', label: 'placeholder', type: 'text' as const, default: 'Комментарий...' },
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
  { name: 'autoResize', label: 'autoResize', type: 'boolean' as const, default: false },
  { name: 'invalid', label: 'invalid', type: 'boolean' as const, default: false },
  { name: 'fluid', label: 'fluid', type: 'boolean' as const, default: false },
  { name: 'disabled', label: 'disabled', type: 'boolean' as const, default: false }
]

const autoResizeCode = `<SncTextarea v-model="text" auto-resize rows="3" fluid placeholder="Авторасширение..." />`

const statesCode = `<SncTextarea rows="3" placeholder="Outlined" />
<SncTextarea rows="3" variant="filled" placeholder="Filled" />
<SncTextarea rows="3" invalid placeholder="Ошибка валидации" />
<SncTextarea rows="3" model-value="Только чтение" disabled />`

const ptSections = [
  { name: 'root', element: 'textarea', description: 'Корневой элемент textarea.' }
]

const cssTokens = [
  {
    name: '--snc-textarea-background',
    defaultValue: 'var(--snc-form-field-background)',
    description: 'Фон многострочного поля.'
  },
  {
    name: '--snc-textarea-border-color',
    defaultValue: 'var(--snc-form-field-border-color)',
    description: 'Цвет рамки.'
  },
  {
    name: '--snc-textarea-focus-border-color',
    defaultValue: 'var(--snc-form-field-focus-border-color)',
    description: 'Цвет рамки при фокусе.'
  }
]
</script>

# SncTextarea

Многострочное поле ввода текста с поддержкой автоматического изменения высоты (`autoResize`), размеров и вариантов оформления.

## Импорт

```ts
import { SncTextarea } from 'ui-kit-sncard'
// или точечно
import SncTextarea from 'ui-kit-sncard/textarea'
```

## Интерактивный Playground

<SncPlayground component-name="SncTextarea" :controls="playgroundControls">
  <template #default="{ values }">
    <SncTextarea v-model="playgroundVal" rows="3" :placeholder="String(values.placeholder)" :size="(values.size || undefined) as any" :variant="values.variant as any" :auto-resize="Boolean(values.autoResize)" :invalid="Boolean(values.invalid)" :fluid="Boolean(values.fluid)" :disabled="Boolean(values.disabled)" />
  </template>
</SncPlayground>

## Примеры

### Автоматическая высота (`autoResize`)

<Demo title="AutoResize" :code="autoResizeCode">
  <SncTextarea v-model="autoVal" auto-resize rows="2" fluid />
</Demo>

### Варианты и состояния

<Demo title="Variants & States" :code="statesCode">
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); gap: 0.75rem">
    <SncTextarea rows="3" placeholder="Outlined" fluid />
    <SncTextarea rows="3" variant="filled" placeholder="Filled" fluid />
    <SncTextarea rows="3" invalid placeholder="Ошибка валидации" fluid />
    <SncTextarea rows="3" model-value="Недоступно" disabled fluid />
  </div>
</Demo>

## API

<ApiTable component="SncTextarea" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Основан на нативном `<textarea>`, сохраняет стандартную навигацию с клавиатуры.
- При `invalid` выставляет `aria-invalid="true"`.
