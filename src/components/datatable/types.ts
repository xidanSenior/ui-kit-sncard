import type { HTMLAttributes, StyleValue } from 'vue'
import type { SncPassThrough, SncSize } from '../../types'
import type { SncDataTableFilters, SncSortMeta } from '../../utils/filters'
import type { SncPaginatorPageState } from '../paginator/types'

export type SncDataTableSortMode = 'single' | 'multiple'
export type SncDataTableSelectionMode = 'single' | 'multiple'
export type SncDataTableFilterDisplay = 'row' | 'menu'
export type SncDataTableRowGroupMode = 'subheader' | 'rowspan'
export type SncDataTablePaginatorPosition = 'top' | 'bottom' | 'both'
export type SncDataTableEditMode = 'cell' | 'row'
export type SncDataTableColumnResizeMode = 'fit' | 'expand'
export type SncDataTableStateStorage = 'session' | 'local'
export type SncDataTableExpandedRows = Record<string, boolean> | unknown[]

export interface SncDataTableVirtualScrollerOptions {
  /** Высота одной строки в пикселях. */
  itemSize: number
  /** Количество буферных строк сверху и снизу видимой области (по умолчанию 4). */
  numToleratedItems?: number
  /** Задержка пересчёта при прокрутке в мс (по умолчанию 0). */
  delay?: number
}

export interface SncDataTableExportCSVOptions {
  /** Экспортировать только выбранные строки. */
  selectionOnly?: boolean
  /** Нейтрализовать формулы (=, +, -, @, \t, \r) для защиты от CSV Formula Injection (по умолчанию true). */
  escapeFormulas?: boolean
}

export type SncDataTablePassThroughSections =
  | 'root'
  | 'mask'
  | 'loadingIcon'
  | 'header'
  | 'tableContainer'
  | 'table'
  | 'thead'
  | 'headerRow'
  | 'headerCell'
  | 'columnResizer'
  | 'columnHeaderContent'
  | 'columnTitle'
  | 'sortIcon'
  | 'filterRow'
  | 'frozenTbody'
  | 'tbody'
  | 'bodyRow'
  | 'bodyCell'
  | 'rowEditorInit'
  | 'rowEditorSave'
  | 'rowEditorCancel'
  | 'rowReorderHandle'
  | 'rowExpansion'
  | 'rowGroupHeader'
  | 'rowGroupHeaderCell'
  | 'rowGroupToggler'
  | 'rowGroupFooter'
  | 'rowGroupFooterCell'
  | 'tfoot'
  | 'footerRow'
  | 'footerCell'
  | 'emptyMessage'
  | 'footer'
  | 'pcPaginator'

export interface SncDataTableRowClickEvent {
  originalEvent: Event
  data: unknown
  index: number
}

export interface SncDataTableRowSelectEvent {
  originalEvent: Event
  data: unknown
  index: number
}

export interface SncDataTableRowExpandEvent {
  originalEvent: Event
  data: unknown
}

export interface SncDataTableRowGroupEvent {
  originalEvent: Event
  data: unknown
}

export interface SncDataTableRowContextMenuEvent {
  originalEvent: MouseEvent
  data: unknown
  index: number
}

export interface SncDataTableCellEditInitEvent {
  originalEvent: Event
  data: unknown
  field: string
  index: number
}

export interface SncDataTableCellEditCompleteEvent {
  originalEvent: Event
  data: unknown
  newData: unknown
  value: unknown
  newValue: unknown
  field: string
  index: number
}

export interface SncDataTableCellEditCancelEvent {
  originalEvent: Event
  data: unknown
  field: string
  index: number
}

export interface SncDataTableRowEditEvent {
  originalEvent: Event
  data: unknown
  index: number
}

export interface SncDataTableRowEditSaveEvent {
  originalEvent: Event
  data: unknown
  newData: unknown
  index: number
}

export interface SncDataTableColumnResizeEndEvent {
  element: HTMLElement
  delta: number
}

export interface SncDataTableColumnReorderEvent {
  originalEvent: Event
  dragIndex: number
  dropIndex: number
}

export interface SncDataTableRowReorderEvent {
  originalEvent: Event
  dragIndex: number
  dropIndex: number
  value: unknown[]
}

export interface SncDataTableSortEvent {
  originalEvent: Event
  sortField?: string | ((item: unknown) => unknown)
  sortOrder?: 1 | -1 | 0 | null
  multiSortMeta?: SncSortMeta[] | null
}

export interface SncDataTableFilterEvent {
  filters: SncDataTableFilters
  filteredValue: unknown[]
}

export interface SncDataTableProps {
  /** Массив записей таблицы. */
  value?: unknown[]
  /** Имя уникального ключевого поля записи (например, 'id'). */
  dataKey?: string
  /** Состояние загрузки с оверлеем. */
  loading?: boolean
  /** Включить прокрутку тела таблицы с фиксированной шапкой. */
  scrollable?: boolean
  /** Высота прокручиваемой области (например, '400px' или 'flex'). */
  scrollHeight?: string
  /** Чередование фонового цвета чётных/нечётных строк. */
  stripedRows?: boolean
  /** Отображать вертикальные и горизонтальные границы всех ячеек. */
  showGridlines?: boolean
  /** Размер таблицы ('small' | 'large'). */
  size?: SncSize
  /** Подсветка строки при наведении. */
  rowHover?: boolean
  /** Включить встроенный пагинатор SncPaginator. */
  paginator?: boolean
  /** Количество записей на странице (v-model:rows). */
  rows?: number
  /** Индекс первой отображаемой записи (0-based, v-model:first). */
  first?: number
  /** Общее количество записей (обязательно для lazy-режима). */
  totalRecords?: number
  /** Варианты количества строк на странице. */
  rowsPerPageOptions?: number[]
  /** Шаблон элементов пагинатора. */
  paginatorTemplate?: string
  /** Шаблон текста отчёта текущей страницы. */
  currentPageReportTemplate?: string
  /** Показывать пагинатор при одной странице. */
  alwaysShowPaginator?: boolean
  /** Расположение пагинатора. */
  paginatorPosition?: SncDataTablePaginatorPosition
  /** Серверный режим: отключает локальную сортировку, фильтрацию и нарезку страниц. */
  lazy?: boolean
  /** Поле сортировки (v-model:sortField). */
  sortField?: string | ((item: unknown) => unknown)
  /** Направление сортировки: 1 (asc), -1 (desc), 0/null (нет) (v-model:sortOrder). */
  sortOrder?: 1 | -1 | 0 | null
  /** Режим сортировки: одиночная или множественная. */
  sortMode?: SncDataTableSortMode
  /** Массив полей множественной сортировки (v-model:multiSortMeta). */
  multiSortMeta?: SncSortMeta[] | null
  /** Позволять сбрасывать сортировку третьим кликом. */
  removableSort?: boolean
  /** Словарь фильтров таблицы (v-model:filters). */
  filters?: SncDataTableFilters
  /** Поля для глобального поиска (ключ filters.global). */
  globalFilterFields?: string[]
  /** Способ отображения фильтров колонок: отдельной строкой или выпадающим меню. */
  filterDisplay?: SncDataTableFilterDisplay
  /** Режим выбора строк. */
  selectionMode?: SncDataTableSelectionMode
  /** Выбранная строка или массив строк (v-model:selection). */
  selection?: unknown
  /** Требовать Ctrl/Cmd при множественном выборе кликом по строке (по умолчанию false). */
  metaKeySelection?: boolean
  /** Раскрытые строки: словарь `{ [key]: true }` или массив объектов (v-model:expandedRows). */
  expandedRows?: SncDataTableExpandedRows
  /** Режим группировки строк ('subheader' | 'rowspan'). */
  rowGroupMode?: SncDataTableRowGroupMode
  /** Поле (или массив полей для rowspan) группировки строк. */
  groupRowsBy?: string | string[]
  /** Разрешить сворачивание/разворачивание групп в режиме rowGroupMode="subheader". */
  expandableRowGroups?: boolean
  /** Массив раскрытых значений групп (v-model:expandedRowGroups). */
  expandedRowGroups?: unknown[]
  /** Режим редактирования данных ('cell' | 'row'). */
  editMode?: SncDataTableEditMode
  /** Массив редактируемых строк в режиме editMode="row" (v-model:editingRows). */
  editingRows?: unknown[]
  /** Включить изменение ширины колонок мышью. */
  resizableColumns?: boolean
  /** Режим изменения ширины колонок ('fit' | 'expand'). */
  columnResizeMode?: SncDataTableColumnResizeMode
  /** Включить перетаскивание колонок для изменения порядка. */
  reorderableColumns?: boolean
  /** Включить перехват контекстного меню по правому клику на строке. */
  contextMenu?: boolean
  /** Строка, для которой открыто контекстное меню (v-model:contextMenuSelection). */
  contextMenuSelection?: unknown
  /** Хранилище для сохранения состояния таблицы ('session' | 'local'). */
  stateStorage?: SncDataTableStateStorage
  /** Ключ сохранения состояния таблицы в sessionStorage / localStorage. */
  stateKey?: string
  /** Разделитель полей при экспорте в CSV (по умолчанию ','). */
  csvSeparator?: string
  /** Имя файла при экспорте в CSV без расширения (по умолчанию 'download'). */
  exportFilename?: string
  /** Кастомный форматтер значения ячейки при экспорте в CSV. */
  exportFunction?: (event: { data: unknown; field: string }) => string
  /** Массив закреплённых сверху строк. */
  frozenValue?: unknown[]
  /** Настройки виртуальной прокрутки для больших наборов данных (требует scrollable). */
  virtualScrollerOptions?: SncDataTableVirtualScrollerOptions
  /** Функция вычисления CSS-классов строки. */
  rowClass?: (data: unknown) => HTMLAttributes['class']
  /** Функция вычисления инлайн-стилей строки. */
  rowStyle?: (data: unknown) => StyleValue
  /** ARIA-метка таблицы. */
  ariaLabel?: string
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncDataTablePassThroughSections, SncDataTableProps>
}

export type SncDataTablePageEvent = SncPaginatorPageState
