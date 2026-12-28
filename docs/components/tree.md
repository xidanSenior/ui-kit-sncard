<script setup lang="ts">
import { ref } from 'vue'
import { SncTree } from 'ui-kit-sncard'
import { SncIconFileText, SncIconFolder } from 'ui-kit-sncard/icons'

const expandedKeys = ref<Record<string, boolean>>({ '0': true })
const selectionKeys = ref<Record<string, boolean | { checked?: boolean; partialChecked?: boolean }>>({})

const nodes = [
  {
    key: '0',
    label: 'Документы',
    icon: SncIconFolder,
    children: [
      { key: '0-0', label: 'Договор.pdf', icon: SncIconFileText },
      { key: '0-1', label: 'Спецификация.docx', icon: SncIconFileText }
    ]
  },
  {
    key: '1',
    label: 'Проекты',
    icon: SncIconFolder,
    children: [
      { key: '1-0', label: 'UI Kit', icon: SncIconFileText },
      { key: '1-1', label: 'Портал', icon: SncIconFileText }
    ]
  }
]

const playgroundControls = [
  {
    name: 'selectionMode',
    label: 'selectionMode',
    type: 'select' as const,
    options: ['single', 'multiple', 'checkbox'],
    default: 'checkbox'
  },
  { name: 'filter', label: 'filter', type: 'boolean' as const, default: true },
  {
    name: 'filterMode',
    label: 'filterMode',
    type: 'select' as const,
    options: ['lenient', 'strict'],
    default: 'lenient'
  },
  { name: 'loading', label: 'loading', type: 'boolean' as const, default: false }
]

const basicCode = `<SncTree v-model:selection-keys="selectionKeys" v-model:expanded-keys="expandedKeys" :value="nodes" selection-mode="checkbox" filter />`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер дерева.' },
  { name: 'node', element: 'li', description: 'Элемент узла (role="treeitem").' },
  { name: 'nodeContent', element: 'div', description: 'Интерактивная строка узла.' },
  { name: 'nodeCheckbox', element: 'span', description: 'Индикатор чекбокса в режиме checkbox.' }
]

const cssTokens = [
  { name: '--snc-tree-indent', defaultValue: '1.25rem', description: 'Отступ вложенного уровня.' },
  { name: '--snc-tree-node-selected-background', defaultValue: 'var(--snc-highlight-background)', description: 'Фон выбранного узла.' }
]
</script>

# SncTree

Иерархическое дерево с режимами выбора (`single`, `multiple`, `checkbox` с каскадным и частичным состоянием), встроенной фильтрацией (`lenient`/`strict`), слотами `#default`/`#togglericon` и состоянием загрузки.

## Импорт

```ts
import { SncTree } from 'ui-kit-sncard'
// или точечно
import SncTree from 'ui-kit-sncard/tree'
```

## Интерактивный Playground

<SncPlayground component-name="SncTree" :controls="playgroundControls">
  <template #default="{ values }">
    <SncTree v-model:selection-keys="selectionKeys" v-model:expanded-keys="expandedKeys" :value="nodes" :selection-mode="(values.selectionMode as any)" :filter="Boolean(values.filter)" :filter-mode="(values.filterMode as any)" :loading="Boolean(values.loading)" style="width: 100%" />
  </template>
</SncPlayground>

## Примеры

### Выбор с чекбоксами и фильтрацией

<Demo title="Checkbox & Filter" :code="basicCode">
  <SncTree v-model:selection-keys="selectionKeys" v-model:expanded-keys="expandedKeys" :value="nodes" selection-mode="checkbox" filter style="width: 100%" />
</Demo>

## API

<ApiTable component="SncTree" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Использует `role="tree"`, `role="treeitem"`, `role="group"`, `aria-expanded`, `aria-selected`, `aria-level`, `aria-checked="mixed"` для частичного выбора.
- Клавиатура: `ArrowRight` — раскрыть узел, `ArrowLeft` — свернуть, `Enter`/`Space` — выбрать.
