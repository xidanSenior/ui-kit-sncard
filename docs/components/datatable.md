<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  FilterMatchMode,
  SncButton,
  SncColumn,
  SncColumnGroup,
  SncDataTable,
  SncInputNumber,
  SncInputText,
  SncRow,
  SncSelectButton,
  SncTag
} from 'ui-kit-sncard'
import { SncIconDownload } from 'ui-kit-sncard/icons'

interface ProductRow {
  id: number
  code: string
  name: string
  category: string
  price: number
  quantity: number
  status: 'В наличии' | 'Мало' | 'Нет'
}

const items: ProductRow[] = [
  { id: 1, code: 'SN-101', name: 'Терминал оплаты T1', category: 'Оборудование', price: 24500, quantity: 12, status: 'В наличии' },
  { id: 2, code: 'SN-102', name: 'Сканер штрихкодов S4', category: 'Оборудование', price: 8900, quantity: 8, status: 'В наличии' },
  { id: 3, code: 'SN-103', name: 'Принтер этикеток P2', category: 'Оборудование', price: 15200, quantity: 0, status: 'Нет' },
  { id: 4, code: 'SN-201', name: 'Чековая лента 80мм', category: 'Расходники', price: 180, quantity: 3, status: 'Мало' },
  { id: 5, code: 'SN-202', name: 'Бесконтактная карта MIFARE', category: 'Расходники', price: 95, quantity: 450, status: 'В наличии' },
  { id: 6, code: 'SN-203', name: 'Термоэтикетка 58×40', category: 'Расходники', price: 240, quantity: 25, status: 'В наличии' },
  { id: 7, code: 'SN-301', name: 'Стойка крепления', category: 'Аксессуары', price: 3400, quantity: 6, status: 'В наличии' },
  { id: 8, code: 'SN-302', name: 'Защитный чехол T1', category: 'Аксессуары', price: 1150, quantity: 2, status: 'Мало' }
]

// Состояние для примеров
const sizeOption = ref<string>('default')
const sizeOptions = [
  { label: 'Small', value: 'small' },
  { label: 'Normal', value: 'default' },
  { label: 'Large', value: 'large' }
]

const selectedSingle = ref<ProductRow | null>(null)
const selectedMultiple = ref<ProductRow[]>([])
const expandedRows = ref<Record<string, boolean>>({})
const expandedRowGroups = ref<unknown[]>(['Оборудование'])

// Редактирование ячеек и строк
const cellEditItems = ref<ProductRow[]>(items.slice(0, 5).map((item) => ({ ...item })))
const rowEditItems = ref<ProductRow[]>(items.slice(0, 5).map((item) => ({ ...item })))
const editingRows = ref<ProductRow[]>([])

function onCellEditComplete(event: { data: unknown; newValue: unknown; field: string }) {
  const row = event.data as Record<string, unknown>
  if (event.newValue !== null && event.newValue !== undefined && event.newValue !== '') {
    row[event.field] = event.newValue
  }
}

function onRowEditSave(event: { newData: unknown; index: number }) {
  rowEditItems.value[event.index] = event.newData as ProductRow
}

// Reorder колонок и строк
const reorderItems = ref<ProductRow[]>(items.slice(0, 5).map((item) => ({ ...item })))
function onRowReorder(event: { value: unknown[] }) {
  reorderItems.value = event.value as ProductRow[]
}

// Экспорт CSV
const exportTableRef = ref<InstanceType<typeof SncDataTable> | null>(null)
function onExportCSV() {
  exportTableRef.value?.exportCSV()
}

// Контекстное меню
const contextMenuSelection = ref<ProductRow | null>(null)
const lastContextAction = ref<string>('')
function onRowContextMenu(event: { data: unknown }) {
  const row = event.data as ProductRow
  lastContextAction.value = `ПКМ по позиции: ${row.code} — ${row.name}`
}

// Закреплённые строки и виртуальный скролл
const frozenSummary = ref<ProductRow[]>([
  { id: 0, code: 'TOP-001', name: 'Флагманский терминал (закреплён)', category: 'Оборудование', price: 39900, quantity: 50, status: 'В наличии' }
])
const virtualRows = Array.from({ length: 1000 }, (_, i) => ({
  id: i + 1,
  code: `SN-${1000 + i}`,
  name: `Позиция каталога #${i + 1}`,
  category: i % 3 === 0 ? 'Оборудование' : i % 3 === 1 ? 'Расходники' : 'Аксессуары',
  price: 500 + (i % 50) * 150,
  quantity: (i * 7) % 100,
  status: i % 5 === 0 ? 'Мало' : 'В наличии'
}))

const filters = ref({
  global: { value: '', matchMode: FilterMatchMode.CONTAINS },
  name: { value: '', matchMode: FilterMatchMode.CONTAINS },
  category: { value: '', matchMode: FilterMatchMode.CONTAINS }
})

const menuFilters = ref({
  name: { value: '', matchMode: FilterMatchMode.CONTAINS },
  category: { value: '', matchMode: FilterMatchMode.CONTAINS }
})

const totalRevenue = computed(() =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0)
)
const totalQty = computed(() => items.reduce((sum, item) => sum + item.quantity, 0))

function countCategoryItems(category: string): number {
  return items.filter((item) => item.category === category).length
}

function sumCategoryValue(category: string): number {
  return items
    .filter((item) => item.category === category)
    .reduce((sum, item) => sum + item.price, 0)
}

function formatRub(val: number): string {
  return `${val.toLocaleString('ru-RU')} ₽`
}

function statusSeverity(status: ProductRow['status']): 'success' | 'warn' | 'danger' {
  if (status === 'В наличии') return 'success'
  if (status === 'Мало') return 'warn'
  return 'danger'
}

function rowStyleByStock(data: unknown): Record<string, string> | undefined {
  const row = data as ProductRow
  if (row.quantity === 0) {
    return { opacity: '0.6' }
  }
  return undefined
}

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

const basicCode = `<SncDataTable :value="items" data-key="id">
  <SncColumn field="code" header="Код" />
  <SncColumn field="name" header="Название" />
  <SncColumn field="category" header="Категория" />
  <SncColumn field="quantity" header="Остаток" />
</SncDataTable>`

const sizeCode = `<SncDataTable :value="items" :size="size === 'default' ? undefined : size" striped-rows show-gridlines>
  <SncColumn field="code" header="Код" />
  <SncColumn field="name" header="Название" />
  <SncColumn field="category" header="Категория" />
  <SncColumn field="price" header="Цена" />
</SncDataTable>`

const paginationCode = `<SncDataTable :value="items" paginator :rows="4" :rows-per-page-options="[4, 8]" striped-rows>
  <SncColumn field="code" header="Код" />
  <SncColumn field="name" header="Название" />
  <SncColumn field="category" header="Категория" />
  <SncColumn field="price" header="Цена" />
</SncDataTable>`

const sortCode = `<SncDataTable :value="items" sort-mode="multiple" removable-sort>
  <SncColumn field="code" header="Код" sortable />
  <SncColumn field="name" header="Название" sortable />
  <SncColumn field="category" header="Категория" sortable />
  <SncColumn field="price" header="Цена" sortable />
</SncDataTable>`

const filterCode = `<SncDataTable v-model:filters="filters" :value="items" :global-filter-fields="['code', 'name', 'category']" filter-display="row">
  <template #header>
    <SncInputText v-model="filters.global.value" placeholder="Глобальный поиск..." size="small" />
  </template>
  <SncColumn field="code" header="Код" />
  <SncColumn field="name" header="Название">
    <template #filter="{ filterModel, filterCallback }">
      <SncInputText v-model="filterModel.value" placeholder="Фильтр..." size="small" @input="filterCallback()" />
    </template>
  </SncColumn>
  <SncColumn field="category" header="Категория">
    <template #filter="{ filterModel, filterCallback }">
      <SncInputText v-model="filterModel.value" placeholder="Категория..." size="small" @input="filterCallback()" />
    </template>
  </SncColumn>
</SncDataTable>`

const filterMenuCode = `<SncDataTable v-model:filters="menuFilters" :value="items" data-key="id" filter-display="menu">
  <SncColumn field="code" header="Код" />
  <SncColumn field="name" header="Название">
    <template #filter="{ filterModel }">
      <SncInputText v-model="filterModel.value" placeholder="Название..." size="small" fluid />
    </template>
  </SncColumn>
  <SncColumn field="category" header="Категория">
    <template #filter="{ filterModel }">
      <SncInputText v-model="filterModel.value" placeholder="Категория..." size="small" fluid />
    </template>
  </SncColumn>
</SncDataTable>`

const conditionalStyleCode = `<SncDataTable :value="items" data-key="id" :row-style="rowStyleByStock">
  <SncColumn field="code" header="Код" />
  <SncColumn field="name" header="Название" />
  <SncColumn field="quantity" header="Остаток" />
  <SncColumn field="status" header="Статус" />
</SncDataTable>`

const selectionCode = `<SncDataTable v-model:selection="selectedMultiple" :value="items" data-key="id">
  <SncColumn selection-mode="multiple" />
  <SncColumn field="code" header="Код" />
  <SncColumn field="name" header="Название" />
  <SncColumn field="category" header="Категория" />
</SncDataTable>`

const expansionCode = `<SncDataTable v-model:expanded-rows="expandedRows" :value="items" data-key="id">
  <SncColumn expander />
  <SncColumn field="code" header="Код" />
  <SncColumn field="name" header="Название" />
  <SncColumn field="price" header="Цена" />
  <template #expansion="{ data }">
    Подробности по позиции {{ data.code }} — категория «{{ data.category }}», остаток {{ data.quantity }} шт.
  </template>
</SncDataTable>`

const rowGroupSubheaderCode = `<SncDataTable :value="items" row-group-mode="subheader" group-rows-by="category" sort-mode="single" sort-field="category" :sort-order="1">
  <SncColumn field="code" header="Код" />
  <SncColumn field="name" header="Название" />
  <SncColumn field="status" header="Статус" />
  <SncColumn field="price" header="Цена" />
  <template #groupheader="{ data }">
    <span>{{ data.category }}</span>
  </template>
  <template #groupfooter="{ data }">
    <span>Всего позиций в группе: {{ countCategoryItems(data.category) }}</span>
  </template>
</SncDataTable>`

const rowGroupExpandableCode = `<SncDataTable
  v-model:expanded-row-groups="expandedRowGroups"
  :value="items"
  row-group-mode="subheader"
  group-rows-by="category"
  expandable-row-groups
  sort-mode="single"
  sort-field="category"
  :sort-order="1"
>
  <SncColumn field="code" header="Код" />
  <SncColumn field="name" header="Название" />
  <SncColumn field="price" header="Цена" />
  <template #groupheader="{ data }">
    <span>{{ data.category }} ({{ countCategoryItems(data.category) }})</span>
  </template>
</SncDataTable>`

const rowGroupRowspanCode = `<SncDataTable :value="items" row-group-mode="rowspan" group-rows-by="category" sort-mode="single" sort-field="category" :sort-order="1" show-gridlines>
  <SncColumn field="category" header="Категория" />
  <SncColumn field="code" header="Код" />
  <SncColumn field="name" header="Название" />
  <SncColumn field="price" header="Цена" />
</SncDataTable>`

const columnGroupCode = `<SncDataTable :value="items" show-gridlines>
  <SncColumnGroup type="header">
    <SncRow>
      <SncColumn header="Товар" :rowspan="2" />
      <SncColumn header="Склад и стоимость" :colspan="3" />
    </SncRow>
    <SncRow>
      <SncColumn header="Категория" />
      <SncColumn header="Остаток" />
      <SncColumn header="Цена" />
    </SncRow>
  </SncColumnGroup>
  <SncColumn field="name" />
  <SncColumn field="category" />
  <SncColumn field="quantity" />
  <SncColumn field="price" />
  <SncColumnGroup type="footer">
    <SncRow>
      <SncColumn footer="Итого:" :colspan="2" />
      <SncColumn :footer="String(totalQty)" />
      <SncColumn :footer="formatRub(totalRevenue)" />
    </SncRow>
  </SncColumnGroup>
</SncDataTable>`

const scrollCode = `<SncDataTable :value="items" scrollable scroll-height="260px">
  <SncColumn field="code" header="Код" frozen style="min-width: 110px" />
  <SncColumn field="name" header="Название" style="min-width: 260px" />
  <SncColumn field="category" header="Категория" style="min-width: 180px" />
  <SncColumn field="quantity" header="Остаток" style="min-width: 120px" />
  <SncColumn field="price" header="Цена" style="min-width: 140px" />
</SncDataTable>`

const cellEditCode = `<SncDataTable :value="items" data-key="id" edit-mode="cell" @cell-edit-complete="onCellEditComplete">
  <SncColumn field="code" header="Код" />
  <SncColumn field="name" header="Название">
    <template #editor="{ data, field }">
      <SncInputText v-model="data[field]" size="small" fluid />
    </template>
  </SncColumn>
  <SncColumn field="price" header="Цена">
    <template #editor="{ data, field }">
      <SncInputNumber v-model="data[field]" size="small" fluid />
    </template>
  </SncColumn>
</SncDataTable>`

const rowEditCode = `<SncDataTable v-model:editing-rows="editingRows" :value="items" data-key="id" edit-mode="row" @row-edit-save="onRowEditSave">
  <SncColumn field="code" header="Код" />
  <SncColumn field="name" header="Название">
    <template #editor="{ data, field }">
      <SncInputText v-model="data[field]" size="small" fluid />
    </template>
  </SncColumn>
  <SncColumn field="price" header="Цена">
    <template #editor="{ data, field }">
      <SncInputNumber v-model="data[field]" size="small" fluid />
    </template>
  </SncColumn>
  <SncColumn row-editor style="width: 6rem" />
</SncDataTable>`

const resizeCode = `<SncDataTable :value="items" resizable-columns column-resize-mode="fit" show-gridlines>
  <SncColumn field="code" header="Код" />
  <SncColumn field="name" header="Название" />
  <SncColumn field="category" header="Категория" />
  <SncColumn field="price" header="Цена" />
</SncDataTable>`

const reorderCode = `<SncDataTable :value="reorderItems" data-key="id" reorderable-columns @row-reorder="onRowReorder">
  <SncColumn row-reorder style="width: 3rem" />
  <SncColumn field="code" header="Код" />
  <SncColumn field="name" header="Название" />
  <SncColumn field="category" header="Категория" />
  <SncColumn field="price" header="Цена" />
</SncDataTable>`

const exportCode = `<SncDataTable ref="dt" :value="items" export-filename="catalog" csv-separator=";">
  <template #header>
    <SncButton label="Экспорт CSV" :icon="SncIconDownload" size="small" @click="dt?.exportCSV()" />
  </template>
  <SncColumn field="code" header="Код" />
  <SncColumn field="name" header="Название" />
  <SncColumn field="price" header="Цена" />
</SncDataTable>`

const contextMenuCode = `<SncDataTable v-model:context-menu-selection="selectedRow" :value="items" data-key="id" context-menu @row-contextmenu="onRowContextMenu">
  <SncColumn field="code" header="Код" />
  <SncColumn field="name" header="Название" />
  <SncColumn field="category" header="Категория" />
</SncDataTable>`

const statefulCode = `<SncDataTable :value="items" data-key="id" paginator :rows="4" state-storage="session" state-key="snc-dt-demo-state">
  <SncColumn field="code" header="Код" sortable />
  <SncColumn field="name" header="Название" sortable />
  <SncColumn field="price" header="Цена" sortable />
</SncDataTable>`

const virtualCode = `<SncDataTable :value="virtualRows" :frozen-value="frozenSummary" data-key="id" scrollable scroll-height="280px" :virtual-scroller-options="{ itemSize: 44 }">
  <SncColumn field="code" header="Код" />
  <SncColumn field="name" header="Название" />
  <SncColumn field="category" header="Категория" />
  <SncColumn field="price" header="Цена" />
</SncDataTable>`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер таблицы.' },
  { name: 'tableContainer', element: 'div', description: 'Область прокрутки таблицы.' },
  { name: 'thead', element: 'thead', description: 'Заголовок таблицы.' },
  { name: 'columnResizer', element: 'span', description: 'Хэндл изменения ширины колонки.' },
  { name: 'frozenTbody', element: 'tbody', description: 'Секция закреплённых сверху строк.' },
  { name: 'bodyRow', element: 'tr', description: 'Строка данных.' },
  { name: 'rowEditorInit', element: 'button', description: 'Кнопка запуска редактирования строки.' },
  { name: 'rowEditorSave', element: 'button', description: 'Кнопка сохранения редактируемой строки.' },
  { name: 'rowEditorCancel', element: 'button', description: 'Кнопка отмены редактирования строки.' },
  { name: 'rowReorderHandle', element: 'span', description: 'Ручка перетаскивания строки.' },
  { name: 'rowGroupHeader', element: 'tr', description: 'Строка заголовка группы.' },
  { name: 'rowGroupHeaderCell', element: 'td', description: 'Ячейка заголовка группы.' },
  { name: 'rowGroupToggler', element: 'button', description: 'Кнопка сворачивания группы.' },
  { name: 'rowGroupFooter', element: 'tr', description: 'Строка подвала группы.' },
  { name: 'pcPaginator', element: 'SncPaginator', description: 'Встроенный пагинатор.' }
]

const cssTokens = [
  { name: '--snc-datatable-border-color', defaultValue: 'var(--snc-content-border-color)', description: 'Цвет границ таблицы.' },
  { name: '--snc-datatable-row-striped-background', defaultValue: 'var(--snc-surface-50)', description: 'Фон чётных строк при stripedRows.' },
  { name: '--snc-datatable-row-group-background', defaultValue: 'var(--snc-surface-50)', description: 'Фон заголовков и подвалов групп строк.' },
  { name: '--snc-datatable-row-toggle-button-size', defaultValue: '1.75rem', description: 'Размер кнопки раскрытия строки и группы.' }
]
</script>

# SncDataTable

Полнофункциональная таблица данных с декларативными колонками (`SncColumn`, `SncColumnGroup`, `SncRow`), сортировкой (`single`/`multiple`), фильтрацией (`FilterMatchMode`), пагинацией, выбором и раскрытием строк, группировкой (`subheader`, `expandableRowGroups`, `rowspan`), фиксированными колонками и серверным `lazy`-режимом.

## Импорт

```ts
import { SncDataTable, SncColumn, SncColumnGroup, SncRow, FilterMatchMode } from 'ui-kit-sncard'
```

## Интерактивный Playground

<SncPlayground component-name="SncDataTable" :controls="playgroundControls">
  <template #default="{ values }">
    <SncDataTable
      :value="items"
      data-key="id"
      :striped-rows="Boolean(values.stripedRows)"
      :show-gridlines="Boolean(values.showGridlines)"
      :row-hover="Boolean(values.rowHover)"
      :paginator="Boolean(values.paginator)"
      :rows="4"
      :size="(values.size || undefined) as any"
      removable-sort
    >
      <SncColumn field="code" header="Код" sortable />
      <SncColumn field="name" header="Название" sortable />
      <SncColumn field="category" header="Категория" sortable />
      <SncColumn field="price" header="Цена" sortable>
        <template #body="{ data }">{{ formatRub((data as ProductRow).price) }}</template>
      </SncColumn>
    </SncDataTable>
  </template>
</SncPlayground>

## Базовая таблица {#basic}

Передайте массив объектов в `:value` и опишите колонки через `SncColumn`.

<Demo title="Basic" :code="basicCode">
  <SncDataTable :value="items.slice(0, 5)" data-key="id">
    <SncColumn field="code" header="Код" />
    <SncColumn field="name" header="Название" />
    <SncColumn field="category" header="Категория" />
    <SncColumn field="quantity" header="Остаток" />
  </SncDataTable>
</Demo>

## Размеры, сетка и полосы {#size}

Пропсы `size` (`small` / `large`), `showGridlines` и `stripedRows` управляют плотностью и оформлением таблицы.

<Demo title="Size, Gridlines & Striped" :code="sizeCode">
  <div style="display: flex; justify-content: center; margin-bottom: 1rem">
    <SncSelectButton v-model="sizeOption" :options="sizeOptions" option-label="label" option-value="value" :allow-empty="false" />
  </div>
  <SncDataTable
    :value="items.slice(0, 5)"
    data-key="id"
    :size="(sizeOption === 'default' ? undefined : sizeOption) as any"
    striped-rows
    show-gridlines
  >
    <SncColumn field="code" header="Код" />
    <SncColumn field="name" header="Название" />
    <SncColumn field="category" header="Категория" />
    <SncColumn field="price" header="Цена">
      <template #body="{ data }">{{ formatRub((data as ProductRow).price) }}</template>
    </SncColumn>
  </SncDataTable>
</Demo>

## Пагинация {#pagination}

Включите `paginator` и задайте `:rows` и `:rows-per-page-options`.

<Demo title="Pagination" :code="paginationCode">
  <SncDataTable :value="items" data-key="id" paginator :rows="4" :rows-per-page-options="[4, 8]" striped-rows>
    <SncColumn field="code" header="Код" />
    <SncColumn field="name" header="Название" />
    <SncColumn field="category" header="Категория" />
    <SncColumn field="price" header="Цена">
      <template #body="{ data }">{{ formatRub((data as ProductRow).price) }}</template>
    </SncColumn>
  </SncDataTable>
</Demo>

## Сортировка {#sort}

Добавьте `sortable` нужным колонкам. В режиме `sort-mode="multiple"` удерживайте `Ctrl`/`Cmd` для сортировки по нескольким столбцам, а `removable-sort` сбрасывает сортировку третьим кликом.

<Demo title="Multiple & Removable Sort" :code="sortCode">
  <SncDataTable :value="items" data-key="id" sort-mode="multiple" removable-sort>
    <SncColumn field="code" header="Код" sortable />
    <SncColumn field="name" header="Название" sortable />
    <SncColumn field="category" header="Категория" sortable />
    <SncColumn field="price" header="Цена" sortable>
      <template #body="{ data }">{{ formatRub((data as ProductRow).price) }}</template>
    </SncColumn>
  </SncDataTable>
</Demo>

## Фильтрация {#filter}

Поддерживается глобальный поиск (`filters.global` + `globalFilterFields`), строка фильтров (`filter-display="row"`) и выпадающие меню фильтров (`filter-display="menu"`).

### Строка фильтров (`row`) и глобальный поиск

<Demo title="Global & Row Filter" :code="filterCode">
  <SncDataTable
    v-model:filters="filters"
    :value="items"
    data-key="id"
    :global-filter-fields="['code', 'name', 'category']"
    filter-display="row"
  >
    <template #header>
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; flex-wrap: wrap">
        <strong>Поиск по каталогу</strong>
        <SncInputText v-model="filters.global.value" placeholder="Глобальный поиск..." size="small" />
      </div>
    </template>
    <SncColumn field="code" header="Код" />
    <SncColumn field="name" header="Название">
      <template #filter="{ filterModel, filterCallback }">
        <SncInputText v-model="filterModel.value" placeholder="Фильтр по названию" size="small" fluid @input="filterCallback()" />
      </template>
    </SncColumn>
    <SncColumn field="category" header="Категория">
      <template #filter="{ filterModel, filterCallback }">
        <SncInputText v-model="filterModel.value" placeholder="Категория" size="small" fluid @input="filterCallback()" />
      </template>
    </SncColumn>
    <SncColumn field="status" header="Статус">
      <template #body="{ data }">
        <SncTag :value="(data as ProductRow).status" :severity="statusSeverity((data as ProductRow).status)" />
      </template>
    </SncColumn>
  </SncDataTable>
</Demo>

### Меню фильтров (`menu`)

<Demo title="Filter Menu" :code="filterMenuCode">
  <SncDataTable v-model:filters="menuFilters" :value="items" data-key="id" filter-display="menu">
    <SncColumn field="code" header="Код" />
    <SncColumn field="name" header="Название">
      <template #filter="{ filterModel }">
        <SncInputText v-model="filterModel.value" placeholder="Название..." size="small" fluid />
      </template>
    </SncColumn>
    <SncColumn field="category" header="Категория">
      <template #filter="{ filterModel }">
        <SncInputText v-model="filterModel.value" placeholder="Категория..." size="small" fluid />
      </template>
    </SncColumn>
    <SncColumn field="price" header="Цена">
      <template #body="{ data }">{{ formatRub((data as ProductRow).price) }}</template>
    </SncColumn>
  </SncDataTable>
</Demo>

## Выбор строк {#row_selection}

Доступны одиночный (`selection-mode="single"`) и множественный (`selection-mode="multiple"`) выбор строкой или отдельной колонкой с чекбоксами/радиокнопками.

<Demo title="Single & Multiple Selection" :code="selectionCode">
  <div style="display: flex; flex-direction: column; gap: 1.5rem">
    <div>
      <div style="margin-bottom: 0.5rem; font-size: 0.875rem; opacity: 0.8">
        Одиночный выбор: <strong>{{ selectedSingle ? selectedSingle.name : 'не выбрано' }}</strong>
      </div>
      <SncDataTable v-model:selection="selectedSingle" :value="items.slice(0, 4)" data-key="id" selection-mode="single" row-hover>
        <SncColumn field="code" header="Код" />
        <SncColumn field="name" header="Название" />
        <SncColumn field="category" header="Категория" />
      </SncDataTable>
    </div>

    <div>
      <div style="margin-bottom: 0.5rem; font-size: 0.875rem; opacity: 0.8">
        Множественный выбор (выбрано: <strong>{{ selectedMultiple.length }}</strong>)
      </div>
      <SncDataTable v-model:selection="selectedMultiple" :value="items.slice(0, 4)" data-key="id">
        <SncColumn selection-mode="multiple" />
        <SncColumn field="code" header="Код" />
        <SncColumn field="name" header="Название" />
        <SncColumn field="category" header="Категория" />
      </SncDataTable>
    </div>
  </div>
</Demo>

## Раскрытие строк {#row_expansion}

Добавьте колонку `<SncColumn expander />`, `v-model:expanded-rows` и слот `#expansion`.

<Demo title="Row Expansion" :code="expansionCode">
  <SncDataTable v-model:expanded-rows="expandedRows" :value="items.slice(0, 5)" data-key="id">
    <SncColumn expander />
    <SncColumn field="code" header="Код" />
    <SncColumn field="name" header="Название" />
    <SncColumn field="status" header="Статус">
      <template #body="{ data }">
        <SncTag :value="(data as ProductRow).status" :severity="statusSeverity((data as ProductRow).status)" />
      </template>
    </SncColumn>
    <SncColumn field="price" header="Цена">
      <template #body="{ data }">{{ formatRub((data as ProductRow).price) }}</template>
    </SncColumn>
    <template #expansion="{ data }">
      <div>
        Артикул <strong>{{ (data as ProductRow).code }}</strong> — категория «{{ (data as ProductRow).category }}», остаток на складе: <strong>{{ (data as ProductRow).quantity }} шт.</strong>
      </div>
    </template>
  </SncDataTable>
</Demo>

## Группировка строк (Row Group) {#row_group}

Строки можно группировать по полю `groupRowsBy` в режиме подзаголовков (`subheader`), со сворачиванием групп (`expandableRowGroups`) или вертикальным объединением ячеек (`rowspan`).

### Подзаголовки (`Subheader`) {#subheader}

В режиме `row-group-mode="subheader"` перед каждой группой выводится слот `#groupheader`, а в конце группы — опциональный `#groupfooter`.

<Demo title="Subheader Grouping" :code="rowGroupSubheaderCode">
  <SncDataTable
    :value="items"
    data-key="id"
    row-group-mode="subheader"
    group-rows-by="category"
    sort-mode="single"
    sort-field="category"
    :sort-order="1"
  >
    <SncColumn field="code" header="Код" />
    <SncColumn field="name" header="Название" />
    <SncColumn field="status" header="Статус">
      <template #body="{ data }">
        <SncTag :value="(data as ProductRow).status" :severity="statusSeverity((data as ProductRow).status)" />
      </template>
    </SncColumn>
    <SncColumn field="price" header="Цена">
      <template #body="{ data }">{{ formatRub((data as ProductRow).price) }}</template>
    </SncColumn>
    <template #groupheader="{ data }">
      <span>{{ (data as ProductRow).category }}</span>
    </template>
    <template #groupfooter="{ data }">
      <div style="display: flex; justify-content: space-between; width: 100%">
        <span>Позиций в категории «{{ (data as ProductRow).category }}»: {{ countCategoryItems((data as ProductRow).category) }}</span>
        <span>Сумма цен: {{ formatRub(sumCategoryValue((data as ProductRow).category)) }}</span>
      </div>
    </template>
  </SncDataTable>
</Demo>

### Раскрываемые группы (`Expandable Row Groups`) {#expandable_row_groups}

Включите `expandable-row-groups` и свяжите массив раскрытых групп через `v-model:expanded-row-groups`.

<Demo title="Expandable Row Groups" :code="rowGroupExpandableCode">
  <SncDataTable
    v-model:expanded-row-groups="expandedRowGroups"
    :value="items"
    data-key="id"
    row-group-mode="subheader"
    group-rows-by="category"
    expandable-row-groups
    sort-mode="single"
    sort-field="category"
    :sort-order="1"
  >
    <SncColumn field="code" header="Код" />
    <SncColumn field="name" header="Название" />
    <SncColumn field="status" header="Статус">
      <template #body="{ data }">
        <SncTag :value="(data as ProductRow).status" :severity="statusSeverity((data as ProductRow).status)" />
      </template>
    </SncColumn>
    <SncColumn field="price" header="Цена">
      <template #body="{ data }">{{ formatRub((data as ProductRow).price) }}</template>
    </SncColumn>
    <template #groupheader="{ data }">
      <span>{{ (data as ProductRow).category }} ({{ countCategoryItems((data as ProductRow).category) }})</span>
    </template>
  </SncDataTable>
</Demo>

### Объединение ячеек (`RowSpan`) {#rowspan}

В режиме `row-group-mode="rowspan"` одинаковые смежные значения в колонке из `group-rows-by` объединяются вертикально через атрибут `rowspan`.

<Demo title="RowSpan Grouping" :code="rowGroupRowspanCode">
  <SncDataTable
    :value="items"
    data-key="id"
    row-group-mode="rowspan"
    group-rows-by="category"
    sort-mode="single"
    sort-field="category"
    :sort-order="1"
    show-gridlines
  >
    <SncColumn field="category" header="Категория" />
    <SncColumn field="code" header="Код" />
    <SncColumn field="name" header="Название" />
    <SncColumn field="status" header="Статус">
      <template #body="{ data }">
        <SncTag :value="(data as ProductRow).status" :severity="statusSeverity((data as ProductRow).status)" />
      </template>
    </SncColumn>
    <SncColumn field="price" header="Цена">
      <template #body="{ data }">{{ formatRub((data as ProductRow).price) }}</template>
    </SncColumn>
  </SncDataTable>
</Demo>

## Группировка колонок (Column Group) {#column_group}

Используйте `SncColumnGroup` (`type="header"` и `type="footer"`) вместе с `SncRow` и `colspan` / `rowspan`.

<Demo title="Column Group" :code="columnGroupCode">
  <SncDataTable :value="items.slice(0, 5)" data-key="id" show-gridlines>
    <SncColumnGroup type="header">
      <SncRow>
        <SncColumn header="Товар" :rowspan="2" />
        <SncColumn header="Склад и стоимость" :colspan="3" />
      </SncRow>
      <SncRow>
        <SncColumn header="Категория" />
        <SncColumn header="Остаток" />
        <SncColumn header="Цена" />
      </SncRow>
    </SncColumnGroup>
    <SncColumn field="name" />
    <SncColumn field="category" />
    <SncColumn field="quantity" />
    <SncColumn field="price">
      <template #body="{ data }">{{ formatRub((data as ProductRow).price) }}</template>
    </SncColumn>
    <SncColumnGroup type="footer">
      <SncRow>
        <SncColumn footer="Итого по каталогу:" :colspan="2" />
        <SncColumn :footer="String(totalQty)" />
        <SncColumn :footer="formatRub(totalRevenue)" />
      </SncRow>
    </SncColumnGroup>
  </SncDataTable>
</Demo>

## Прокрутка и фиксированные колонки {#scroll}

Задайте `scrollable`, `scroll-height` и флаг `frozen` на закрепляемой колонке.

<Demo title="Scrollable & Frozen Column" :code="scrollCode">
  <SncDataTable :value="items" data-key="id" scrollable scroll-height="260px">
    <SncColumn field="code" header="Код" frozen style="min-width: 110px" />
    <SncColumn field="name" header="Название" style="min-width: 280px" />
    <SncColumn field="category" header="Категория" style="min-width: 200px" />
    <SncColumn field="quantity" header="Остаток" style="min-width: 140px" />
    <SncColumn field="status" header="Статус" style="min-width: 160px">
      <template #body="{ data }">
        <SncTag :value="(data as ProductRow).status" :severity="statusSeverity((data as ProductRow).status)" />
      </template>
    </SncColumn>
    <SncColumn field="price" header="Цена" style="min-width: 160px">
      <template #body="{ data }">{{ formatRub((data as ProductRow).price) }}</template>
    </SncColumn>
  </SncDataTable>
</Demo>

## Условные стили {#conditional_style}

Функции `rowClass` и `rowStyle` позволяют выделять строки по их данным (например, приглушать позиции с нулевым остатком).

<Demo title="Conditional Row Style" :code="conditionalStyleCode">
  <SncDataTable :value="items.slice(0, 5)" data-key="id" :row-style="rowStyleByStock">
    <SncColumn field="code" header="Код" />
    <SncColumn field="name" header="Название" />
    <SncColumn field="quantity" header="Остаток" />
    <SncColumn field="status" header="Статус">
      <template #body="{ data }">
        <SncTag :value="(data as ProductRow).status" :severity="statusSeverity((data as ProductRow).status)" />
      </template>
    </SncColumn>
  </SncDataTable>
</Demo>

## Редактирование {#edit}

Поддерживается редактирование отдельных ячеек (`edit-mode="cell"`) и целых строк (`edit-mode="row"`) через слот `#editor` на `SncColumn`.

### Редактирование ячеек (`Cell Edit`) {#cell_edit}

Кликните по ячейке «Название» или «Цена», отредактируйте значение и нажмите `Enter` (или `Escape` для отмены).

<Demo title="Cell Edit" :code="cellEditCode">
  <SncDataTable :value="cellEditItems" data-key="id" edit-mode="cell" @cell-edit-complete="onCellEditComplete">
    <SncColumn field="code" header="Код" />
    <SncColumn field="name" header="Название">
      <template #editor="{ data, field }">
        <SncInputText v-model="data[field]" size="small" fluid />
      </template>
    </SncColumn>
    <SncColumn field="category" header="Категория" />
    <SncColumn field="price" header="Цена">
      <template #body="{ data }">{{ formatRub((data as ProductRow).price) }}</template>
      <template #editor="{ data, field }">
        <SncInputNumber v-model="data[field]" size="small" fluid />
      </template>
    </SncColumn>
  </SncDataTable>
</Demo>

### Редактирование строк (`Row Edit`) {#row_edit}

Добавьте колонку `<SncColumn row-editor />` и свяжите `v-model:editing-rows`.

<Demo title="Row Edit" :code="rowEditCode">
  <SncDataTable v-model:editing-rows="editingRows" :value="rowEditItems" data-key="id" edit-mode="row" @row-edit-save="onRowEditSave">
    <SncColumn field="code" header="Код" />
    <SncColumn field="name" header="Название">
      <template #editor="{ data, field }">
        <SncInputText v-model="data[field]" size="small" fluid />
      </template>
    </SncColumn>
    <SncColumn field="category" header="Категория" />
    <SncColumn field="price" header="Цена">
      <template #body="{ data }">{{ formatRub((data as ProductRow).price) }}</template>
      <template #editor="{ data, field }">
        <SncInputNumber v-model="data[field]" size="small" fluid />
      </template>
    </SncColumn>
    <SncColumn row-editor style="width: 6rem" />
  </SncDataTable>
</Demo>

## Изменение ширины колонок {#column_resize}

Включите `resizable-columns` (режимы `column-resize-mode="fit"` и `"expand"`). Потяните за правую границу любого заголовка.

<Demo title="Column Resize (Fit)" :code="resizeCode">
  <SncDataTable :value="items.slice(0, 5)" data-key="id" resizable-columns column-resize-mode="fit" show-gridlines>
    <SncColumn field="code" header="Код" />
    <SncColumn field="name" header="Название" />
    <SncColumn field="category" header="Категория" />
    <SncColumn field="price" header="Цена">
      <template #body="{ data }">{{ formatRub((data as ProductRow).price) }}</template>
    </SncColumn>
  </SncDataTable>
</Demo>

## Перетаскивание колонок и строк {#reorder}

Включите `reorderable-columns` для перетаскивания заголовков и добавьте `<SncColumn row-reorder />` для перестановки строк.

<Demo title="Column & Row Reorder" :code="reorderCode">
  <SncDataTable :value="reorderItems" data-key="id" reorderable-columns @row-reorder="onRowReorder">
    <SncColumn row-reorder style="width: 3rem" />
    <SncColumn field="code" header="Код" />
    <SncColumn field="name" header="Название" />
    <SncColumn field="category" header="Категория" />
    <SncColumn field="price" header="Цена">
      <template #body="{ data }">{{ formatRub((data as ProductRow).price) }}</template>
    </SncColumn>
  </SncDataTable>
</Demo>

## Экспорт в CSV {#export}

Вызывайте метод `exportCSV()` через `ref` таблицы (поддерживаются `selectionOnly`, `csvSeparator`, `exportFilename`, `exportHeader` и `exportable="false"`).

<Demo title="CSV Export" :code="exportCode">
  <SncDataTable ref="exportTableRef" :value="items.slice(0, 5)" data-key="id" export-filename="snc-catalog" csv-separator=";">
    <template #header>
      <div style="display: flex; justify-content: flex-end">
        <SncButton label="Экспорт CSV" :icon="SncIconDownload" size="small" @click="onExportCSV" />
      </div>
    </template>
    <SncColumn field="code" header="Код" />
    <SncColumn field="name" header="Название" />
    <SncColumn field="category" header="Категория" />
    <SncColumn field="price" header="Цена">
      <template #body="{ data }">{{ formatRub((data as ProductRow).price) }}</template>
    </SncColumn>
  </SncDataTable>
</Demo>

## Контекстное меню {#context_menu}

Включите `context-menu`, чтобы перехватывать правый клик по строке через `@row-contextmenu` и подсвечивать выбранную строку (`v-model:context-menu-selection`).

<Demo title="Context Menu" :code="contextMenuCode">
  <div style="margin-bottom: 0.5rem; font-size: 0.875rem; opacity: 0.85">
    {{ lastContextAction || 'Нажмите правой кнопкой мыши по любой строке таблицы.' }}
  </div>
  <SncDataTable
    v-model:context-menu-selection="contextMenuSelection"
    :value="items.slice(0, 5)"
    data-key="id"
    context-menu
    @row-contextmenu="onRowContextMenu"
  >
    <SncColumn field="code" header="Код" />
    <SncColumn field="name" header="Название" />
    <SncColumn field="category" header="Категория" />
    <SncColumn field="price" header="Цена">
      <template #body="{ data }">{{ formatRub((data as ProductRow).price) }}</template>
    </SncColumn>
  </SncDataTable>
</Demo>

## Сохранение состояния (`Stateful`) {#stateful}

Задайте `state-key` и `state-storage="session" | "local"` — таблица автоматически сохранит сортировку, пагинацию, фильтры, выбор, ширину и порядок колонок.

<Demo title="Stateful (Session Storage)" :code="statefulCode">
  <SncDataTable :value="items" data-key="id" paginator :rows="4" state-storage="session" state-key="snc-dt-demo-state" removable-sort>
    <SncColumn field="code" header="Код" sortable />
    <SncColumn field="name" header="Название" sortable />
    <SncColumn field="category" header="Категория" sortable />
    <SncColumn field="price" header="Цена" sortable>
      <template #body="{ data }">{{ formatRub((data as ProductRow).price) }}</template>
    </SncColumn>
  </SncDataTable>
</Demo>

## Закреплённые строки и виртуальный скролл {#virtual_scroll}

Проп `frozen-value` закрепляет важные строки сверху, а `virtual-scroller-options` рендерит только видимое окно строк из больших наборов (в примере ниже — 1 000 записей).

<Demo title="Frozen Rows & Virtual Scroll (1 000 строк)" :code="virtualCode">
  <SncDataTable
    :value="virtualRows"
    :frozen-value="frozenSummary"
    data-key="id"
    scrollable
    scroll-height="280px"
    :virtual-scroller-options="{ itemSize: 44 }"
  >
    <SncColumn field="code" header="Код" />
    <SncColumn field="name" header="Название" />
    <SncColumn field="category" header="Категория" />
    <SncColumn field="price" header="Цена">
      <template #body="{ data }">{{ formatRub((data as ProductRow).price) }}</template>
    </SncColumn>
  </SncDataTable>
</Demo>

## API {#api}

<ApiTable component="SncDataTable" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility {#accessibility}

- Заголовки сортируемых колонок обновляют `aria-sort="ascending | descending | none"`.
- Кнопки раскрытия строк, групп и чекбоксы выбора используют `aria-expanded`, `aria-checked` и русские `aria-label` из локали `SncUI`.
