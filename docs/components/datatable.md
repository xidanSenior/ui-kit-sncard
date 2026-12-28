<script setup lang="ts">
import { ref } from 'vue'
import {
  FilterMatchMode,
  SncColumn,
  SncDataTable,
  SncInputText,
  SncTag
} from 'ui-kit-sncard'

const selected = ref<unknown[]>([])
const expandedRows = ref<Record<string, boolean>>({})
const filters = ref({
  global: { value: '', matchMode: FilterMatchMode.CONTAINS }
})

const items = [
  { id: 1, code: 'SN-101', name: 'Терминал оплаты T1', category: 'Оборудование', price: 24500, status: 'В наличии' },
  { id: 2, code: 'SN-102', name: 'Сканер штрихкодов S4', category: 'Оборудование', price: 8900, status: 'В наличии' },
  { id: 3, code: 'SN-201', name: 'Чековая лента 80мм', category: 'Расходники', price: 180, status: 'Мало' },
  { id: 4, code: 'SN-202', name: 'Бесконтактная карта MIFARE', category: 'Расходники', price: 95, status: 'В наличии' },
  { id: 5, code: 'SN-301', name: 'Принтер этикеток P2', category: 'Оборудование', price: 15200, status: 'Нет' },
  { id: 6, code: 'SN-302', name: 'Стойка крепления', category: 'Аксессуары', price: 3400, status: 'В наличии' }
]

const playgroundControls = [
  { name: 'stripedRows', label: 'stripedRows', type: 'boolean' as const, default: true },
  { name: 'showGridlines', label: 'showGridlines', type: 'boolean' as const, default: false },
  { name: 'rowHover', label: 'rowHover', type: 'boolean' as const, default: true },
  { name: 'paginator', label: 'paginator', type: 'boolean' as const, default: true },
  {
    name: 'size',
    label: 'size',
    type: 'select' as const,
    options: ['', 'small', 'large'],
    default: ''
  }
]

const basicCode = `<SncDataTable :value="items" data-key="id" v-model:selection="selected" v-model:expanded-rows="expandedRows" v-model:filters="filters" :global-filter-fields="['code', 'name', 'category']" paginator :rows="4" striped-rows removable-sort>
  <template #header>
    <SncInputText v-model="filters.global.value" placeholder="Глобальный поиск..." />
  </template>
  <SncColumn selection-mode="multiple" />
  <SncColumn expander />
  <SncColumn field="code" header="Код" sortable />
  <SncColumn field="name" header="Название" sortable />
  <SncColumn field="price" header="Цена, ₽" sortable />
  <template #expansion="{ data }">Подробности по позиции {{ data.code }}</template>
</SncDataTable>`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер таблицы.' },
  { name: 'tableContainer', element: 'div', description: 'Область прокрутки таблицы.' },
  { name: 'thead', element: 'thead', description: 'Заголовок таблицы.' },
  { name: 'bodyRow', element: 'tr', description: 'Строка данных.' },
  { name: 'pcPaginator', element: 'SncPaginator', description: 'Встроенный пагинатор.' }
]

const cssTokens = [
  { name: '--snc-datatable-border-color', defaultValue: 'var(--snc-content-border-color)', description: 'Цвет границ таблицы.' },
  { name: '--snc-datatable-row-toggle-button-size', defaultValue: '1.75rem', description: 'Размер кнопки раскрытия строки.' }
]
</script>

# SncDataTable

Полнофункциональная таблица данных с декларативными колонками (`SncColumn`, `SncColumnGroup`, `SncRow`), сортировкой (`single`/`multiple`), фильтрацией (`FilterMatchMode`), пагинацией, выбором и раскрытием строк, группировкой `subheader` и серверным `lazy`-режимом.

## Импорт

```ts
import { SncDataTable, SncColumn, SncColumnGroup, SncRow, FilterMatchMode } from 'ui-kit-sncard'
```

## Интерактивный Playground

<SncPlayground component-name="SncDataTable" :controls="playgroundControls">
  <template #default="{ values }">
    <SncDataTable :value="items" data-key="id" :striped-rows="Boolean(values.stripedRows)" :show-gridlines="Boolean(values.showGridlines)" :row-hover="Boolean(values.rowHover)" :paginator="Boolean(values.paginator)" :rows="4" :size="(values.size || undefined) as any" removable-sort style="width: 100%">
      <SncColumn field="code" header="Код" sortable />
      <SncColumn field="name" header="Название" sortable />
      <SncColumn field="category" header="Категория" sortable />
      <SncColumn field="price" header="Цена, ₽" sortable />
    </SncDataTable>
  </template>
</SncPlayground>

## Примеры

### Выбор строк, раскрытие, глобальный поиск и кастомные ячейки

<Demo title="Full Featured" :code="basicCode">
  <SncDataTable v-model:selection="selected" v-model:expanded-rows="expandedRows" v-model:filters="filters" :value="items" data-key="id" :global-filter-fields="['code', 'name', 'category']" paginator :rows="4" striped-rows removable-sort style="width: 100%">
    <template #header>
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; flex-wrap: wrap">
        <strong>Каталог позиций (выбрано: {{ selected.length }})</strong>
        <SncInputText v-model="filters.global.value" placeholder="Поиск..." size="small" />
      </div>
    </template>
    <SncColumn selection-mode="multiple" />
    <SncColumn expander />
    <SncColumn field="code" header="Код" sortable />
    <SncColumn field="name" header="Название" sortable />
    <SncColumn field="status" header="Статус">
      <template #body="{ data }">
        <SncTag :value="data.status" :severity="data.status === 'В наличии' ? 'success' : data.status === 'Мало' ? 'warn' : 'danger'" />
      </template>
    </SncColumn>
    <SncColumn field="price" header="Цена, ₽" sortable />
    <template #expansion="{ data }">
      <div>Категория: <strong>{{ data.category }}</strong> — артикул {{ data.code }}</div>
    </template>
  </SncDataTable>
</Demo>

## API

<ApiTable component="SncDataTable" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Заголовки сортируемых колонок обновляют `aria-sort="ascending | descending | none"`.
- Кнопки раскрытия строк и чекбоксы выбора используют `aria-expanded`, `aria-checked` и русские `aria-label` из локали `SncUI`.
