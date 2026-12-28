<script setup lang="ts">
import { ref } from 'vue'
import { SncPassword } from 'ui-kit-sncard'

const playgroundVal = ref('')
const basicVal = ref('')
const toggleVal = ref('Secret123')

const playgroundControls = [
  { name: 'placeholder', label: 'placeholder', type: 'text' as const, default: 'Введите пароль' },
  { name: 'toggleMask', label: 'toggleMask', type: 'boolean' as const, default: true },
  { name: 'feedback', label: 'feedback', type: 'boolean' as const, default: true },
  {
    name: 'size',
    label: 'Размер (size)',
    type: 'select' as const,
    default: '',
    options: ['', 'small', 'large']
  },
  { name: 'invalid', label: 'invalid', type: 'boolean' as const, default: false },
  { name: 'disabled', label: 'disabled', type: 'boolean' as const, default: false }
]

const basicCode = `<SncPassword v-model="password" placeholder="Введите пароль" />`

const toggleCode = `<SncPassword v-model="password" toggle-mask :feedback="false" placeholder="Без панели оценки" />`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер.' },
  { name: 'input', element: 'input', description: 'Поле ввода пароля.' },
  { name: 'maskIcon', element: 'SncIcon', description: 'Иконка переключения видимости.' },
  { name: 'overlay', element: 'div', description: 'Всплывающая панель оценки сложности.' },
  { name: 'meter', element: 'div', description: 'Шкала индикатора сложности.' },
  { name: 'meterLabel', element: 'div', description: 'Заполненная полоса индикатора.' },
  { name: 'meterText', element: 'div', description: 'Текстовая подпись уровня сложности.' }
]

const cssTokens = [
  {
    name: '--snc-password-meter-height',
    defaultValue: '0.75rem',
    description: 'Высота полосы индикатора сложности.'
  },
  {
    name: '--snc-password-strength-weak-background',
    defaultValue: 'var(--snc-red-500)',
    description: 'Цвет слабого пароля.'
  },
  {
    name: '--snc-password-strength-medium-background',
    defaultValue: 'var(--snc-amber-500)',
    description: 'Цвет среднего пароля.'
  },
  {
    name: '--snc-password-strength-strong-background',
    defaultValue: 'var(--snc-green-500)',
    description: 'Цвет надёжного пароля.'
  }
]
</script>

# SncPassword

Поле ввода пароля с кнопкой показа/скрытия (`toggleMask`) и всплывающим индикатором надёжности (`feedback`), использующим тексты из текущей локали `SncUI`.

## Импорт

```ts
import { SncPassword } from 'ui-kit-sncard'
// или точечно
import SncPassword from 'ui-kit-sncard/password'
```

## Интерактивный Playground

<SncPlayground component-name="SncPassword" :controls="playgroundControls">
  <template #default="{ values }">
    <SncPassword v-model="playgroundVal" :placeholder="String(values.placeholder)" :toggle-mask="Boolean(values.toggleMask)" :feedback="Boolean(values.feedback)" :size="(values.size || undefined) as any" :invalid="Boolean(values.invalid)" :disabled="Boolean(values.disabled)" />
  </template>
</SncPlayground>

## Примеры

### С индикатором надёжности

<Demo title="Strength Meter" :code="basicCode">
  <SncPassword v-model="basicVal" toggle-mask placeholder="Введите пароль" />
</Demo>

### Переключение видимости без панели

<Demo title="Toggle Mask Only" :code="toggleCode">
  <SncPassword v-model="toggleVal" toggle-mask :feedback="false" placeholder="Пароль" />
</Demo>

## API

<ApiTable component="SncPassword" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Кнопка показа/скрытия пароля имеет `aria-label` и `aria-pressed`.
- Панель оценки сложности использует `role="status"` и `aria-live="polite"`.
