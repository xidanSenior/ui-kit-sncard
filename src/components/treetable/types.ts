import type { HTMLAttributes } from 'vue'
import type { SncPassThrough, SncSize, SncTreeNode } from '../../types'
import type { SncFilterMetaEntry, SncSortMeta } from '../../utils/filters'
import type { SncTreeExpandedKeys, SncTreeSelectionKeys } from '../../utils/tree'
import type { SncPaginatorPageState } from '../paginator/types'

export type SncTreeTableSelectionMode = 'single' | 'multiple' | 'checkbox'
export type SncTreeTableFilterMode = 'lenient' | 'strict'
export type SncTreeTableFilters = Record<string, string | SncFilterMetaEntry>

export type SncTreeTablePassThroughSections =
  | 'root'
  | 'mask'
  | 'loadingIcon'
  | 'header'
  | 'tableContainer'
  | 'table'
  | 'thead'
  | 'headerRow'
  | 'headerCell'
  | 'columnHeaderContent'
  | 'tbody'
  | 'bodyRow'
  | 'bodyCell'
  | 'nodeToggleButton'
  | 'nodeCheckbox'
  | 'emptyMessage'
  | 'footer'
  | 'pcPaginator'

export interface SncTreeTableSortEvent {
  originalEvent: Event
  sortField?: string | ((item: unknown) => unknown)
  sortOrder?: 1 | -1 | 0 | null
}

export interface SncTreeTableProps {
  /** Иерархический массив узлов дерева. */
  value?: SncTreeNode[]
  /** Словарь раскрытых ключей (v-model:expandedKeys). */
  expandedKeys?: SncTreeExpandedKeys
  /** Словарь выбранных ключей (v-model:selectionKeys). */
  selectionKeys?: SncTreeSelectionKeys | null
  /** Режим выбора узлов. */
  selectionMode?: SncTreeTableSelectionMode
  /** Включить прокрутку с фиксированной шапкой. */
  scrollable?: boolean
  /** Высота прокручиваемой области. */
  scrollHeight?: string
  /** Включить пагинатор по корневым узлам. */
  paginator?: boolean
  /** Количество корневых узлов на странице (v-model:rows). */
  rows?: number
  /** Индекс первого корневого узла (v-model:first). */
  first?: number
  /** Общее число корневых узлов (для lazy-режима). */
  totalRecords?: number
  /** Варианты количества строк на странице. */
  rowsPerPageOptions?: number[]
  /** Серверный режим без локальной фильтрации/сортировки/нарезки. */
  lazy?: boolean
  /** Поле сортировки (v-model:sortField). */
  sortField?: string | ((item: unknown) => unknown)
  /** Направление сортировки (v-model:sortOrder). */
  sortOrder?: 1 | -1 | 0 | null
  /** Массив полей множественной сортировки. */
  multiSortMeta?: SncSortMeta[] | null
  /** Разрешить сброс сортировки третьим кликом. */
  removableSort?: boolean
  /** Словарь фильтров (строка или FilterMetaEntry по имени поля, включая global). */
  filters?: SncTreeTableFilters
  /** Режим фильтрации дерева ('lenient' | 'strict'). */
  filterMode?: SncTreeTableFilterMode
  /** Подсветка строки при наведении. */
  rowHover?: boolean
  /** Размер таблицы ('small' | 'large'). */
  size?: SncSize
  /** Показывать сетку границ ячеек. */
  showGridlines?: boolean
  /** Функция вычисления CSS-классов строки по узлу. */
  rowClass?: (node: SncTreeNode) => HTMLAttributes['class']
  /** Состояние загрузки с оверлеем. */
  loading?: boolean
  /** ARIA-метка таблицы. */
  ariaLabel?: string
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncTreeTablePassThroughSections, SncTreeTableProps>
}

export type SncTreeTablePageEvent = SncPaginatorPageState
