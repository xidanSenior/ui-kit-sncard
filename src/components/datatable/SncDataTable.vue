<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useSlots, watch, type StyleValue } from 'vue'
import { useClickOutside } from '../../composables/useClickOutside'
import { useEscapeStack } from '../../composables/useEscapeStack'
import {
  mergePassThroughAttrs,
  resolvePassThroughSection,
  usePassThrough
} from '../../composables/usePassThrough'
import { useSncLocale } from '../../config/plugin'
import {
  SncIcon,
  SncIconArrowDown,
  SncIconArrowUp,
  SncIconArrowUpDown,
  SncIconCheck,
  SncIconChevronDown,
  SncIconChevronRight,
  SncIconClose,
  SncIconFilter,
  SncIconMenu,
  SncIconPencil,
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
  SncDataTableCellEditCancelEvent,
  SncDataTableCellEditCompleteEvent,
  SncDataTableCellEditInitEvent,
  SncDataTableColumnReorderEvent,
  SncDataTableColumnResizeEndEvent,
  SncDataTableExpandedRows,
  SncDataTableExportCSVOptions,
  SncDataTableFilterEvent,
  SncDataTablePassThroughSections,
  SncDataTableProps,
  SncDataTableRowClickEvent,
  SncDataTableRowContextMenuEvent,
  SncDataTableRowEditEvent,
  SncDataTableRowEditSaveEvent,
  SncDataTableRowExpandEvent,
  SncDataTableRowGroupEvent,
  SncDataTableRowReorderEvent,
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
  expandableRowGroups: false,
  resizableColumns: false,
  columnResizeMode: 'fit',
  reorderableColumns: false,
  contextMenu: false,
  stateStorage: 'session',
  csvSeparator: ',',
  exportFilename: 'download'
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
  'update:editingRows': [rows: unknown[]]
  'update:contextMenuSelection': [selection: unknown]
  page: [event: SncPaginatorPageState]
  sort: [event: SncDataTableSortEvent]
  filter: [event: SncDataTableFilterEvent]
  'row-click': [event: SncDataTableRowClickEvent]
  'row-dblclick': [event: SncDataTableRowClickEvent]
  'row-contextmenu': [event: SncDataTableRowContextMenuEvent]
  'row-select': [event: SncDataTableRowSelectEvent]
  'row-unselect': [event: SncDataTableRowSelectEvent]
  'row-select-all': [event: { originalEvent: Event; data: unknown[] }]
  'row-unselect-all': [event: { originalEvent: Event }]
  'row-expand': [event: SncDataTableRowExpandEvent]
  'row-collapse': [event: SncDataTableRowExpandEvent]
  'rowgroup-expand': [event: SncDataTableRowGroupEvent]
  'rowgroup-collapse': [event: SncDataTableRowGroupEvent]
  'cell-edit-init': [event: SncDataTableCellEditInitEvent]
  'cell-edit-complete': [event: SncDataTableCellEditCompleteEvent]
  'cell-edit-cancel': [event: SncDataTableCellEditCancelEvent]
  'row-edit-init': [event: SncDataTableRowEditEvent]
  'row-edit-save': [event: SncDataTableRowEditSaveEvent]
  'row-edit-cancel': [event: SncDataTableRowEditEvent]
  'column-resize-end': [event: SncDataTableColumnResizeEndEvent]
  'column-reorder': [event: SncDataTableColumnReorderEvent]
  'row-reorder': [event: SncDataTableRowReorderEvent]
  'state-save': [state: Record<string, unknown>]
  'state-restore': [state: Record<string, unknown>]
}>()

const slots = useSlots()
const locale = useSncLocale()

const rootRef = ref<HTMLElement | null>(null)
const tableContainerRef = ref<HTMLElement | null>(null)
const internalFirst = ref(props.first)
const internalRows = ref(props.rows)
const internalSortField = ref<string | ((item: unknown) => unknown) | undefined>(props.sortField)
const internalSortOrder = ref<1 | -1 | 0 | null>(props.sortOrder ?? null)
const internalMultiSortMeta = ref<SncSortMeta[] | null>(props.multiSortMeta ?? null)
const openFilterColumnKey = ref<string | null>(null)
const filterPopoverRef = ref<HTMLElement | null>(null)

// Состояние переупорядочивания и изменения ширины колонок
const columnOrder = ref<string[]>([])
const columnWidths = ref<Record<string, number>>({})
const resizingActive = ref(false)
const resizeHelperLeft = ref(0)

// Состояние перетаскивания колонок и строк
const dragColumnIndex = ref<number | null>(null)
const dragOverColumnIndex = ref<number | null>(null)
const dragRowIndex = ref<number | null>(null)
const dragOverRowIndex = ref<number | null>(null)

// Состояние редактирования ячеек и строк
const editingCellKey = ref<string | null>(null)
const editingCellDraft = ref<Record<string, unknown> | null>(null)
const rowEditDrafts = ref<Record<string, Record<string, unknown>>>({})

// Состояние виртуального скролла
const virtualScrollTop = ref(0)
const virtualViewportHeight = ref(400)
let virtualScrollTimer: ReturnType<typeof setTimeout> | null = null
let virtualResizeObserver: ResizeObserver | null = null

// Флаг восстановления состояния, чтобы не перезаписывать storage при чтении
let isRestoringState = false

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

function setFilterPopoverRef(el: unknown): void {
  filterPopoverRef.value = el instanceof HTMLElement ? el : null
}

const isFilterMenuOpen = computed(() => openFilterColumnKey.value !== null)
watch(isFilterMenuOpen, (open) => {
  if (!open) {
    filterPopoverRef.value = null
  }
})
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
const rawColumns = computed(() => schema.value.columns)
const headerGroups = computed(() => schema.value.headerGroups)
const footerGroups = computed(() => schema.value.footerGroups)

const columns = computed<ParsedColumn[]>(() => {
  const base = rawColumns.value
  if (columnOrder.value.length === 0) return base
  const byKey = new Map(base.map((col) => [col.key, col]))
  const ordered: ParsedColumn[] = []
  for (const key of columnOrder.value) {
    const found = byKey.get(key)
    if (found) {
      ordered.push(found)
      byKey.delete(key)
    }
  }
  for (const rest of byKey.values()) {
    ordered.push(rest)
  }
  return ordered
})

const hasRowReorderColumn = computed(() => columns.value.some((col) => Boolean(col.props.rowReorder)))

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

const frozenRows = computed<unknown[]>(() => props.frozenValue ?? [])

// --- Виртуальный скролл ---

const isVirtualScroll = computed(
  () =>
    Boolean(props.scrollable) &&
    Boolean(props.virtualScrollerOptions) &&
    (props.virtualScrollerOptions?.itemSize ?? 0) > 0
)

const virtualWindow = computed(() => {
  const rows = visibleRows.value
  if (!isVirtualScroll.value || !props.virtualScrollerOptions) {
    return {
      items: rows.map((data, index) => ({ data, index })),
      topSpacer: 0,
      bottomSpacer: 0
    }
  }

  const itemSize = props.virtualScrollerOptions.itemSize
  const buffer = props.virtualScrollerOptions.numToleratedItems ?? 4
  const total = rows.length
  const visibleCount = Math.max(1, Math.ceil(virtualViewportHeight.value / itemSize))
  const start = Math.max(0, Math.floor(virtualScrollTop.value / itemSize) - buffer)
  const end = Math.min(total, start + visibleCount + buffer * 2)

  const items: Array<{ data: unknown; index: number }> = []
  for (let i = start; i < end; i++) {
    items.push({ data: rows[i], index: i })
  }

  return {
    items,
    topSpacer: start * itemSize,
    bottomSpacer: Math.max(0, (total - end) * itemSize)
  }
})

function onTableContainerScroll(event: Event): void {
  if (!isVirtualScroll.value || !props.virtualScrollerOptions) return
  const target = event.target as HTMLElement
  const nextTop = target.scrollTop
  if (target.clientHeight > 0) {
    virtualViewportHeight.value = target.clientHeight
  }
  const delay = props.virtualScrollerOptions.delay ?? 0
  if (delay > 0) {
    if (virtualScrollTimer !== null) clearTimeout(virtualScrollTimer)
    virtualScrollTimer = setTimeout(() => {
      virtualScrollTop.value = nextTop
    }, delay)
  } else {
    virtualScrollTop.value = nextTop
  }
}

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

function mergeColumnPt(
  section: 'headerCell' | 'bodyCell' | 'footerCell',
  col: ParsedColumn,
  tableAttrs: Record<string, unknown>,
  extraContext: Record<string, unknown> = {}
): Record<string, unknown> {
  const colSection = col.props.pt?.[section]
  if (!colSection) return tableAttrs
  const colAttrs = resolvePassThroughSection(colSection, {
    props: col.props,
    state: {},
    context: extraContext
  })
  return mergePassThroughAttrs(tableAttrs, colAttrs)
}

function getColumnCellStyle(col: ParsedColumn, extraStyle?: StyleValue): StyleValue[] {
  const width = columnWidths.value[col.key]
  const widthStyle = width !== undefined ? { width: `${width}px`, minWidth: `${width}px` } : undefined
  return [col.props.style, extraStyle, widthStyle]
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
    saveState()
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
  saveState()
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
  saveState()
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
  saveState()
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

function isRowContextMenuSelected(rowData: unknown): boolean {
  if (!props.contextMenu || props.contextMenuSelection === null || props.contextMenuSelection === undefined) {
    return false
  }
  return isSameRow(props.contextMenuSelection, rowData)
}

const allVisibleSelected = computed(() => {
  if (visibleRows.value.length === 0 || !Array.isArray(props.selection)) return false
  return visibleRows.value.every((row) => isRowSelected(row))
})

function toggleSelectAll(event: Event): void {
  const existing = Array.isArray(props.selection) ? props.selection : []
  if (allVisibleSelected.value) {
    const next = existing.filter((item) => !visibleRows.value.some((row) => isSameRow(item, row)))
    emit('update:selection', next)
    emit('row-unselect-all', { originalEvent: event })
  } else {
    const next = [...existing]
    for (const row of visibleRows.value) {
      if (!next.some((item) => isSameRow(item, row))) {
        next.push(row)
      }
    }
    emit('update:selection', next)
    emit('row-select-all', { originalEvent: event, data: next })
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

function onRowContextMenu(event: MouseEvent, rowData: unknown, index: number): void {
  if (!props.contextMenu) return
  event.preventDefault()
  emit('update:contextMenuSelection', rowData)
  emit('row-contextmenu', { originalEvent: event, data: rowData, index })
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

// --- Редактирование ячеек (editMode="cell") и строк (editMode="row") ---

function cloneRowData(rowData: unknown): Record<string, unknown> {
  if (rowData && typeof rowData === 'object') {
    return { ...(rowData as Record<string, unknown>) }
  }
  return {}
}

function getCellKey(rowData: unknown, rowIndex: number, col: ParsedColumn): string {
  return `${getRowKey(rowData, rowIndex)}::${col.key}`
}

function isCellEditing(rowData: unknown, rowIndex: number, col: ParsedColumn): boolean {
  return (
    props.editMode === 'cell' &&
    Boolean(col.slots.editor) &&
    editingCellKey.value === getCellKey(rowData, rowIndex, col)
  )
}

function startCellEdit(event: Event, rowData: unknown, rowIndex: number, col: ParsedColumn): void {
  if (props.editMode !== 'cell' || !col.slots.editor) return
  const cellKey = getCellKey(rowData, rowIndex, col)
  if (editingCellKey.value === cellKey) return
  editingCellKey.value = cellKey
  editingCellDraft.value = cloneRowData(rowData)
  emit('cell-edit-init', {
    originalEvent: event,
    data: rowData,
    field: col.props.field ?? col.key,
    index: rowIndex
  })
}

function completeCellEdit(event: Event, rowData: unknown, rowIndex: number, col: ParsedColumn): void {
  if (!isCellEditing(rowData, rowIndex, col)) return
  const draft = editingCellDraft.value ?? cloneRowData(rowData)
  const field = col.props.field ?? col.key
  const oldVal = resolveFieldData(rowData, field)
  const newVal = resolveFieldData(draft, field)
  editingCellKey.value = null
  editingCellDraft.value = null
  emit('cell-edit-complete', {
    originalEvent: event,
    data: rowData,
    newData: draft,
    value: oldVal,
    newValue: newVal,
    field,
    index: rowIndex
  })
}

function cancelCellEdit(event: Event, rowData: unknown, rowIndex: number, col: ParsedColumn): void {
  if (!isCellEditing(rowData, rowIndex, col)) return
  editingCellKey.value = null
  editingCellDraft.value = null
  emit('cell-edit-cancel', {
    originalEvent: event,
    data: rowData,
    field: col.props.field ?? col.key,
    index: rowIndex
  })
}

function onCellFocusOut(event: FocusEvent, rowData: unknown, rowIndex: number, col: ParsedColumn): void {
  if (!isCellEditing(rowData, rowIndex, col)) return
  const cellEl = event.currentTarget as HTMLElement | null
  const related = event.relatedTarget as Node | null
  if (cellEl && related && cellEl.contains(related)) return
  completeCellEdit(event, rowData, rowIndex, col)
}

function isRowEditing(rowData: unknown): boolean {
  if (props.editMode !== 'row' || !Array.isArray(props.editingRows)) return false
  return props.editingRows.some((item) => isSameRow(item, rowData))
}

function getRowEditDraft(rowData: unknown, rowIndex: number): Record<string, unknown> {
  const key = getRowKey(rowData, rowIndex)
  if (!rowEditDrafts.value[key]) {
    rowEditDrafts.value[key] = cloneRowData(rowData)
  }
  return rowEditDrafts.value[key]!
}

function onRowEditInit(event: Event, rowData: unknown, rowIndex: number): void {
  event.stopPropagation()
  const key = getRowKey(rowData, rowIndex)
  rowEditDrafts.value[key] = cloneRowData(rowData)
  const current = Array.isArray(props.editingRows) ? [...props.editingRows] : []
  if (!current.some((item) => isSameRow(item, rowData))) {
    current.push(rowData)
  }
  emit('update:editingRows', current)
  emit('row-edit-init', { originalEvent: event, data: rowData, index: rowIndex })
}

function onRowEditSave(event: Event, rowData: unknown, rowIndex: number): void {
  event.stopPropagation()
  const key = getRowKey(rowData, rowIndex)
  const draft = rowEditDrafts.value[key] ?? cloneRowData(rowData)
  delete rowEditDrafts.value[key]
  const current = Array.isArray(props.editingRows)
    ? props.editingRows.filter((item) => !isSameRow(item, rowData))
    : []
  emit('update:editingRows', current)
  emit('row-edit-save', {
    originalEvent: event,
    data: rowData,
    newData: draft,
    index: rowIndex
  })
}

function onRowEditCancel(event: Event, rowData: unknown, rowIndex: number): void {
  event.stopPropagation()
  const key = getRowKey(rowData, rowIndex)
  delete rowEditDrafts.value[key]
  const current = Array.isArray(props.editingRows)
    ? props.editingRows.filter((item) => !isSameRow(item, rowData))
    : []
  emit('update:editingRows', current)
  emit('row-edit-cancel', { originalEvent: event, data: rowData, index: rowIndex })
}

// --- Изменение ширины колонок (Column Resize) ---

interface ResizeSession {
  colKey: string
  nextColKey: string | null
  thEl: HTMLElement
  startX: number
  startWidth: number
  nextStartWidth: number
}

let activeResize: ResizeSession | null = null

function onColumnResizeMove(event: MouseEvent): void {
  if (!activeResize || !rootRef.value) return
  const rootRect = rootRef.value.getBoundingClientRect()
  resizeHelperLeft.value = event.clientX - rootRect.left
}

function onColumnResizeEnd(event: MouseEvent): void {
  if (!activeResize) return
  const session = activeResize
  activeResize = null
  resizingActive.value = false
  document.removeEventListener('mousemove', onColumnResizeMove)
  document.removeEventListener('mouseup', onColumnResizeEnd)

  const delta = event.clientX - session.startX
  const minWidth = 48
  const nextWidth = Math.max(minWidth, Math.round(session.startWidth + delta))
  const updated: Record<string, number> = {
    ...columnWidths.value,
    [session.colKey]: nextWidth
  }

  if (props.columnResizeMode === 'fit' && session.nextColKey) {
    const appliedDelta = nextWidth - session.startWidth
    updated[session.nextColKey] = Math.max(minWidth, Math.round(session.nextStartWidth - appliedDelta))
  }

  columnWidths.value = updated
  emit('column-resize-end', { element: session.thEl, delta })
  saveState()
}

function onColumnResizeStart(event: MouseEvent, col: ParsedColumn, colIndex: number): void {
  if (!props.resizableColumns) return
  event.preventDefault()
  event.stopPropagation()
  const resizer = event.currentTarget as HTMLElement | null
  const thEl = resizer?.closest('th') as HTMLElement | null
  if (!thEl) return

  const nextCol = columns.value[colIndex + 1]
  const nextTh = thEl.nextElementSibling as HTMLElement | null
  const startWidth = columnWidths.value[col.key] ?? (thEl.offsetWidth || 120)
  const nextStartWidth = nextCol
    ? (columnWidths.value[nextCol.key] ?? (nextTh?.offsetWidth || 120))
    : 0

  activeResize = {
    colKey: col.key,
    nextColKey: nextCol?.key ?? null,
    thEl,
    startX: event.clientX,
    startWidth,
    nextStartWidth
  }

  if (rootRef.value) {
    const rootRect = rootRef.value.getBoundingClientRect()
    resizeHelperLeft.value = event.clientX - rootRect.left
  }
  resizingActive.value = true
  document.addEventListener('mousemove', onColumnResizeMove)
  document.addEventListener('mouseup', onColumnResizeEnd)
}

// --- Перетаскивание колонок и строк (Reorder) ---

function onColumnDragStart(event: DragEvent, colIndex: number): void {
  if (!props.reorderableColumns) return
  dragColumnIndex.value = colIndex
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(colIndex))
  }
}

function onColumnDragOver(event: DragEvent, colIndex: number): void {
  if (!props.reorderableColumns || dragColumnIndex.value === null) return
  event.preventDefault()
  dragOverColumnIndex.value = colIndex
}

function onColumnDrop(event: DragEvent, dropIndex: number): void {
  if (!props.reorderableColumns || dragColumnIndex.value === null) return
  event.preventDefault()
  const dragIndex = dragColumnIndex.value
  dragColumnIndex.value = null
  dragOverColumnIndex.value = null
  if (dragIndex === dropIndex) return

  const keys = columns.value.map((col) => col.key)
  const [moved] = keys.splice(dragIndex, 1)
  if (moved === undefined) return
  keys.splice(dropIndex, 0, moved)
  columnOrder.value = keys
  emit('column-reorder', { originalEvent: event, dragIndex, dropIndex })
  saveState()
}

function onColumnDragEnd(): void {
  dragColumnIndex.value = null
  dragOverColumnIndex.value = null
}

function onRowDragStart(event: DragEvent, rowIndex: number): void {
  if (!hasRowReorderColumn.value) return
  dragRowIndex.value = rowIndex
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(rowIndex))
  }
}

function onRowDragOver(event: DragEvent, rowIndex: number): void {
  if (!hasRowReorderColumn.value || dragRowIndex.value === null) return
  event.preventDefault()
  dragOverRowIndex.value = rowIndex
}

function onRowDrop(event: DragEvent, dropIndex: number): void {
  if (!hasRowReorderColumn.value || dragRowIndex.value === null) return
  event.preventDefault()
  const dragIndex = dragRowIndex.value
  dragRowIndex.value = null
  dragOverRowIndex.value = null
  if (dragIndex === dropIndex) return

  const draggedRow = visibleRows.value[dragIndex]
  const targetRow = visibleRows.value[dropIndex]
  const nextValue = [...(props.value ?? [])]
  const sourceDragIdx =
    draggedRow !== undefined ? nextValue.findIndex((item) => isSameRow(item, draggedRow)) : -1
  const sourceDropIdx =
    targetRow !== undefined ? nextValue.findIndex((item) => isSameRow(item, targetRow)) : -1
  if (sourceDragIdx < 0 || sourceDropIdx < 0 || sourceDragIdx === sourceDropIdx) return
  const [moved] = nextValue.splice(sourceDragIdx, 1)
  nextValue.splice(sourceDropIdx, 0, moved)
  emit('row-reorder', {
    originalEvent: event,
    dragIndex: sourceDragIdx,
    dropIndex: sourceDropIdx,
    value: nextValue
  })
}

function onRowDragEnd(): void {
  dragRowIndex.value = null
  dragOverRowIndex.value = null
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

// --- Экспорт в CSV ---

const PURE_NUMERIC_CSV_RE = /^[+-]?\d+([.,]\d+)?$/
const CSV_FORMULA_PREFIX_RE = /^[=+\-@\t\r]/

function escapeCsvValue(raw: unknown, escapeFormulas = true): string {
  let str = raw === null || raw === undefined ? '' : String(raw)
  if (escapeFormulas && CSV_FORMULA_PREFIX_RE.test(str) && !PURE_NUMERIC_CSV_RE.test(str)) {
    str = `'${str}`
  }
  const escaped = str.replace(/"/g, '""')
  return `"${escaped}"`
}

function exportCSV(options?: SncDataTableExportCSVOptions): string {
  const sep = props.csvSeparator ?? ','
  const escapeFormulas = options?.escapeFormulas ?? true
  const exportCols = columns.value.filter(
    (col) => Boolean(col.props.field) && col.props.exportable !== false
  )

  let dataToExport: unknown[]
  if (options?.selectionOnly) {
    if (Array.isArray(props.selection)) {
      dataToExport = props.selection
    } else if (props.selection !== null && props.selection !== undefined) {
      dataToExport = [props.selection]
    } else {
      dataToExport = []
    }
  } else {
    dataToExport = processedData.value
  }

  const lines: string[] = []
  lines.push(
    exportCols
      .map((col) =>
        escapeCsvValue(col.props.exportHeader ?? col.props.header ?? col.props.field, escapeFormulas)
      )
      .join(sep)
  )

  for (const row of dataToExport) {
    const cells = exportCols.map((col) => {
      const field = col.props.field!
      const rawValue = resolveFieldData(row, field)
      const formatted = props.exportFunction
        ? props.exportFunction({ data: rawValue, field })
        : rawValue
      return escapeCsvValue(formatted, escapeFormulas)
    })
    lines.push(cells.join(sep))
  }

  const csv = lines.join('\r\n')

  if (
    typeof document !== 'undefined' &&
    typeof URL !== 'undefined' &&
    typeof URL.createObjectURL === 'function'
  ) {
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `${props.exportFilename ?? 'download'}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return csv
}

// --- Сохранение состояния (Stateful) ---

function getStorage(): Storage | null {
  if (typeof window === 'undefined') return null
  try {
    return props.stateStorage === 'local' ? window.localStorage : window.sessionStorage
  } catch {
    return null
  }
}

function saveState(): void {
  if (!props.stateKey || isRestoringState) return
  const storage = getStorage()
  if (!storage) return

  const state: Record<string, unknown> = {
    first: internalFirst.value,
    rows: internalRows.value
  }
  if (typeof internalSortField.value === 'string') {
    state.sortField = internalSortField.value
  }
  if (internalSortOrder.value !== null) {
    state.sortOrder = internalSortOrder.value
  }
  if (internalMultiSortMeta.value && internalMultiSortMeta.value.length > 0) {
    state.multiSortMeta = internalMultiSortMeta.value
  }
  if (props.filters) {
    state.filters = props.filters
  }
  if (props.selection !== undefined) {
    state.selection = props.selection
  }
  if (props.expandedRows !== undefined) {
    state.expandedRows = props.expandedRows
  }
  if (props.expandedRowGroups !== undefined) {
    state.expandedRowGroups = props.expandedRowGroups
  }
  if (Object.keys(columnWidths.value).length > 0) {
    state.columnWidths = columnWidths.value
  }
  if (columnOrder.value.length > 0) {
    state.columnOrder = columnOrder.value
  }

  try {
    storage.setItem(props.stateKey, JSON.stringify(state))
    emit('state-save', state)
  } catch {
    // Игнорируем переполнение квоты storage
  }
}

function restoreState(): void {
  if (!props.stateKey) return
  const storage = getStorage()
  if (!storage) return

  let raw: string | null
  try {
    raw = storage.getItem(props.stateKey)
  } catch {
    return
  }
  if (!raw) return

  try {
    const state = JSON.parse(raw) as Record<string, unknown>
    isRestoringState = true

    if (typeof state.first === 'number') {
      internalFirst.value = state.first
      emit('update:first', state.first)
    }
    if (typeof state.rows === 'number') {
      internalRows.value = state.rows
      emit('update:rows', state.rows)
    }
    if (typeof state.sortField === 'string') {
      internalSortField.value = state.sortField
      emit('update:sortField', state.sortField)
    }
    if (state.sortOrder === 1 || state.sortOrder === -1 || state.sortOrder === 0) {
      internalSortOrder.value = state.sortOrder
      emit('update:sortOrder', state.sortOrder)
    }
    if (Array.isArray(state.multiSortMeta)) {
      internalMultiSortMeta.value = state.multiSortMeta as SncSortMeta[]
      emit('update:multiSortMeta', internalMultiSortMeta.value)
    }
    if (state.filters && typeof state.filters === 'object') {
      emit('update:filters', state.filters as SncDataTableFilters)
    }
    if (state.selection !== undefined) {
      emit('update:selection', state.selection)
    }
    if (state.expandedRows !== undefined) {
      emit('update:expandedRows', state.expandedRows as SncDataTableExpandedRows)
    }
    if (Array.isArray(state.expandedRowGroups)) {
      emit('update:expandedRowGroups', state.expandedRowGroups)
    }
    if (state.columnWidths && typeof state.columnWidths === 'object' && !Array.isArray(state.columnWidths)) {
      const sanitizedWidths: Record<string, number> = {}
      for (const [key, val] of Object.entries(state.columnWidths as Record<string, unknown>)) {
        if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
          sanitizedWidths[key] = val
        }
      }
      columnWidths.value = sanitizedWidths
    }
    if (Array.isArray(state.columnOrder)) {
      columnOrder.value = state.columnOrder as string[]
    }

    emit('state-restore', state)
  } catch {
    // Невалидный JSON игнорируем
  } finally {
    isRestoringState = false
  }
}

function clearState(): void {
  if (!props.stateKey) return
  const storage = getStorage()
  if (!storage) return
  try {
    storage.removeItem(props.stateKey)
  } catch {
    // Игнорируем ошибку доступа
  }
}

watch(
  () =>
    props.stateKey
      ? [props.filters, props.selection, props.expandedRows, props.expandedRowGroups]
      : null,
  (tracked) => {
    if (tracked) {
      saveState()
    }
  },
  { deep: true }
)

watch(
  () => props.editingRows,
  (nextEditing) => {
    if (!Array.isArray(nextEditing) || nextEditing.length === 0) {
      if (Object.keys(rowEditDrafts.value).length > 0) {
        rowEditDrafts.value = {}
      }
      return
    }
    const activeKeys = new Set(
      visibleRows.value
        .map((row, idx) => (nextEditing.some((item) => isSameRow(item, row)) ? getRowKey(row, idx) : null))
        .filter((k): k is string => k !== null)
    )
    for (const draftKey of Object.keys(rowEditDrafts.value)) {
      if (!activeKeys.has(draftKey)) {
        delete rowEditDrafts.value[draftKey]
      }
    }
  }
)

watch(
  () => visibleRows.value.length,
  (len) => {
    if (!isVirtualScroll.value || !props.virtualScrollerOptions) return
    const maxScroll = Math.max(0, len * props.virtualScrollerOptions.itemSize - virtualViewportHeight.value)
    if (virtualScrollTop.value > maxScroll) {
      virtualScrollTop.value = 0
      if (tableContainerRef.value) {
        tableContainerRef.value.scrollTop = 0
      }
    }
  }
)

onMounted(() => {
  restoreState()
  if (isVirtualScroll.value) {
    const container = tableContainerRef.value
    if (container && container.clientHeight > 0) {
      virtualViewportHeight.value = container.clientHeight
    } else if (props.scrollHeight && props.scrollHeight.endsWith('px')) {
      const parsed = Number.parseFloat(props.scrollHeight)
      if (!Number.isNaN(parsed) && parsed > 0) {
        virtualViewportHeight.value = parsed
      }
    }
    if (typeof ResizeObserver !== 'undefined' && container) {
      virtualResizeObserver = new ResizeObserver(() => {
        if (container.clientHeight > 0) {
          virtualViewportHeight.value = container.clientHeight
        }
      })
      virtualResizeObserver.observe(container)
    }
  }
})

onBeforeUnmount(() => {
  if (activeResize) {
    document.removeEventListener('mousemove', onColumnResizeMove)
    document.removeEventListener('mouseup', onColumnResizeEnd)
    activeResize = null
  }
  if (virtualScrollTimer !== null) {
    clearTimeout(virtualScrollTimer)
    virtualScrollTimer = null
  }
  virtualResizeObserver?.disconnect()
  virtualResizeObserver = null
})

// --- Пагинация ---

function onPage(state: SncPaginatorPageState): void {
  internalFirst.value = state.first
  internalRows.value = state.rows
  emit('update:first', state.first)
  emit('update:rows', state.rows)
  emit('page', state)
  saveState()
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

defineExpose({
  exportCSV,
  saveState,
  restoreState,
  clearState
})
</script>

<template>
  <div
    ref="rootRef"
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
            'snc-datatable-resizable': resizableColumns,
            'snc-datatable-resizable-fit': resizableColumns && columnResizeMode === 'fit',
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

    <div
      v-if="resizingActive"
      class="snc-datatable-column-resizer-helper"
      :style="{ insetInlineStart: `${resizeHelperLeft}px` }"
    />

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
      ref="tableContainerRef"
      v-bind="
        pt('tableContainer', {
          class: 'snc-datatable-table-container',
          style: containerStyle
        })
      "
      @scroll="onTableContainerScroll"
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
              v-for="(col, colIndex) in columns"
              :key="col.key"
              :draggable="reorderableColumns ? 'true' : undefined"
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
                mergeColumnPt(
                  'headerCell',
                  col,
                  pt('headerCell', {
                    class: [
                      'snc-datatable-header-cell',
                      col.props.class,
                      col.props.headerClass,
                      {
                        'snc-datatable-sortable-column': col.props.sortable,
                        'snc-datatable-column-sorted': getColumnSortOrder(col) !== 0,
                        'snc-datatable-reorderable-column': reorderableColumns,
                        'snc-datatable-column-drag-over': dragOverColumnIndex === colIndex,
                        'snc-datatable-frozen-column': col.props.frozen,
                        'snc-datatable-frozen-column-right':
                          col.props.frozen && col.props.alignFrozen === 'right'
                      }
                    ],
                    style: getColumnCellStyle(col, col.props.headerStyle)
                  }),
                  { column: col.props }
                )
              "
              @click="onSortHeaderClick($event, col)"
              @dragstart="onColumnDragStart($event, colIndex)"
              @dragover="onColumnDragOver($event, colIndex)"
              @drop="onColumnDrop($event, colIndex)"
              @dragend="onColumnDragEnd"
            >
              <span
                v-if="resizableColumns"
                v-bind="pt('columnResizer', { class: 'snc-datatable-column-resizer' })"
                @mousedown="onColumnResizeStart($event, col, colIndex)"
                @click.stop
              />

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
                    :ref="setFilterPopoverRef"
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

        <!-- Закреплённые сверху строки (frozenValue) -->
        <tbody
          v-if="frozenRows.length > 0"
          v-bind="pt('frozenTbody', { class: 'snc-datatable-frozen-tbody' })"
        >
          <tr
            v-for="(frozenRow, fIdx) in frozenRows"
            :key="`frozen-${getRowKey(frozenRow, fIdx)}`"
            class="snc-datatable-body-row snc-datatable-frozen-row"
          >
            <td
              v-for="col in columns"
              :key="`frozen-${col.key}`"
              :class="[
                'snc-datatable-body-cell',
                col.props.class,
                col.props.bodyClass,
                {
                  'snc-datatable-frozen-column': col.props.frozen,
                  'snc-datatable-frozen-column-right':
                    col.props.frozen && col.props.alignFrozen === 'right'
                }
              ]"
              :style="getColumnCellStyle(col, col.props.bodyStyle)"
            >
              <SncSlotRender
                v-if="col.slots.body"
                :slot-fn="col.slots.body"
                :slot-props="{
                  data: frozenRow,
                  field: col.props.field,
                  index: fIdx,
                  frozenRow: true
                }"
              />
              <template v-else-if="col.props.field">
                {{ resolveFieldData(frozenRow, col.props.field) }}
              </template>
            </td>
          </tr>
        </tbody>

        <tbody v-bind="pt('tbody', { class: 'snc-datatable-tbody' })">
          <template v-if="visibleRows.length > 0">
            <tr
              v-if="isVirtualScroll && virtualWindow.topSpacer > 0"
              aria-hidden="true"
              class="snc-datatable-virtual-spacer"
            >
              <td
                :colspan="columns.length"
                :style="{ height: `${virtualWindow.topSpacer}px`, padding: 0, border: 0 }"
              />
            </tr>

            <template
              v-for="{ data: rowData, index: rowIndex } in virtualWindow.items"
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
                          'snc-datatable-row-contextmenu-selected':
                            isRowContextMenuSelected(rowData),
                          'snc-datatable-row-editing': isRowEditing(rowData),
                          'snc-datatable-row-drag-over': dragOverRowIndex === rowIndex,
                          'snc-datatable-row-odd': rowIndex % 2 === 1
                        }
                      ],
                      style: [
                        rowStyle ? rowStyle(rowData) : undefined,
                        isVirtualScroll && virtualScrollerOptions
                          ? { height: `${virtualScrollerOptions.itemSize}px` }
                          : undefined
                      ]
                    },
                    { data: rowData, index: rowIndex }
                  )
                "
                @click="onRowClick($event, rowData, rowIndex)"
                @dblclick="onRowDblClick($event, rowData, rowIndex)"
                @contextmenu="onRowContextMenu($event, rowData, rowIndex)"
                @dragover="onRowDragOver($event, rowIndex)"
                @drop="onRowDrop($event, rowIndex)"
                @dragend="onRowDragEnd"
              >
                <template v-for="col in columns" :key="col.key">
                  <td
                    v-if="shouldRenderRowspanCell(rowIndex, col)"
                    :rowspan="calculateRowGroupSize(rowIndex, col)"
                    v-bind="
                      mergeColumnPt(
                        'bodyCell',
                        col,
                        pt(
                          'bodyCell',
                          {
                            class: [
                              'snc-datatable-body-cell',
                              col.props.class,
                              col.props.bodyClass,
                              {
                                'snc-datatable-cell-editable':
                                  editMode === 'cell' && Boolean(col.slots.editor),
                                'snc-datatable-cell-editing': isCellEditing(rowData, rowIndex, col),
                                'snc-datatable-frozen-column': col.props.frozen,
                                'snc-datatable-frozen-column-right':
                                  col.props.frozen && col.props.alignFrozen === 'right'
                              }
                            ],
                            style: getColumnCellStyle(col, col.props.bodyStyle)
                          },
                          { data: rowData, index: rowIndex, column: col.props }
                        ),
                        { data: rowData, index: rowIndex, column: col.props }
                      )
                    "
                    @click="
                      editMode === 'cell' &&
                        col.slots.editor &&
                        startCellEdit($event, rowData, rowIndex, col)
                    "
                    @keydown.enter="
                      isCellEditing(rowData, rowIndex, col) &&
                        completeCellEdit($event, rowData, rowIndex, col)
                    "
                    @keydown.esc.stop="
                      isCellEditing(rowData, rowIndex, col) &&
                        cancelCellEdit($event, rowData, rowIndex, col)
                    "
                    @focusout="onCellFocusOut($event, rowData, rowIndex, col)"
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

                    <span
                      v-else-if="col.props.rowReorder"
                      draggable="true"
                      role="button"
                      tabindex="0"
                      :aria-label="locale.aria.reorderRow ?? 'Перетащить строку'"
                      v-bind="
                        pt('rowReorderHandle', { class: 'snc-datatable-reorderable-row-handle' })
                      "
                      @dragstart="onRowDragStart($event, rowIndex)"
                      @click.stop
                    >
                      <SncIcon :icon="SncIconMenu" :size="16" />
                    </span>

                    <div
                      v-else-if="col.props.rowEditor"
                      class="snc-datatable-row-editor-actions"
                      @click.stop
                    >
                      <button
                        v-if="!isRowEditing(rowData)"
                        type="button"
                        :aria-label="locale.aria.editRow"
                        v-bind="pt('rowEditorInit', { class: 'snc-datatable-row-toggle-button' })"
                        @click="onRowEditInit($event, rowData, rowIndex)"
                      >
                        <SncIcon :icon="SncIconPencil" :size="15" />
                      </button>
                      <template v-else>
                        <button
                          type="button"
                          :aria-label="locale.aria.saveEdit"
                          v-bind="pt('rowEditorSave', { class: 'snc-datatable-row-toggle-button' })"
                          @click="onRowEditSave($event, rowData, rowIndex)"
                        >
                          <SncIcon :icon="SncIconCheck" :size="15" />
                        </button>
                        <button
                          type="button"
                          :aria-label="locale.aria.cancelEdit"
                          v-bind="
                            pt('rowEditorCancel', { class: 'snc-datatable-row-toggle-button' })
                          "
                          @click="onRowEditCancel($event, rowData, rowIndex)"
                        >
                          <SncIcon :icon="SncIconClose" :size="15" />
                        </button>
                      </template>
                    </div>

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
                      v-else-if="isCellEditing(rowData, rowIndex, col) && col.slots.editor"
                      :slot-fn="col.slots.editor"
                      :slot-props="{
                        data: editingCellDraft,
                        field: col.props.field,
                        index: rowIndex
                      }"
                    />

                    <SncSlotRender
                      v-else-if="isRowEditing(rowData) && col.slots.editor"
                      :slot-fn="col.slots.editor"
                      :slot-props="{
                        data: getRowEditDraft(rowData, rowIndex),
                        field: col.props.field,
                        index: rowIndex
                      }"
                    />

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
                v-if="
                  isRowGroupExpanded(rowData) && $slots.expansion && isRowExpanded(rowData, rowIndex)
                "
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

            <tr
              v-if="isVirtualScroll && virtualWindow.bottomSpacer > 0"
              aria-hidden="true"
              class="snc-datatable-virtual-spacer"
            >
              <td
                :colspan="columns.length"
                :style="{ height: `${virtualWindow.bottomSpacer}px`, padding: 0, border: 0 }"
              />
            </tr>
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
                mergeColumnPt(
                  'footerCell',
                  col,
                  pt('footerCell', {
                    class: ['snc-datatable-footer-cell', col.props.class, col.props.footerClass],
                    style: getColumnCellStyle(col, col.props.footerStyle)
                  }),
                  { column: col.props }
                )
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
