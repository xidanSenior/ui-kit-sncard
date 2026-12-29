<script setup lang="ts">
import { ref } from 'vue'
import { SncCheckbox } from 'ui-kit-sncard'

const playgroundVal = ref(true)
const agreed = ref(false)
const partial = ref(true)
const selectedCities = ref<string[]>(['Москва'])

const playgroundControls = [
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
  { name: 'indeterminate', label: 'indeterminate', type: 'boolean' as const, default: false },
  { name: 'invalid', label: 'invalid', type: 'boolean' as const, default: false },
  { name: 'disabled', label: 'disabled', type: 'boolean' as const, default: false }
]

const binaryCode = `<SncCheckbox v-model="agreed" input-id="agree" binary />
<label for="agree">Согласен с условиями</label>`

const groupCode = `<SncCheckbox v-model="selectedCities" input-id="city-msk" value="Москва" />
<SncCheckbox v-model="selectedCities" input-id="city-spb" value="Санкт-Петербург" />
<SncCheckbox v-model="selectedCities" input-id="city-kzn" value="Казань" />`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер чекбокса.' },
  { name: 'input', element: 'input', description: 'Скрытый нативный input[type="checkbox"].' },
  { name: 'box', element: 'div', description: 'Визуальный квадрат чекбокса.' },
  { name: 'icon', element: 'SncIcon', description: 'Иконка галочки или минуса (indeterminate).' }
]

const cssTokens = [
  { name: '--snc-checkbox-width', defaultValue: '1.25rem', description: 'Ширина чекбокса.' },
  { name: '--snc-checkbox-height', defaultValue: '1.25rem', description: 'Высота чекбокса.' },
  {
    name: '--snc-checkbox-checked-background',
    defaultValue: 'var(--snc-primary-color)',
    description: 'Фон отмеченного чекбокса.'
  }
]
</script>

# SncCheckbox

Флажок выбора с поддержкой бинарного режима (`binary`), множественного выбора в массив, неопределённого состояния (`indeterminate`) и размеров.

## Импорт

```ts
import { SncCheckbox } from 'ui-kit-sncard'
// или точечно
import SncCheckbox from 'ui-kit-sncard/checkbox'
```

## Интерактивный Playground

<SncPlayground component-name="SncCheckbox" :controls="playgroundControls">
  <template #default="{ values }">
    <div style="display: flex; align-items: center; gap: 0.5rem">
      <SncCheckbox
        v-model="playgroundVal"
        input-id="cb-pg"
        binary
        :size="(values.size || undefined) as any"
        :variant="values.variant as any"
        :indeterminate="Boolean(values.indeterminate)"
        :invalid="Boolean(values.invalid)"
        :disabled="Boolean(values.disabled)"
        @update:indeterminate="values.indeterminate = $event"
      />
      <label for="cb-pg">Включить опцию</label>
    </div>
  </template>
</SncPlayground>

## Примеры

### Бинарный режим и `indeterminate`

<Demo title="Binary & Indeterminate" :code="binaryCode">
  <div style="display: flex; flex-wrap: wrap; gap: 1.25rem">
    <div style="display: flex; align-items: center; gap: 0.5rem">
      <SncCheckbox v-model="agreed" input-id="cb-agree" binary />
      <label for="cb-agree">Согласен с условиями</label>
    </div>
    <div style="display: flex; align-items: center; gap: 0.5rem">
      <SncCheckbox v-model:indeterminate="partial" :model-value="false" input-id="cb-ind" binary />
      <label for="cb-ind">Частично выбрано</label>
    </div>
  </div>
</Demo>

### Группа (массив значений)

<Demo title="Multiple Values" :code="groupCode">
  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 1rem">
    <div style="display: flex; align-items: center; gap: 0.5rem">
      <SncCheckbox v-model="selectedCities" input-id="city-msk" value="Москва" />
      <label for="city-msk">Москва</label>
    </div>
    <div style="display: flex; align-items: center; gap: 0.5rem">
      <SncCheckbox v-model="selectedCities" input-id="city-spb" value="Санкт-Петербург" />
      <label for="city-spb">Санкт-Петербург</label>
    </div>
    <div style="display: flex; align-items: center; gap: 0.5rem">
      <SncCheckbox v-model="selectedCities" input-id="city-kzn" value="Казань" />
      <label for="city-kzn">Казань</label>
    </div>
    <span style="opacity: 0.75">Выбрано: {{ selectedCities.join(', ') || '—' }}</span>
  </div>
</Demo>

## API

<ApiTable component="SncCheckbox" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Использует нативный `<input type="checkbox">` с `aria-checked` (`true` / `false` / `mixed`).
- Переключается клавишей `Space`, поддерживает фокус-кольцо `:focus-visible`.
