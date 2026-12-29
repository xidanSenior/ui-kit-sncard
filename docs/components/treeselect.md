<script setup lang="ts">
import { ref } from 'vue'
import { SncTreeSelect } from 'ui-kit-sncard'

const selected = ref<Record<string, boolean | { checked?: boolean; partialChecked?: boolean }> | null>(null)
const chipsVal = ref<Record<string, boolean | { checked?: boolean; partialChecked?: boolean }> | null>({
  '0-0': { checked: true, partialChecked: false },
  '0': { checked: false, partialChecked: true }
})

const options = [
  {
    key: '0',
    label: 'Инфраструктура',
    children: [
      { key: '0-0', label: 'Терминалы' },
      { key: '0-1', label: 'Серверы' }
    ]
  },
  {
    key: '1',
    label: 'Сервисы',
    children: [
      { key: '1-0', label: 'Биллинг' },
      { key: '1-1', label: 'Аналитика' }
    ]
  }
]

const playgroundControls = [
  {
    name: 'selectionMode',
    label: 'selectionMode',
    type: 'select' as const,
    options: ['single', 'multiple', 'checkbox'],
    default: 'single'
  },
  {
    name: 'display',
    label: 'display',
    type: 'select' as const,
    options: ['comma', 'chip'],
    default: 'comma'
  },
  { name: 'filter', label: 'filter', type: 'boolean' as const, default: true },
  { name: 'showClear', label: 'showClear', type: 'boolean' as const, default: true },
  { name: 'disabled', label: 'disabled', type: 'boolean' as const, default: false }
]

const chipsCode = `<SncTreeSelect v-model="selected" :options="options" selection-mode="checkbox" display="chip" filter show-clear placeholder="Выберите разделы" />`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер поля.' },
  { name: 'overlay', element: 'div', description: 'Выпадающая панель с SncTree.' },
  { name: 'chip', element: 'span', description: 'Чип выбранного узла при display="chip".' }
]

const cssTokens = [
  { name: '--snc-treeselect-background', defaultValue: 'var(--snc-form-field-background)', description: 'Фон поля выбора.' }
]
</script>

# SncTreeSelect

Поле выбора иерархических значений с выпадающим `SncTree`, режимами `display="comma"` / `display="chip"`, поиском и очисткой (`showClear`).

## Импорт

```ts
import { SncTreeSelect } from 'ui-kit-sncard'
// или точечно
import SncTreeSelect from 'ui-kit-sncard/treeselect'
```

## Интерактивный Playground

<SncPlayground component-name="SncTreeSelect" :controls="playgroundControls">
  <template #default="{ values }">
    <SncTreeSelect v-model="selected" :options="options" :selection-mode="(values.selectionMode as any)" :display="(values.display as any)" :filter="Boolean(values.filter)" :show-clear="Boolean(values.showClear)" :disabled="Boolean(values.disabled)" placeholder="Выберите элемент" style="width: 20rem; max-width: 100%" />
  </template>
</SncPlayground>

## Примеры

### Множественный выбор с чипами (`checkbox` + `chip`)

<Demo title="Checkbox Chips" :code="chipsCode">
  <SncTreeSelect v-model="chipsVal" :options="options" selection-mode="checkbox" display="chip" filter show-clear placeholder="Выберите разделы" style="width: 20rem; max-width: 100%" />
</Demo>

## API

<ApiTable component="SncTreeSelect" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Триггер имеет `role="combobox"`, `aria-haspopup="tree"`, `aria-expanded`; закрывается по `Escape` с возвратом фокуса.
