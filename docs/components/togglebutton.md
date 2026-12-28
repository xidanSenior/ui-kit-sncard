<script setup lang="ts">
import { ref } from 'vue'
import { SncToggleButton } from 'ui-kit-sncard'
import { SncIconLock, SncIconLockOpen } from 'ui-kit-sncard/icons'

const playgroundVal = ref(false)
const locked = ref(true)

const playgroundControls = [
  { name: 'onLabel', label: 'onLabel', type: 'text' as const, default: 'Включено' },
  { name: 'offLabel', label: 'offLabel', type: 'text' as const, default: 'Выключено' },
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

const customCode = `<SncToggleButton v-model="locked" on-label="Заблокировано" off-label="Открыто" :on-icon="SncIconLock" :off-icon="SncIconLockOpen" />`

const ptSections = [
  { name: 'root', element: 'button', description: 'Корневая кнопка.' },
  { name: 'content', element: 'span', description: 'Внутренний блок с приподнятым фоном при checked.' },
  { name: 'icon', element: 'SncIcon', description: 'Иконка состояния.' },
  { name: 'label', element: 'span', description: 'Текст состояния.' }
]

const cssTokens = [
  {
    name: '--snc-togglebutton-background',
    defaultValue: 'var(--snc-surface-100)',
    description: 'Внешний фон кнопки.'
  },
  {
    name: '--snc-togglebutton-content-checked-background',
    defaultValue: 'var(--snc-surface-0)',
    description: 'Фон активной внутренней области.'
  }
]
</script>

# SncToggleButton

Кнопка-переключатель для выбора бинарного состояния с отдельными подписями и иконками для `on` / `off`.

## Импорт

```ts
import { SncToggleButton } from 'ui-kit-sncard'
// или точечно
import SncToggleButton from 'ui-kit-sncard/togglebutton'
```

## Интерактивный Playground

<SncPlayground component-name="SncToggleButton" :controls="playgroundControls">
  <template #default="{ values }">
    <SncToggleButton v-model="playgroundVal" :on-label="String(values.onLabel)" :off-label="String(values.offLabel)" :size="(values.size || undefined) as any" :invalid="Boolean(values.invalid)" :disabled="Boolean(values.disabled)" />
  </template>
</SncPlayground>

## Примеры

### С иконками и подписями

<Demo title="Custom Labels & Icons" :code="customCode">
  <SncToggleButton v-model="locked" on-label="Заблокировано" off-label="Открыто" :on-icon="SncIconLock" :off-icon="SncIconLockOpen" />
</Demo>

## API

<ApiTable component="SncToggleButton" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Основан на `<button type="button">` с `aria-pressed="true" | "false"`.
- Переключается клавишами `Enter` и `Space`.
