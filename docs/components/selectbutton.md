<script setup lang="ts">
import { ref } from 'vue'
import { SncSelectButton } from 'ui-kit-sncard'

const playgroundVal = ref('Неделя')
const period = ref('День')
const permissions = ref<string[]>(['read'])

const periodOptions = ['День', 'Неделя', 'Месяц']
const permissionOptions = [
  { name: 'Чтение', value: 'read' },
  { name: 'Запись', value: 'write' },
  { name: 'Админ', value: 'admin', disabled: true }
]

const playgroundControls = [
  {
    name: 'size',
    label: 'Размер (size)',
    type: 'select' as const,
    default: '',
    options: ['', 'small', 'large']
  },
  { name: 'allowEmpty', label: 'allowEmpty', type: 'boolean' as const, default: true },
  { name: 'invalid', label: 'invalid', type: 'boolean' as const, default: false },
  { name: 'fluid', label: 'fluid', type: 'boolean' as const, default: false },
  { name: 'disabled', label: 'disabled', type: 'boolean' as const, default: false }
]

const singleCode = `<SncSelectButton v-model="period" :options="['День', 'Неделя', 'Месяц']" :allow-empty="false" />`

const multipleCode = `<SncSelectButton v-model="permissions" :options="permissionOptions" option-label="name" option-value="value" option-disabled="disabled" multiple />`

const ptSections = [
  { name: 'root', element: 'div', description: 'Контейнер группы (role="group").' },
  { name: 'option', element: 'button', description: 'Кнопка отдельной опции.' },
  { name: 'optionContent', element: 'span', description: 'Внутреннее содержимое опции.' },
  { name: 'optionLabel', element: 'span', description: 'Текст опции.' }
]

const cssTokens = [
  {
    name: '--snc-selectbutton-background',
    defaultValue: 'var(--snc-surface-100)',
    description: 'Фон подложки сегментов.'
  },
  {
    name: '--snc-selectbutton-selected-background',
    defaultValue: 'var(--snc-surface-0)',
    description: 'Фон выбранного сегмента.'
  }
]
</script>

# SncSelectButton

Сегментный переключатель для выбора одного или нескольких значений из списка кнопок.

## Импорт

```ts
import { SncSelectButton } from 'ui-kit-sncard'
// или точечно
import SncSelectButton from 'ui-kit-sncard/selectbutton'
```

## Интерактивный Playground

<SncPlayground component-name="SncSelectButton" :controls="playgroundControls">
  <template #default="{ values }">
    <SncSelectButton v-model="playgroundVal" :options="periodOptions" :size="(values.size || undefined) as any" :allow-empty="Boolean(values.allowEmpty)" :invalid="Boolean(values.invalid)" :fluid="Boolean(values.fluid)" :disabled="Boolean(values.disabled)" />
  </template>
</SncPlayground>

## Примеры

### Одиночный выбор (`allowEmpty: false`)

<Demo title="Single Selection" :code="singleCode">
  <SncSelectButton v-model="period" :options="periodOptions" :allow-empty="false" />
</Demo>

### Множественный выбор с объектами и отключённой опцией

<Demo title="Multiple & Option Fields" :code="multipleCode">
  <div style="display: flex; flex-direction: column; gap: 0.5rem">
    <SncSelectButton v-model="permissions" :options="permissionOptions" option-label="name" option-value="value" option-disabled="disabled" multiple />
    <span style="opacity: 0.75">Выбрано: {{ permissions.join(', ') || '—' }}</span>
  </div>
</Demo>

## API

<ApiTable component="SncSelectButton" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Контейнер использует `role="group"`, каждая опция — нативная `<button type="button">` с `aria-pressed`.
