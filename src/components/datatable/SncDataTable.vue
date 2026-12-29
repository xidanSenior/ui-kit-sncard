<script setup lang="ts">
import { computed, ref, useSlots, watch } from 'vue'
import { useClickOutside } from '../../composables/useClickOutside'
import { useEscapeStack } from '../../composables/useEscapeStack'
import { usePassThrough } from '../../composables/usePassThrough'
import { useSncLocale } from '../../config/plugin'
import {
  SncIcon,
  SncIconArrowDown,
  SncIconArrowUp,
  SncIconArrowUpDown,
  SncIconCheck,
  SncIconChevronDown,
  SncIconChevronRight,
  SncIconFilter,
  SncIconSpinner
} from '../../icons'
import {
  filterRecords,
  isOperatorFilter,
  resolveFieldData,
  sortRecords,
  type SncDataTableFilters,
  type SncFilterConstraint,
  type SncSortMeta
} from '../../utils/filters'
import { extractTableSchema, SncSlotRender, type ParsedColumn } from '../../utils/table-columns'
import SncButton from '../button/SncButton.vue'
import SncPaginator from '../paginator/SncPaginator.vue'
import type { SncPaginatorPageState } from '../paginator/types'
import type {
  SncDataTableExpandedRows,
  SncDataTableFilterEvent,
  SncDataTablePassThroughSections,
  SncDataTableProps,
  SncDataTableRowClickEvent,
  SncDataTableRowExpandEvent,
  SncDataTableRowGroupEvent,
  SncDataTableRowSelectEvent,
  SncDataTableSortEvent
} from './types'

defineOptions({
  name: 'SncDataTable'
})

const props = withDefaults(defineProps<SncDataTableProps>(), {
  value: () => [],
  loading: false,
  scrollable: false,
  stripedRows: false,
  showGridlines: false,
  rowHover: false,
  paginator: false,
  rows: 10,
  first: 0,
  alwaysShowPaginator: true,
  paginatorPosition: 'bottom',
  lazy: false,
  sortMode: 'single',
  removableSort: false,
  filterDisplay: 'row',
  metaKeySelection: false,
  expandableRowGroups: false
})

const emit = defineEmits<{
  'update:first': [first: number]
  'update:rows': [rows: number]
  'update:sortField': [field: string | ((item: unknown) => unknown) | undefined]
  'update:sortOrder': [order: 1 | -1 | 0 | null]
  'update:multiSortMeta': [meta: SncSortMeta[] | null]
  'update:filters': [filters: SncDataTableFilters]
  'update:selection': [selection: unknown]
  'update:expandedRows': [rows: SncDataTableExpandedRows]
  'update:expandedRowGroups': [groups: unknown[]]
  page: [event: SncPaginatorPageState]
  sort: [event: SncDataTableSortEvent]
  filter: [event: SncDataTableFilterEvent]
  'row-click': [event: SncDataTableRowClickEvent]
  'row-dblclick': [event: SncDataTableRowClickEvent]
  'row-select': [event: SncDataTableRowSelectEvent]
  'row-unselect': [event: SncDataTableRowSelectEvent]
  'row-select-all': [event: { originalEvent: Event; data: unknown[] }]
  'row-unselect-all': [event: { originalEvent: Event }]
  'row-expand': [event: SncDataTableRowExpandEvent]
  'row-collapse': [event: SncDataTableRowExpandEvent]
  'rowgroup-expand': [event: SncDataTableRowGroupEvent]
  'rowgroup-collapse': [event: SncDataTableRowGroupEvent]
}>()

const slots = useSlots()
const locale = useSncLocale()

const internalFirst = ref(props.first)
const internalRows = ref(props.rows)
const internalSortField = ref<string | ((item: unknown) => unknown) | undefined>(props.sortField)
const internalSortOrder = ref<1 | -1 | 0 | null>(props.sortOrder ?? null)
const internalMultiSortMeta = ref<SncSortMeta[] | null>(props.multiSortMeta ?? null)
const openFilterColumnKey = ref<string | null>(null)
const filterPopoverRef = ref<HTMLElement | null>(null)

watch(
  () => props.first,
  (next) => {
    internalFirst.value = next
  }
)
watch(
  () => props.rows,
  (next) => {
    internalRows.value = next
  }
)
watch(
  () => props.sortField,
  (next) => {
    internalSortField.value = next
  }
)
watch(
  () => props.sortOrder,
  (next) => {
    internalSortOrder.value = next ?? null
  }
)
watch(
  () => props.multiSortMeta,
  (next) => {
    internalMultiSortMeta.value = next ?? null
  }
)

const isFilterMenuOpen = computed(() => openFilterColumnKey.value !== null)
useClickOutside(
  filterPopoverRef,
  () => {
    openFilterColumnKey.value = null
  },
  { enabled: isFilterMenuOpen }
)
useEscapeStack(isFilterMenuOpen, (event) => {
  event.preventDefault()
  openFilterColumnKey.value = null
})

const schema = computed(() => extractTableSchema(slots.default ? slots.default() : []))
const columns = computed(() => schema.value.columns)
const headerGroups = computed(() => schema.value.headerGroups)
const footerGroups = computed(() => schema.value.footerGroups)

const hasAnyFilterRow = computed(
  () => props.filterDisplay === 'row' && columns.value.some((col) => Boolean(col.slots.filter))
)

const hasFooterRow = computed(
  () =>
    footerGroups.value.length > 0 ||
    columns.value.some((col) => col.props.footer !== undefined || Boolean(col.slots.footer))
)

const processedData = computed<unknown[]>(() => {
  const source = props.value ?? []
  if (props.lazy) return source
  const filtered = filterRecords(source, props.filters, props.globalFilterFields)
  const sorted =
    props.sortMode === 'multiple'
      ? sortRecords(filtered, undefined, undefined, internalMultiSortMeta.value)
      : sortRecords(filtered, internalSortField.value, internalSortOrder.value)
  return sorted
})

const effectiveTotalRecords = computed(() =>
  props.lazy ? (props.totalRecords ?? processedData.value.length) : processedData.value.length
)

const visibleRows = computed<unknown[]>(() => {
  if (!props.paginator || props.lazy) return processedData.value
  const start = internalFirst.value
  const end = start + internalRows.value
  return processedData.value.slice(start, end)
})

function getRowKey(rowData: unknown, index: number): string {
  if (props.dataKey) {
    const keyVal = resolveFieldData(rowData, props.dataKey)
    if (keyVal !== undefined && keyVal !== null) return String(keyVal)
  }
  return `row-${index}`
}

function isSameRow(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (props.dataKey) {
    return resolveFieldData(a, props.dataKey) === resolveFieldData(b, props.dataKey)
  }
  return false
}

// --- Сортировка ---

function getColumnSortField(col: ParsedColumn): string | ((item: unknown) => unknown) | undefined {
  return col.props.sortField ?? col.props.field
}

function getColumnSortOrder(col: ParsedColumn): 1 | -1 | 0 {
  const field = getColumnSortField(col)
  if (!field) return 0
  if (props.sortMode === 'multiple') {
    const found = internalMultiSortMeta.value?.find((m) => m.field === field)
    return found?.order ?? 0
  }
  return internalSortField.value === field ? (internalSortOrder.value ?? 0) : 0
}

function getMultiSortPriority(col: ParsedColumn): number {
  if (props.sortMode !== 'multiple') return -1
  const field = getColumnSortField(col)
  if (!field || !internalMultiSortMeta.value || internalMultiSortMeta.value.length <= 1) return -1
  return internalMultiSortMeta.value.findIndex((m) => m.field === field)
}

function onSortHeaderClick(event: MouseEvent, col: ParsedColumn): void {
  if (!col.props.sortable) return
  const field = getColumnSortField(col)
  if (!field) return

  if (props.sortMode === 'multiple' && typeof field === 'string') {
    const meta = [...(internalMultiSortMeta.value ?? [])]
    const existingIdx = meta.findIndex((m) => m.field === field)
    const metaKey = event.metaKey || event.ctrlKey

    if (existingIdx !== -1) {
      const current = meta[existingIdx]!
      const nextOrder: 1 | -1 | 0 = current.order === 1 ? -1 : props.removableSort ? 0 : 1
      if (nextOrder === 0) {
        meta.splice(existingIdx, 1)
      } else {
        meta[existingIdx] = { field, order: nextOrder }
      }
      internalMultiSortMeta.value = meta
    } else if (metaKey) {
      meta.push({ field, order: 1 })
      internalMultiSortMeta.value = meta
    } else {
      internalMultiSortMeta.value = [{ field, order: 1 }]
    }

    emit('update:multiSortMeta', internalMultiSortMeta.value)
    emit('sort', { originalEvent: event, multiSortMeta: internalMultiSortMeta.value })
    return
  }

  let nextOrder: 1 | -1 | 0 = 1
  if (internalSortField.value === field) {
    if (internalSortOrder.value === 1) nextOrder = -1
    else if (internalSortOrder.value === -1) nextOrder = props.removableSort ? 0 : 1
  }

  internalSortField.value = nextOrder === 0 ? undefined : field
  internalSortOrder.value = nextOrder

  emit('update:sortField', internalSortField.value)
  emit('update:sortOrder', nextOrder)
  emit('sort', {
    originalEvent: event,
    sortField: internalSortField.value,
    sortOrder: nextOrder
  })
}

// --- Фильтрация колонок ---

function getFilterField(col: ParsedColumn): string {
  return col.props.filterField ?? col.props.field ?? col.key
}

function getColumnFilterModel(col: ParsedColumn): SncFilterConstraint {
  const field = getFilterField(col)
  const entry = props.filters?.[field]
  if (!entry) return { value: null }
  if (isOperatorFilter(entry)) {
    return entry.constraints[0] ?? { value: null }
  }
  return entry
}

function isColumnFilterActive(col: ParsedColumn): boolean {
  const model = getColumnFilterModel(col)
  if (model.value === null || model.value === undefined || model.value === '') return false
  if (Array.isArray(model.value)) return model.value.length > 0
  return true
}

function triggerFilterCallback(): void {
  const current = { ...(props.filters ?? {}) }
  if (!props.lazy) {
    internalFirst.value = 0
    emit('update:first', 0)
  }
  emit('update:filters', current)
  emit('filter', { filters: current, filteredValue: processedData.value })
}

function clearColumnFilter(col: ParsedColumn): void {
  const field = getFilterField(col)
  const existing = props.filters?.[field]
  const nextFilters: SncDataTableFilters = { ...(props.filters ?? {}) }

  if (existing) {
    if (isOperatorFilter(existing)) {
      nextFilters[field] = {
        ...existing,
        constraints: existing.constraints.map((c, idx) => (idx === 0 ? { ...c, value: null } : c))
      }
    } else {
      nextFilters[field] = { ...existing, value: null }
    }
  }

  if (!props.lazy) {
    internalFirst.value = 0
    emit('update:first', 0)
  }
  emit('update:filters', nextFilters)
  emit('filter', {
    filters: nextFilters,
    filteredValue: props.lazy
      ? processedData.value
      : filterRecords(props.value ?? [], nextFilters, props.globalFilterFields)
  })
  openFilterColumnKey.value = null
}

function applyColumnFilter(): void {
  triggerFilterCallback()
  openFilterColumnKey.value = null
}

function toggleFilterMenu(col: ParsedColumn): void {
  openFilterColumnKey.value = openFilterColumnKey.value === col.key ? null : col.key
}

// --- Выбор строк ---

const effectiveSelectionMode = computed(() => {
  if (props.selectionMode) return props.selectionMode
  const selCol = columns.value.find((c) => c.props.selectionMode)
  return selCol?.props.selectionMode
})

function isRowSelected(rowData: unknown): boolean {
  if (props.selection === null || props.selection === undefined) return false
  if (Array.isArray(props.selection)) {
    return props.selection.some((item) => isSameRow(item, rowData))
  }
  return isSameRow(props.selection, rowData)
}

const allVisibleSelected = computed(() => {
  if (visibleRows.value.length === 0 || !Array.isArray(props.selection)) return false
  return visibleRows.value.every((row) => isRowSelected(row))
})

function toggleSelectAll(event: Event): void {
  if (allVisibleSelected.value) {
    emit('update:selection', [])
    emit('row-unselect-all', { originalEvent: event })
  } else {
    const selected = [...visibleRows.value]
    emit('update:selection', selected)
    emit('row-select-all', { originalEvent: event, data: selected })
  }
}

function toggleRowSelection(
  event: Event,
  rowData: unknown,
  index: number,
  fromCheckbox = false
): void {
  const mode = effectiveSelectionMode.value
  if (!mode) return

  const selected = isRowSelected(rowData)

  if (mode === 'single') {
    if (selected) {
      emit('update:selection', null)
      emit('row-unselect', { originalEvent: event, data: rowData, index })
    } else {
      emit('update:selection', rowData)
      emit('row-select', { originalEvent: event, data: rowData, index })
    }
    return
  }

  const currentArr = Array.isArray(props.selection) ? [...props.selection] : []
  const mouseEvt = event as MouseEvent
  const metaPressed = Boolean(mouseEvt.metaKey || mouseEvt.ctrlKey)

  if (!fromCheckbox && props.metaKeySelection && !metaPressed) {
    emit('update:selection', [rowData])
    emit('row-select', { originalEvent: event, data: rowData, index })
    return
  }

  if (selected) {
    const next = currentArr.filter((item) => !isSameRow(item, rowData))
    emit('update:selection', next)
    emit('row-unselect', { originalEvent: event, data: rowData, index })
  } else {
    const next = [...currentArr, rowData]
    emit('update:selection', next)
    emit('row-select', { originalEvent: event, data: rowData, index })
  }
}

function onRowClick(event: MouseEvent, rowData: unknown, index: number): void {
  emit('row-click', { originalEvent: event, data: rowData, index })
  if (props.selectionMode) {
    toggleRowSelection(event, rowData, index, false)
  }
}

function onRowDblClick(event: MouseEvent, rowData: unknown, index: number): void {
  emit('row-dblclick', { originalEvent: event, data: rowData, index })
}

// --- Раскрытие строк ---

function isRowExpanded(rowData: unknown, index: number): boolean {
  const exp = props.expandedRows
  if (!exp) return false
  if (Array.isArray(exp)) {
    return exp.some((item) => isSameRow(item, rowData))
  }
  return Boolean(exp[getRowKey(rowData, index)])
}

function toggleRowExpansion(event: Event, rowData: unknown, index: number): void {
  event.stopPropagation()
  const expanded = isRowExpanded(rowData, index)

  if (Array.isArray(props.expandedRows)) {
    const next = expanded
      ? props.expandedRows.filter((item) => !isSameRow(item, rowData))
      : [...props.expandedRows, rowData]
    emit('update:expandedRows', next)
  } else {
    const key = getRowKey(rowData, index)
    const next: Record<string, boolean> = { ...(props.expandedRows ?? {}) }
    if (expanded) {
      delete next[key]
    } else {
      next[key] = true
    }
    emit('update:expandedRows', next)
  }

  if (expanded) {
    emit('row-collapse', { originalEvent: event, data: rowData })
  } else {
    emit('row-expand', { originalEvent: event, data: rowData })
  }
}

// --- Группировка строк (rowGroupMode="subheader" | "rowspan") ---

const primaryGroupField = computed<string | undefined>(() =>
  Array.isArray(props.groupRowsBy) ? props.groupRowsBy[0] : props.groupRowsBy
)

function isRowspanColumn(col: ParsedColumn): boolean {
  if (props.rowGroupMode !== 'rowspan' || !props.groupRowsBy || !col.props.field) return false
  if (Array.isArray(props.groupRowsBy)) {
    return props.groupRowsBy.includes(col.props.field)
  }
  return props.groupRowsBy === col.props.field
}

function shouldRenderRowspanCell(rowIndex: number, col: ParsedColumn): boolean {
  if (!isRowspanColumn(col)) return true
  if (rowIndex === 0) return true
  const prevVal = resolveFieldData(visibleRows.value[rowIndex - 1], col.props.field)
  const currVal = resolveFieldData(visibleRows.value[rowIndex], col.props.field)
  return prevVal !== currVal
}

function calculateRowGroupSize(rowIndex: number, col: ParsedColumn): number | undefined {
  if (!isRowspanColumn(col)) return undefined
  const currVal = resolveFieldData(visibleRows.value[rowIndex], col.props.field)
  let count = 1
  for (let i = rowIndex + 1; i < visibleRows.value.length; i++) {
    if (resolveFieldData(visibleRows.value[i], col.props.field) === currVal) {
      count++
    } else {
      break
    }
  }
  return count
}

function shouldRenderGroupHeader(index: number): boolean {
  const field = primaryGroupField.value
  if (props.rowGroupMode !== 'subheader' || !field) return false
  if (index === 0) return true
  const prevVal = resolveFieldData(visibleRows.value[index - 1], field)
  const currVal = resolveFieldData(visibleRows.value[index], field)
  return prevVal !== currVal
}

function shouldRenderGroupFooter(index: number): boolean {
  const field = primaryGroupField.value
  if (props.rowGroupMode !== 'subheader' || !field || !slots.groupfooter) return false
  if (index === visibleRows.value.length - 1) return true
  const currVal = resolveFieldData(visibleRows.value[index], field)
  const nextVal = resolveFieldData(visibleRows.value[index + 1], field)
  return currVal !== nextVal
}

function isRowGroupExpanded(rowData: unknown): boolean {
  if (props.rowGroupMode !== 'subheader' || !props.expandableRowGroups) return true
  const field = primaryGroupField.value
  if (!field) return true
  const groupVal = resolveFieldData(rowData, field)
  return Array.isArray(props.expandedRowGroups) && props.expandedRowGroups.includes(groupVal)
}

function toggleRowGroup(event: Event, rowData: unknown): void {
  const field = primaryGroupField.value
  if (!field) return
  const groupVal = resolveFieldData(rowData, field)
  const current = Array.isArray(props.expandedRowGroups) ? [...props.expandedRowGroups] : []
  const idx = current.indexOf(groupVal)
  if (idx >= 0) {
    current.splice(idx, 1)
    emit('update:expandedRowGroups', current)
    emit('rowgroup-collapse', { originalEvent: event, data: groupVal })
  } else {
    current.push(groupVal)
    emit('update:expandedRowGroups', current)
    emit('rowgroup-expand', { originalEvent: event, data: groupVal })
  }
}

// --- Пагинация ---

function onPage(state: SncPaginatorPageState): void {
  internalFirst.value = state.first
  internalRows.value = state.rows
  emit('update:first', state.first)
  emit('update:rows', state.rows)
  emit('page', state)
}

const showTopPaginator = computed(
  () => props.paginator && (props.paginatorPosition === 'top' || props.paginatorPosition === 'both')
)
const showBottomPaginator = computed(
  () =>
    props.paginator && (props.paginatorPosition === 'bottom' || props.paginatorPosition === 'both')
)

const containerStyle = computed(() => {
  if (!props.scrollable || !props.scrollHeight || props.scrollHeight === 'flex') return undefined
  return { maxHeight: props.scrollHeight }
})

const { pt } = usePassThrough<SncDataTablePassThroughSections, SncDataTableProps>('datatable', {
  props,
  pt: () => props.pt,
  state: () => ({ loading: props.loading })
})
</script>

<template>
  <div
    v-bind="
      pt('root', {
        class: [
          'snc-datatable',
          {
            'snc-datatable-scrollable': scrollable,
            'snc-datatable-flex-scrollable': scrollable && scrollHeight === 'flex',
            'snc-datatable-striped': stripedRows,
            'snc-datatable-gridlines': showGridlines,
            'snc-datatable-hoverable': rowHover || Boolean(selectionMode),
            'snc-datatable-sm': size === 'small',
            'snc-datatable-lg': size === 'large'
          }
        ]
      })
    "
  >
    <div v-if="loading" v-bind="pt('mask', { class: 'snc-datatable-mask' })">
      <slot name="loading">
        <SncIcon
          :icon="SncIconSpinner"
          spin
          :size="32"
          v-bind="pt('loadingIcon', { class: 'snc-datatable-loading-icon' })"
        />
      </slot>
    </div>

    <div v-if="$slots.header" v-bind="pt('header', { class: 'snc-datatable-header' })">
      <slot name="header" />
    </div>

    <SncPaginator
      v-if="showTopPaginator"
      :first="internalFirst"
      :rows="internalRows"
      :total-records="effectiveTotalRecords"
      :rows-per-page-options="rowsPerPageOptions"
      :template="paginatorTemplate"
      :current-page-report-template="currentPageReportTemplate"
      :always-show="alwaysShowPaginator"
      class="snc-datatable-paginator-top"
      v-bind="pt('pcPaginator')"
      @page="onPage"
    >
      <template v-if="$slots.paginatorstart" #start="slotProps">
        <slot name="paginatorstart" v-bind="slotProps" />
      </template>
      <template v-if="$slots.paginatorend" #end="slotProps">
        <slot name="paginatorend" v-bind="slotProps" />
      </template>
    </SncPaginator>

    <div
      v-bind="
        pt('tableContainer', {
          class: 'snc-datatable-table-container',
          style: containerStyle
        })
      "
    >
      <table
        role="table"
        :aria-label="ariaLabel"
        v-bind="pt('table', { class: 'snc-datatable-table' })"
      >
        <thead v-bind="pt('thead', { class: 'snc-datatable-thead' })">
          <!-- Сгруппированная шапка из SncColumnGroup type="header" -->
          <template v-if="headerGroups.length > 0">
            <tr
              v-for="row in headerGroups"
              :key="row.key"
              v-bind="pt('headerRow', { class: 'snc-datatable-header-row' })"
            >
              <th
                v-for="col in row.columns"
                :key="col.key"
                :colspan="col.props.colspan"
                :rowspan="col.props.rowspan"
                :aria-sort="
                  col.props.sortable
                    ? getColumnSortOrder(col) === 1
                      ? 'ascending'
                      : getColumnSortOrder(col) === -1
                        ? 'descending'
                        : 'none'
                    : undefined
                "
                v-bind="
                  pt('headerCell', {
                    class: [
                      'snc-datatable-header-cell',
                      col.props.class,
                      col.props.headerClass,
                      {
                        'snc-datatable-sortable-column': col.props.sortable,
                        'snc-datatable-column-sorted': getColumnSortOrder(col) !== 0
                      }
                    ],
                    style: [col.props.style, col.props.headerStyle]
                  })
                "
                @click="onSortHeaderClick($event, col)"
              >
                <div
                  v-bind="
                    pt('columnHeaderContent', { class: 'snc-datatable-column-header-content' })
                  "
                >
                  <SncSlotRender
                    v-if="col.slots.header"
                    :slot-fn="col.slots.header"
                    :slot-props="{ column: col.props }"
                  />
                  <span v-else v-bind="pt('columnTitle', { class: 'snc-datatable-column-title' })">
                    {{ col.props.header }}
                  </span>
                  <span
                    v-if="col.props.sortable"
                    v-bind="pt('sortIcon', { class: 'snc-datatable-sort-icon' })"
                  >
                    <SncSlotRender
                      v-if="col.slots.sorticon"
                      :slot-fn="col.slots.sorticon"
                      :slot-props="{ sortOrder: getColumnSortOrder(col) }"
                    />
                    <SncIcon
                      v-else
                      :icon="
                        getColumnSortOrder(col) === 1
                          ? SncIconArrowUp
                          : getColumnSortOrder(col) === -1
                            ? SncIconArrowDown
                            : SncIconArrowUpDown
                      "
                      :size="14"
                    />
                  </span>
                </div>
              </th>
            </tr>
          </template>

          <!-- Стандартная шапка по плоским SncColumn -->
          <tr v-else v-bind="pt('headerRow', { class: 'snc-datatable-header-row' })">
            <th
              v-for="col in columns"
              :key="col.key"
              :aria-sort="
                col.props.sortable
                  ? getColumnSortOrder(col) === 1
                    ? 'ascending'
                    : getColumnSortOrder(col) === -1
                      ? 'descending'
                      : 'none'
                  : undefined
              "
              v-bind="
                pt('headerCell', {
                  class: [
                    'snc-datatable-header-cell',
                    col.props.class,
                    col.props.headerClass,
                    {
                      'snc-datatable-sortable-column': col.props.sortable,
                      'snc-datatable-column-sorted': getColumnSortOrder(col) !== 0,
                      'snc-datatable-frozen-column': col.props.frozen,
                      'snc-datatable-frozen-column-right':
                        col.props.frozen && col.props.alignFrozen === 'right'
                    }
                  ],
                  style: [col.props.style, col.props.headerStyle]
                })
              "
              @click="onSortHeaderClick($event, col)"
            >
              <div
                v-bind="pt('columnHeaderContent', { class: 'snc-datatable-column-header-content' })"
              >
                <button
                  v-if="col.props.selectionMode === 'multiple'"
                  type="button"
                  role="checkbox"
                  :aria-checked="allVisibleSelected ? 'true' : 'false'"
                  :aria-label="allVisibleSelected ? locale.aria.unselectAll : locale.aria.selectAll"
                  class="snc-datatable-checkbox"
                  :class="{ 'snc-datatable-checkbox-checked': allVisibleSelected }"
                  @click.stop="toggleSelectAll"
                >
                  <SncIcon
                    v-if="allVisibleSelected"
                    :icon="SncIconCheck"
                    :size="12"
                    :stroke-width="3"
                  />
                </button>
                <template v-else>
                  <SncSlotRender
                    v-if="col.slots.header"
                    :slot-fn="col.slots.header"
                    :slot-props="{ column: col.props }"
                  />
                  <span v-else v-bind="pt('columnTitle', { class: 'snc-datatable-column-title' })">
                    {{ col.props.header }}
                  </span>
                </template>

                <span
                  v-if="col.props.sortable"
                  v-bind="pt('sortIcon', { class: 'snc-datatable-sort-icon' })"
                >
                  <SncSlotRender
                    v-if="col.slots.sorticon"
                    :slot-fn="col.slots.sorticon"
                    :slot-props="{ sortOrder: getColumnSortOrder(col) }"
                  />
                  <SncIcon
                    v-else
                    :icon="
                      getColumnSortOrder(col) === 1
                        ? SncIconArrowUp
                        : getColumnSortOrder(col) === -1
                          ? SncIconArrowDown
                          : SncIconArrowUpDown
                    "
                    :size="14"
                  />
                  <span v-if="getMultiSortPriority(col) !== -1" class="snc-datatable-sort-badge">
                    {{ getMultiSortPriority(col) + 1 }}
                  </span>
                </span>

                <div
                  v-if="
                    filterDisplay === 'menu' &&
                    col.slots.filter &&
                    col.props.showFilterMenu !== false
                  "
                  class="snc-datatable-filter-menu-wrapper"
                  @click.stop
                >
                  <button
                    type="button"
                    class="snc-datatable-filter-menu-button"
                    :class="{ 'snc-datatable-filter-active': isColumnFilterActive(col) }"
                    :aria-label="locale.aria.showFilterMenu"
                    :aria-expanded="openFilterColumnKey === col.key"
                    @click="toggleFilterMenu(col)"
                  >
                    <SncIcon :icon="SncIconFilter" :size="14" />
                  </button>

                  <div
                    v-if="openFilterColumnKey === col.key"
                    ref="filterPopoverRef"
                    class="snc-datatable-filter-overlay"
                  >
                    <div class="snc-datatable-filter-overlay-content">
                      <SncSlotRender
                        :slot-fn="col.slots.filter"
                        :slot-props="{
                          filterModel: getColumnFilterModel(col),
                          filterCallback: triggerFilterCallback
                        }"
                      />
                    </div>
                    <div
                      v-if="
                        col.props.showClearButton !== false || col.props.showApplyButton !== false
                      "
                      class="snc-datatable-filter-overlay-actions"
                    >
                      <SncButton
                        v-if="col.props.showClearButton !== false"
                        :label="locale.clear"
                        size="small"
                        outlined
                        severity="secondary"
                        @click="clearColumnFilter(col)"
                      />
                      <SncButton
                        v-if="col.props.showApplyButton !== false"
                        :label="locale.apply"
                        size="small"
                        @click="applyColumnFilter"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </th>
          </tr>

          <!-- Строка инлайн-фильтров при filterDisplay="row" -->
          <tr
            v-if="hasAnyFilterRow"
            v-bind="pt('filterRow', { class: 'snc-datatable-filter-row' })"
          >
            <th v-for="col in columns" :key="`${col.key}-filter`" class="snc-datatable-header-cell">
              <SncSlotRender
                v-if="col.slots.filter"
                :slot-fn="col.slots.filter"
                :slot-props="{
                  filterModel: getColumnFilterModel(col),
                  filterCallback: triggerFilterCallback
                }"
              />
            </th>
          </tr>
        </thead>

        <tbody v-bind="pt('tbody', { class: 'snc-datatable-tbody' })">
          <template v-if="visibleRows.length > 0">
            <template
              v-for="(rowData, rowIndex) in visibleRows"
              :key="getRowKey(rowData, rowIndex)"
            >
              <tr
                v-if="shouldRenderGroupHeader(rowIndex)"
                v-bind="pt('rowGroupHeader', { class: 'snc-datatable-row-group-header' })"
              >
                <td
                  :colspan="columns.length"
                  v-bind="pt('rowGroupHeaderCell', { class: 'snc-datatable-row-group-header-cell' })"
                >
                  <div class="snc-datatable-row-group-header-content">
                    <button
                      v-if="expandableRowGroups"
                      type="button"
                      :aria-expanded="isRowGroupExpanded(rowData)"
                      :aria-label="
                        isRowGroupExpanded(rowData)
                          ? locale.aria.collapseRow
                          : locale.aria.expandRow
                      "
                      v-bind="pt('rowGroupToggler', { class: 'snc-datatable-row-toggle-button' })"
                      @click="toggleRowGroup($event, rowData)"
                    >
                      <SncIcon
                        :icon="
                          isRowGroupExpanded(rowData) ? SncIconChevronDown : SncIconChevronRight
                        "
                      />
                    </button>
                    <slot name="groupheader" :data="rowData" :index="rowIndex">
                      {{ resolveFieldData(rowData, primaryGroupField) }}
                    </slot>
                  </div>
                </td>
              </tr>

              <tr
                v-if="isRowGroupExpanded(rowData)"
                v-bind="
                  pt(
                    'bodyRow',
                    {
                      class: [
                        'snc-datatable-body-row',
                        rowClass ? rowClass(rowData) : undefined,
                        {
                          'snc-datatable-row-selected': isRowSelected(rowData),
                          'snc-datatable-row-odd': rowIndex % 2 === 1
                        }
                      ],
                      style: rowStyle ? rowStyle(rowData) : undefined
                    },
                    { data: rowData, index: rowIndex }
                  )
                "
                @click="onRowClick($event, rowData, rowIndex)"
                @dblclick="onRowDblClick($event, rowData, rowIndex)"
              >
                <template v-for="col in columns" :key="col.key">
                  <td
                    v-if="shouldRenderRowspanCell(rowIndex, col)"
                    :rowspan="calculateRowGroupSize(rowIndex, col)"
                    v-bind="
                      pt(
                        'bodyCell',
                        {
                          class: [
                            'snc-datatable-body-cell',
                            col.props.class,
                            col.props.bodyClass,
                            {
                              'snc-datatable-frozen-column': col.props.frozen,
                              'snc-datatable-frozen-column-right':
                                col.props.frozen && col.props.alignFrozen === 'right'
                            }
                          ],
                          style: [col.props.style, col.props.bodyStyle]
                        },
                        { data: rowData, index: rowIndex, column: col.props }
                      )
                    "
                  >
                    <button
                      v-if="col.props.expander"
                      type="button"
                      class="snc-datatable-row-toggle-button"
                      :aria-expanded="isRowExpanded(rowData, rowIndex)"
                      :aria-label="
                        isRowExpanded(rowData, rowIndex)
                          ? locale.aria.collapseRow
                          : locale.aria.expandRow
                      "
                      @click="toggleRowExpansion($event, rowData, rowIndex)"
                    >
                      <SncIcon
                        :icon="
                          isRowExpanded(rowData, rowIndex) ? SncIconChevronDown : SncIconChevronRight
                        "
                      />
                    </button>

                    <button
                      v-else-if="col.props.selectionMode === 'multiple'"
                      type="button"
                      role="checkbox"
                      :aria-checked="isRowSelected(rowData) ? 'true' : 'false'"
                      :aria-label="
                        isRowSelected(rowData) ? locale.aria.unselectRow : locale.aria.selectRow
                      "
                      class="snc-datatable-checkbox"
                      :class="{ 'snc-datatable-checkbox-checked': isRowSelected(rowData) }"
                      @click.stop="toggleRowSelection($event, rowData, rowIndex, true)"
                    >
                      <SncIcon
                        v-if="isRowSelected(rowData)"
                        :icon="SncIconCheck"
                        :size="12"
                        :stroke-width="3"
                      />
                    </button>

                    <button
                      v-else-if="col.props.selectionMode === 'single'"
                      type="button"
                      role="radio"
                      :aria-checked="isRowSelected(rowData) ? 'true' : 'false'"
                      :aria-label="
                        isRowSelected(rowData) ? locale.aria.unselectRow : locale.aria.selectRow
                      "
                      class="snc-datatable-radiobutton"
                      :class="{ 'snc-datatable-radiobutton-checked': isRowSelected(rowData) }"
                      @click.stop="toggleRowSelection($event, rowData, rowIndex, true)"
                    >
                      <span v-if="isRowSelected(rowData)" class="snc-datatable-radiobutton-dot" />
                    </button>

                    <SncSlotRender
                      v-else-if="col.slots.body"
                      :slot-fn="col.slots.body"
                      :slot-props="{
                        data: rowData,
                        field: col.props.field,
                        index: rowIndex
                      }"
                    />

                    <template v-else>
                      {{ resolveFieldData(rowData, col.props.field) }}
                    </template>
                  </td>
                </template>
              </tr>

              <tr
                v-if="isRowGroupExpanded(rowData) && $slots.expansion && isRowExpanded(rowData, rowIndex)"
                v-bind="pt('rowExpansion', { class: 'snc-datatable-row-expansion' })"
              >
                <td :colspan="columns.length">
                  <slot name="expansion" :data="rowData" :index="rowIndex" />
                </td>
              </tr>

              <tr
                v-if="isRowGroupExpanded(rowData) && shouldRenderGroupFooter(rowIndex)"
                v-bind="pt('rowGroupFooter', { class: 'snc-datatable-row-group-footer' })"
              >
                <td
                  :colspan="columns.length"
                  v-bind="pt('rowGroupFooterCell', { class: 'snc-datatable-row-group-footer-cell' })"
                >
                  <slot name="groupfooter" :data="rowData" :index="rowIndex" />
                </td>
              </tr>
            </template>
          </template>

          <tr v-else v-bind="pt('emptyMessage', { class: 'snc-datatable-empty-message' })">
            <td :colspan="Math.max(1, columns.length)">
              <slot name="empty">{{ locale.emptyMessage }}</slot>
            </td>
          </tr>
        </tbody>

        <tfoot v-if="hasFooterRow" v-bind="pt('tfoot', { class: 'snc-datatable-tfoot' })">
          <template v-if="footerGroups.length > 0">
            <tr
              v-for="row in footerGroups"
              :key="row.key"
              v-bind="pt('footerRow', { class: 'snc-datatable-footer-row' })"
            >
              <td
                v-for="col in row.columns"
                :key="col.key"
                :colspan="col.props.colspan"
                :rowspan="col.props.rowspan"
                v-bind="
                  pt('footerCell', {
                    class: ['snc-datatable-footer-cell', col.props.class, col.props.footerClass],
                    style: [col.props.style, col.props.footerStyle]
                  })
                "
              >
                <SncSlotRender
                  v-if="col.slots.footer"
                  :slot-fn="col.slots.footer"
                  :slot-props="{ column: col.props }"
                />
                <template v-else>{{ col.props.footer }}</template>
              </td>
            </tr>
          </template>
          <tr v-else v-bind="pt('footerRow', { class: 'snc-datatable-footer-row' })">
            <td
              v-for="col in columns"
              :key="col.key"
              v-bind="
                pt('footerCell', {
                  class: ['snc-datatable-footer-cell', col.props.class, col.props.footerClass],
                  style: [col.props.style, col.props.footerStyle]
                })
              "
            >
              <SncSlotRender
                v-if="col.slots.footer"
                :slot-fn="col.slots.footer"
                :slot-props="{ column: col.props }"
              />
              <template v-else>{{ col.props.footer }}</template>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>

    <SncPaginator
      v-if="showBottomPaginator"
      :first="internalFirst"
      :rows="internalRows"
      :total-records="effectiveTotalRecords"
      :rows-per-page-options="rowsPerPageOptions"
      :template="paginatorTemplate"
      :current-page-report-template="currentPageReportTemplate"
      :always-show="alwaysShowPaginator"
      class="snc-datatable-paginator-bottom"
      v-bind="pt('pcPaginator')"
      @page="onPage"
    >
      <template v-if="$slots.paginatorstart" #start="slotProps">
        <slot name="paginatorstart" v-bind="slotProps" />
      </template>
      <template v-if="$slots.paginatorend" #end="slotProps">
        <slot name="paginatorend" v-bind="slotProps" />
      </template>
    </SncPaginator>

    <div v-if="$slots.footer" v-bind="pt('footer', { class: 'snc-datatable-footer' })">
      <slot name="footer" />
    </div>
  </div>
</template>
