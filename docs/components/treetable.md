<script setup lang="ts">
import { ref } from 'vue'
import { SncColumn, SncTreeTable } from 'ui-kit-sncard'

const expandedKeys = ref<Record<string, boolean>>({ '0': true })
const selectionKeys = ref<Record<string, boolean | { checked?: boolean; partialChecked?: boolean }>>({})

const nodes = [
  {
    key: '0',
    data: { name: 'Платформа', owner: 'Иванов', budget: '1 200 000 ₽' },
    children: [
      { key: '0-0', data: { name: 'API шлюз', owner: 'Петров', budget: '700 000 ₽' } },
      { key: '0-1', data: { name: 'Хранилище', owner: 'Сидорова', budget: '500 000 ₽' } }
    ]
  },
  {
    key: '1',
    data: { name: 'Веб-кабинет', owner: 'Смирнов', budget: '850 000 ₽' },
    children: [
      { key: '1-0', data: { name: 'UI Kit', owner: 'Смирнов', budget: '450 000 ₽' } },
      { key: '1-1', data: { name: 'Аналитика', owner: 'Козлова', budget: '400 000 ₽' } }
    ]
  }
]

const basicCode = `<SncTreeTable :value="nodes" v-model:expanded-keys="expandedKeys" v-model:selection-keys="selectionKeys" selection-mode="checkbox" show-gridlines>
  <SncColumn field="name" header="Направление" expander sortable />
  <SncColumn field="owner" header="Ответственный" sortable />
  <SncColumn field="budget" header="Бюджет" />
</SncTreeTable>`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер таблицы-дерева.' },
  { name: 'bodyRow', element: 'tr', description: 'Строка узла дерева.' },
  { name: 'nodeToggleButton', element: 'button', description: 'Кнопка раскрытия дочерних строк.' }
]

const cssTokens = [
  { name: '--snc-treetable-border-color', defaultValue: 'var(--snc-content-border-color)', description: 'Цвет границ таблицы.' }
]
</script>

# SncTreeTable

Табличное отображение иерархических данных (`SncTreeNode[]`) с декларативными `SncColumn`, раскрытием веток, выбором (`single`/`multiple`/`checkbox`), сортировкой, фильтрацией и пагинацией.

## Импорт

```ts
import { SncTreeTable, SncColumn } from 'ui-kit-sncard'
```

## Примеры

### Древовидная таблица с чекбоксами и сортировкой

<Demo title="Checkbox & Sort" :code="basicCode">
  <SncTreeTable v-model:expanded-keys="expandedKeys" v-model:selection-keys="selectionKeys" :value="nodes" selection-mode="checkbox" show-gridlines style="width: 100%">
    <SncColumn field="name" header="Направление" expander sortable />
    <SncColumn field="owner" header="Ответственный" sortable />
    <SncColumn field="budget" header="Бюджет" />
  </SncTreeTable>
</Demo>

## API

<ApiTable component="SncTreeTable" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Таблица помечена `role="treegrid"`, строки имеют `aria-level`, `aria-expanded` и `aria-selected`.
