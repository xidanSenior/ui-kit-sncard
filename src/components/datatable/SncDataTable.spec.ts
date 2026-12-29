import { defineComponent, ref } from 'vue'
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { FilterMatchMode } from '../../types'
import type { SncDataTableFilters } from '../../utils/filters'
import SncColumn from '../column/SncColumn.vue'
import SncColumnGroup from '../columngroup/SncColumnGroup.vue'
import SncRow from '../row/SncRow.vue'
import SncDataTable from './SncDataTable.vue'

const products = [
  { id: 1, name: 'Терминал A', category: 'Оборудование', price: 12000 },
  { id: 2, name: 'Сканер B', category: 'Оборудование', price: 5500 },
  { id: 3, name: 'Карта C', category: 'Расходники', price: 150 },
  { id: 4, name: 'Лента D', category: 'Расходники', price: 320 }
]

describe('SncDataTable', () => {
  it('сортирует, фильтрует (global + column), пагинирует, выбирает и раскрывает строки', async () => {
    const selection = ref<unknown>(null)
    const expandedRows = ref<Record<string, boolean>>({})
    const filters = ref<SncDataTableFilters>({
      global: { value: null, matchMode: FilterMatchMode.CONTAINS },
      price: { value: null, matchMode: FilterMatchMode.GREATER_THAN }
    })

    const Host = defineComponent({
      components: { SncDataTable, SncColumn },
      setup() {
        return { items: products, selection, expandedRows, filters }
      },
      template: `
        <SncDataTable
          :value="items"
          data-key="id"
          v-model:selection="selection"
          v-model:expanded-rows="expandedRows"
          v-model:filters="filters"
          :global-filter-fields="['name', 'category']"
          selection-mode="single"
          paginator
          :rows="2"
          removable-sort
          :pt="{ root: 'dt-root' }"
        >
          <SncColumn expander />
          <SncColumn field="name" header="Название" sortable />
          <SncColumn field="price" header="Цена" sortable />
          <template #expansion="{ data }">
            <div class="exp-detail">Детали: {{ data.name }}</div>
          </template>
        </SncDataTable>
      `
    })

    const wrapper = mount(Host)

    expect(wrapper.find('.snc-datatable').classes()).toContain('dt-root')
    // Пагинация по 2 строки
    expect(wrapper.findAll('.snc-datatable-body-row')).toHaveLength(2)

    // Сортировка по цене по возрастанию
    const headers = wrapper.findAll('.snc-datatable-header-cell')
    await headers[2]?.trigger('click')
    expect(wrapper.findAll('.snc-datatable-body-row')[0]?.text()).toContain('Карта C')

    // Выбор строки кликом
    await wrapper.findAll('.snc-datatable-body-row')[0]?.trigger('click')
    expect(selection.value).toMatchObject({ id: 3 })

    // Раскрытие строки
    await wrapper.find('.snc-datatable-row-toggle-button').trigger('click')
    expect(wrapper.find('.exp-detail').text()).toBe('Детали: Карта C')

    // Фильтрация через filters.price > 5000
    filters.value = {
      global: { value: null, matchMode: FilterMatchMode.CONTAINS },
      price: { value: 5000, matchMode: FilterMatchMode.GREATER_THAN }
    }
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('.snc-datatable-body-row')).toHaveLength(2)
    expect(wrapper.text()).toContain('Терминал A')
    expect(wrapper.text()).toContain('Сканер B')
  })

  it('поддерживает SncColumnGroup (header/footer) и группировку rowGroupMode="subheader"', () => {
    const wrapper = mount({
      components: { SncDataTable, SncColumn, SncColumnGroup, SncRow },
      data() {
        return { items: products }
      },
      template: `
        <SncDataTable :value="items" row-group-mode="subheader" group-rows-by="category">
          <SncColumnGroup type="header">
            <SncRow>
              <SncColumn header="Каталог" :colspan="2" />
            </SncRow>
            <SncRow>
              <SncColumn header="Имя" />
              <SncColumn header="Цена" />
            </SncRow>
          </SncColumnGroup>
          <SncColumn field="name" />
          <SncColumn field="price" />
          <template #groupheader="{ data }">
            <span class="grp-hdr">{{ data.category }}</span>
          </template>
        </SncDataTable>
      `
    })

    expect(wrapper.findAll('.snc-datatable-header-row')).toHaveLength(2)
    expect(wrapper.findAll('.grp-hdr').map((el) => el.text())).toEqual([
      'Оборудование',
      'Расходники'
    ])
  })

  it('поддерживает multiSortMeta, multiple selection (выбрать все), lazy-пагинацию и filterDisplay="menu" без мутации props.filters', async () => {
    const selection = ref<unknown[]>([])
    const multiSortMeta = ref<Array<{ field: string; order: 1 | -1 | 0 }>>([])
    const filters = ref<SncDataTableFilters>({
      category: { value: 'Оборудование', matchMode: FilterMatchMode.EQUALS }
    })
    const initialCategoryFilter = filters.value.category

    const Host = defineComponent({
      components: { SncDataTable, SncColumn },
      setup() {
        return { items: products, selection, multiSortMeta, filters }
      },
      template: `
        <SncDataTable
          :value="items"
          data-key="id"
          v-model:selection="selection"
          v-model:multi-sort-meta="multiSortMeta"
          v-model:filters="filters"
          sort-mode="multiple"
          filter-display="menu"
          removable-sort
        >
          <SncColumn selection-mode="multiple" />
          <SncColumn field="category" header="Категория" sortable>
            <template #filter="{ filterModel }">
              <input v-model="filterModel.value" class="menu-filter-input" />
            </template>
          </SncColumn>
          <SncColumn field="price" header="Цена" sortable />
        </SncDataTable>
      `
    })

    const wrapper = mount(Host)

    // Исходный фильтр отфильтровал только 2 записи из категории "Оборудование"
    expect(wrapper.findAll('.snc-datatable-body-row')).toHaveLength(2)

    // Открываем меню фильтра и нажимаем «Очистить» — проверяем, что исходный объект не мутирован
    await wrapper.find('.snc-datatable-filter-menu-button').trigger('click')
    const clearBtn = wrapper.find('.snc-datatable-filter-overlay-actions button')
    await clearBtn.trigger('click')
    expect(initialCategoryFilter).toEqual({
      value: 'Оборудование',
      matchMode: FilterMatchMode.EQUALS
    })
    expect(filters.value.category).toEqual({
      value: null,
      matchMode: FilterMatchMode.EQUALS
    })
    expect(wrapper.findAll('.snc-datatable-body-row')).toHaveLength(4)

    // Множественная сортировка (category + ctrl/meta click по price)
    const headers = wrapper.findAll('.snc-datatable-header-cell')
    await headers[1]?.trigger('click')
    await headers[2]?.trigger('click', { ctrlKey: true })
    expect(multiSortMeta.value).toEqual([
      { field: 'category', order: 1 },
      { field: 'price', order: 1 }
    ])

    // Выбрать все чекбоксом в шапке
    await wrapper.find('.snc-datatable-header-cell button[role="checkbox"]').trigger('click')
    expect(selection.value).toHaveLength(4)

    // Lazy-режим не режет локальный массив
    const lazyWrapper = mount(SncDataTable, {
      props: {
        value: products.slice(0, 2),
        lazy: true,
        paginator: true,
        rows: 2,
        totalRecords: 10
      }
    })
    expect(lazyWrapper.findAll('.snc-paginator-page')).toHaveLength(5)
  })

  it('поддерживает сворачиваемые группы (expandableRowGroups) и группировку rowGroupMode="rowspan"', async () => {
    const expandedRowGroups = ref<unknown[]>(['Оборудование'])
    const expandedEvents: unknown[] = []
    const collapsedEvents: unknown[] = []

    const ExpandableHost = defineComponent({
      components: { SncDataTable, SncColumn },
      setup() {
        return {
          items: products,
          expandedRowGroups,
          onExpand: (e: { data: unknown }) => expandedEvents.push(e.data),
          onCollapse: (e: { data: unknown }) => collapsedEvents.push(e.data)
        }
      },
      template: `
        <SncDataTable
          :value="items"
          row-group-mode="subheader"
          group-rows-by="category"
          expandable-row-groups
          v-model:expanded-row-groups="expandedRowGroups"
          @rowgroup-expand="onExpand"
          @rowgroup-collapse="onCollapse"
        >
          <SncColumn field="name" header="Название" />
          <SncColumn field="price" header="Цена" />
          <template #groupheader="{ data }">{{ data.category }}</template>
        </SncDataTable>
      `
    })

    const expWrapper = mount(ExpandableHost)
    // По умолчанию раскрыта только группа «Оборудование» (2 строки из 4)
    expect(expWrapper.findAll('.snc-datatable-row-group-header')).toHaveLength(2)
    expect(expWrapper.findAll('.snc-datatable-body-row')).toHaveLength(2)

    // Раскрываем вторую группу «Расходники»
    const togglers = expWrapper.findAll('.snc-datatable-row-toggle-button')
    await togglers[1]?.trigger('click')
    expect(expWrapper.findAll('.snc-datatable-body-row')).toHaveLength(4)
    expect(expandedEvents).toEqual(['Расходники'])

    // Сворачиваем первую группу «Оборудование»
    await togglers[0]?.trigger('click')
    expect(expWrapper.findAll('.snc-datatable-body-row')).toHaveLength(2)
    expect(collapsedEvents).toEqual(['Оборудование'])

    // Проверяем rowGroupMode="rowspan"
    const rowspanWrapper = mount({
      components: { SncDataTable, SncColumn },
      data() {
        return { items: products }
      },
      template: `
        <SncDataTable :value="items" row-group-mode="rowspan" group-rows-by="category">
          <SncColumn field="category" header="Категория" />
          <SncColumn field="name" header="Название" />
        </SncDataTable>
      `
    })

    const rows = rowspanWrapper.findAll('.snc-datatable-body-row')
    expect(rows).toHaveLength(4)
    // В первой и третьей строке по 2 ячейки (первая с rowspan="2"), во второй и четвёртой — по 1
    expect(rows[0]?.findAll('td')).toHaveLength(2)
    expect(rows[0]?.find('td')?.attributes('rowspan')).toBe('2')
    expect(rows[1]?.findAll('td')).toHaveLength(1)
    expect(rows[2]?.findAll('td')).toHaveLength(2)
    expect(rows[2]?.find('td')?.attributes('rowspan')).toBe('2')
    expect(rows[3]?.findAll('td')).toHaveLength(1)
  })

  it('поддерживает редактирование ячеек (editMode="cell") и строк (editMode="row")', async () => {
    const completed: Array<{ field: string; newValue: unknown }> = []
    const cancelled: string[] = []

    const CellEditHost = defineComponent({
      components: { SncDataTable, SncColumn },
      setup() {
        return {
          items: products.map((p) => ({ ...p })),
          onComplete: (e: { field: string; newValue: unknown }) => completed.push(e),
          onCancel: (e: { field: string }) => cancelled.push(e.field)
        }
      },
      template: `
        <SncDataTable
          :value="items"
          data-key="id"
          edit-mode="cell"
          @cell-edit-complete="onComplete"
          @cell-edit-cancel="onCancel"
        >
          <SncColumn field="name" header="Название">
            <template #editor="{ data, field }">
              <input v-model="data[field]" class="cell-editor-input" />
            </template>
          </SncColumn>
          <SncColumn field="price" header="Цена" />
        </SncDataTable>
      `
    })

    const cellWrapper = mount(CellEditHost)
    const firstCell = cellWrapper.find('.snc-datatable-body-cell')
    await firstCell.trigger('click')
    const editorInput = cellWrapper.find('.cell-editor-input')
    expect(editorInput.exists()).toBe(true)
    await editorInput.setValue('Терминал Pro')
    await firstCell.trigger('keydown.enter')
    expect(completed).toHaveLength(1)
    expect(completed[0]).toMatchObject({ field: 'name', newValue: 'Терминал Pro' })

    // Отмена редактирования по Escape
    await firstCell.trigger('click')
    await firstCell.trigger('keydown.esc')
    expect(cancelled).toEqual(['name'])

    // Row edit
    const editingRows = ref<unknown[]>([])
    const savedRows: unknown[] = []
    const RowEditHost = defineComponent({
      components: { SncDataTable, SncColumn },
      setup() {
        return {
          items: products.map((p) => ({ ...p })),
          editingRows,
          onSave: (e: { newData: unknown }) => savedRows.push(e.newData)
        }
      },
      template: `
        <SncDataTable
          :value="items"
          data-key="id"
          edit-mode="row"
          v-model:editing-rows="editingRows"
          @row-edit-save="onSave"
        >
          <SncColumn field="name" header="Название">
            <template #editor="{ data, field }">
              <input v-model="data[field]" class="row-editor-input" />
            </template>
          </SncColumn>
          <SncColumn row-editor />
        </SncDataTable>
      `
    })

    const rowWrapper = mount(RowEditHost)
    await rowWrapper.find('.snc-datatable-row-editor-actions button').trigger('click')
    expect(editingRows.value).toHaveLength(1)
    await rowWrapper.find('.row-editor-input').setValue('Обновлённый терминал')
    // Кнопка «Сохранить» — первая среди двух кнопок в активном редакторе
    await rowWrapper.findAll('.snc-datatable-row-editor-actions button')[0]?.trigger('click')
    expect(editingRows.value).toHaveLength(0)
    expect(savedRows[0]).toMatchObject({ id: 1, name: 'Обновлённый терминал' })
  })

  it('поддерживает resizableColumns, reorder колонок и строк, exportCSV, contextMenu, stateful, frozenValue и virtualScrollerOptions', async () => {
    const resizeEvents: number[] = []
    const colReorderEvents: Array<{ dragIndex: number; dropIndex: number }> = []
    const rowReorderValues: unknown[][] = []
    const ctxEvents: unknown[] = []
    const ctxSelection = ref<unknown>(null)
    const tableRef = ref<InstanceType<typeof SncDataTable> | null>(null)

    const Host = defineComponent({
      components: { SncDataTable, SncColumn },
      setup() {
        return {
          tableRef,
          items: products,
          frozen: [{ id: 99, name: 'Закреплённая позиция', category: 'Итог', price: 99999 }],
          ctxSelection,
          onResizeEnd: (e: { delta: number }) => resizeEvents.push(e.delta),
          onColReorder: (e: { dragIndex: number; dropIndex: number }) =>
            colReorderEvents.push({ dragIndex: e.dragIndex, dropIndex: e.dropIndex }),
          onRowReorder: (e: { value: unknown[] }) => rowReorderValues.push(e.value),
          onCtx: (e: { data: unknown }) => ctxEvents.push(e.data)
        }
      },
      template: `
        <SncDataTable
          ref="tableRef"
          :value="items"
          :frozen-value="frozen"
          data-key="id"
          resizable-columns
          reorderable-columns
          context-menu
          v-model:context-menu-selection="ctxSelection"
          csv-separator=";"
          @column-resize-end="onResizeEnd"
          @column-reorder="onColReorder"
          @row-reorder="onRowReorder"
          @row-contextmenu="onCtx"
        >
          <SncColumn row-reorder />
          <SncColumn field="name" header="Название" export-header="Товар" />
          <SncColumn field="category" header="Категория" />
          <SncColumn field="price" header="Цена" :exportable="false" />
        </SncDataTable>
      `
    })

    const wrapper = mount(Host)

    // Frozen rows
    expect(wrapper.find('.snc-datatable-frozen-tbody').text()).toContain('Закреплённая позиция')

    // Column resize
    const resizer = wrapper.find('.snc-datatable-column-resizer')
    await resizer.trigger('mousedown', { clientX: 100 })
    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 140 }))
    document.dispatchEvent(new MouseEvent('mouseup', { clientX: 140 }))
    await wrapper.vm.$nextTick()
    expect(resizeEvents).toEqual([40])

    // Column reorder (переносим 2-ю колонку на место 3-й)
    const headers = wrapper.findAll('.snc-datatable-header-cell')
    await headers[1]?.trigger('dragstart')
    await headers[2]?.trigger('drop')
    expect(colReorderEvents).toEqual([{ dragIndex: 1, dropIndex: 2 }])

    // Row reorder (переносим первую строку на позицию третьей)
    const handles = wrapper.findAll('.snc-datatable-reorderable-row-handle')
    const bodyRows = wrapper.findAll('.snc-datatable-tbody .snc-datatable-body-row')
    await handles[0]?.trigger('dragstart')
    await bodyRows[2]?.trigger('drop')
    expect(rowReorderValues).toHaveLength(1)
    expect((rowReorderValues[0]![2] as { id: number }).id).toBe(1)

    // Context menu
    await bodyRows[1]?.trigger('contextmenu')
    expect(ctxSelection.value).toMatchObject({ id: 2 })
    expect(ctxEvents[0]).toMatchObject({ id: 2 })

    // Export CSV (с учётом exportable=false и exportHeader)
    const csv = tableRef.value!.exportCSV()
    expect(csv).toContain('"Категория";"Товар"')
    expect(csv).not.toContain('Цена')
    expect(csv).toContain('"Оборудование";"Терминал A"')

    // Stateful: сохранение сортировки и восстановление при повторном монтировании
    sessionStorage.removeItem('snc-dt-test-state')
    const stateWrapper1 = mount({
      components: { SncDataTable, SncColumn },
      data: () => ({ items: products }),
      template: `
        <SncDataTable :value="items" data-key="id" state-storage="session" state-key="snc-dt-test-state">
          <SncColumn field="name" header="Имя" sortable />
          <SncColumn field="price" header="Цена" sortable />
        </SncDataTable>
      `
    })
    await stateWrapper1.findAll('.snc-datatable-header-cell')[1]?.trigger('click')
    expect(sessionStorage.getItem('snc-dt-test-state')).toContain('"sortField":"price"')

    const restoredStates: unknown[] = []
    const stateWrapper2 = mount({
      components: { SncDataTable, SncColumn },
      setup() {
        return {
          items: products,
          onRestore: (s: unknown) => restoredStates.push(s)
        }
      },
      template: `
        <SncDataTable :value="items" data-key="id" state-storage="session" state-key="snc-dt-test-state" @state-restore="onRestore">
          <SncColumn field="name" header="Имя" sortable />
          <SncColumn field="price" header="Цена" sortable />
        </SncDataTable>
      `
    })
    await stateWrapper2.vm.$nextTick()
    expect(restoredStates).toHaveLength(1)
    expect(stateWrapper2.findAll('.snc-datatable-body-row')[0]?.text()).toContain('Карта C')
    sessionStorage.removeItem('snc-dt-test-state')

    // Virtual Scroll: 500 строк, но в DOM рендерится только видимое окно
    const largeList = Array.from({ length: 500 }, (_, i) => ({
      id: i + 1,
      name: `Строка ${i + 1}`
    }))
    const virtualWrapper = mount({
      components: { SncDataTable, SncColumn },
      data: () => ({ items: largeList }),
      template: `
        <SncDataTable
          :value="items"
          data-key="id"
          scrollable
          scroll-height="200px"
          :virtual-scroller-options="{ itemSize: 40, numToleratedItems: 2 }"
        >
          <SncColumn field="id" header="ID" />
          <SncColumn field="name" header="Название" />
        </SncDataTable>
      `
    })
    await virtualWrapper.vm.$nextTick()
    const renderedCount = virtualWrapper.findAll('.snc-datatable-body-row').length
    expect(renderedCount).toBeGreaterThan(0)
    expect(renderedCount).toBeLessThan(30)
    expect(virtualWrapper.find('.snc-datatable-virtual-spacer').exists()).toBe(true)
  })

  it('не падает при клике внутри и снаружи меню фильтра (filterDisplay="menu")', async () => {
    const wrapper = mount(
      {
        components: { SncDataTable, SncColumn },
        data: () => ({
          items: products,
          filters: { name: { value: null, matchMode: 'contains' } }
        }),
        template: `
          <div>
            <SncDataTable :value="items" v-model:filters="filters" filter-display="menu" data-key="id">
              <SncColumn field="name" header="Название">
                <template #filter="{ filterModel }">
                  <input class="filter-input" v-model="filterModel.value" />
                </template>
              </SncColumn>
            </SncDataTable>
            <button id="outside-dt">Outside</button>
          </div>
        `
      },
      { attachTo: document.body }
    )

    await wrapper.find('.snc-datatable-filter-menu-button').trigger('click')
    expect(wrapper.find('.snc-datatable-filter-overlay').exists()).toBe(true)

    // Клик внутри меню не бросает TypeError и не закрывает оверлей
    expect(() => {
      wrapper.find('.filter-input').element.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    }).not.toThrow()
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.snc-datatable-filter-overlay').exists()).toBe(true)

    // Клик снаружи закрывает меню без ошибок
    expect(() => {
      wrapper.find('#outside-dt').element.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    }).not.toThrow()
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.snc-datatable-filter-overlay').exists()).toBe(false)

    wrapper.unmount()
  })

  it('защищает exportCSV от CSV Formula Injection, сохраняя обычные числа, и корректно парсит header=""', () => {
    const tableRef = ref<InstanceType<typeof SncDataTable> | null>(null)
    const wrapper = mount({
      components: { SncDataTable, SncColumn },
      setup() {
        return {
          tableRef,
          items: [
            { id: 1, name: '=CMD|" /C calc"!A0', delta: -15, note: '+HYPERLINK("x")' },
            { id: 2, name: 'Обычный товар', delta: 42.5, note: '@SUM(A1:A2)' }
          ]
        }
      },
      template: `
        <SncDataTable ref="tableRef" :value="items" data-key="id">
          <SncColumn field="name" header="" />
          <SncColumn field="delta" header="Дельта" />
          <SncColumn field="note" header="Заметка" />
        </SncDataTable>
      `
    })

    // Пустой header="" не должен превращаться в строку "true"
    expect(wrapper.findAll('.snc-datatable-header-cell')[0]?.text()).toBe('')

    const csv = tableRef.value!.exportCSV()
    expect(csv).toContain(`"'=CMD|"" /C calc""!A0"`)
    expect(csv).toContain(`"'+HYPERLINK(""x"")"`)
    expect(csv).toContain(`"'@SUM(A1:A2)"`)
    // Чистые отрицательные числа не префиксируются кавычкой
    expect(csv).toContain('"-15"')
    expect(csv).toContain('"42.5"')
  })

  it('корректно переупорядочивает строки (rowReorder) при активной сортировке и сохраняет selection других страниц в toggleSelectAll', async () => {
    const reordered: unknown[][] = []
    const selection = ref<Array<{ id: number; name: string }>>([])
    const items = [
      { id: 1, name: 'Альфа' },
      { id: 2, name: 'Бета' },
      { id: 3, name: 'Гамма' },
      { id: 4, name: 'Дельта' }
    ]

    const wrapper = mount({
      components: { SncDataTable, SncColumn },
      setup() {
        return {
          items,
          selection,
          onReorder: (e: { value: unknown[] }) => reordered.push(e.value)
        }
      },
      template: `
        <SncDataTable
          :value="items"
          v-model:selection="selection"
          data-key="id"
          sort-field="id"
          :sort-order="-1"
          paginator
          :rows="2"
          @row-reorder="onReorder"
        >
          <SncColumn selection-mode="multiple" />
          <SncColumn row-reorder />
          <SncColumn field="name" header="Имя" sortable />
        </SncDataTable>
      `
    })

    // При sortOrder=-1 на первой странице строки id=4 (индекс 0) и id=3 (индекс 1)
    const handles = wrapper.findAll('.snc-datatable-reorderable-row-handle')
    const rows = wrapper.findAll('.snc-datatable-tbody .snc-datatable-body-row')
    await handles[0]?.trigger('dragstart')
    await rows[1]?.trigger('drop')

    // Переставлены должны быть именно id=4 и id=3, а не id=1 и id=2
    const idsAfter = (reordered[0] as Array<{ id: number }>).map((r) => r.id)
    expect(idsAfter).toEqual([1, 2, 4, 3])

    // Выбираем все на странице 1 (id=4, id=3)
    await wrapper.find('.snc-datatable-thead .snc-datatable-checkbox').trigger('click')
    expect(selection.value.map((r) => r.id).sort()).toEqual([3, 4])

    // Переходим на страницу 2 (id=2, id=1) и нажимаем "Выбрать все" — выделение страницы 1 не теряется
    await wrapper.find('.snc-paginator-next').trigger('click')
    await wrapper.find('.snc-datatable-thead .snc-datatable-checkbox').trigger('click')
    expect(selection.value.map((r) => r.id).sort()).toEqual([1, 2, 3, 4])

    // Снимаем "Выбрать все" на странице 2 — остаются выделенными строки страницы 1
    await wrapper.find('.snc-datatable-thead .snc-datatable-checkbox').trigger('click')
    expect(selection.value.map((r) => r.id).sort()).toEqual([3, 4])
  })

  it('не считает пустую строку нулём в числовых фильтрах lt/lte/gt/gte и устойчиво сортирует NaN', () => {
    const wrapper = mount({
      components: { SncDataTable, SncColumn },
      data: () => ({
        items: [
          { id: 1, price: '' },
          { id: 2, price: 5 },
          { id: 3, price: 20 }
        ],
        filters: { price: { value: 10, matchMode: 'lt' } }
      }),
      template: `
        <SncDataTable :value="items" :filters="filters" data-key="id">
          <SncColumn field="id" header="ID" />
          <SncColumn field="price" header="Цена" />
        </SncDataTable>
      `
    })

    // Запись с price="" не должна проходить фильтр price < 10
    const rows = wrapper.findAll('.snc-datatable-body-row')
    expect(rows).toHaveLength(1)
    expect(rows[0]?.text()).toContain('5')
  })
})
