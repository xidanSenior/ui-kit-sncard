import type { SncPassThrough } from '../../types'
import type { SncPaginatorPageState } from '../paginator/types'

export type SncDataViewLayout = 'list' | 'grid'
export type SncDataViewPaginatorPosition = 'top' | 'bottom' | 'both'

export type SncDataViewPassThroughSections =
  'root' | 'header' | 'content' | 'emptyMessage' | 'footer' | 'pcPaginator'

export interface SncDataViewProps {
  /** Массив элементов данных. */
  value?: unknown[]
  /** Режим отображения: список ('list') или сетка ('grid'). */
  layout?: SncDataViewLayout
  /** Включить встроенный пагинатор. */
  paginator?: boolean
  /** Количество элементов на странице (v-model:rows). */
  rows?: number
  /** Индекс первого элемента (v-model:first). */
  first?: number
  /** Общее число элементов (для lazy-режима). */
  totalRecords?: number
  /** Варианты количества элементов на странице. */
  rowsPerPageOptions?: number[]
  /** Расположение пагинатора. */
  paginatorPosition?: SncDataViewPaginatorPosition
  /** Шаблон пагинатора. */
  paginatorTemplate?: string
  /** Показывать пагинатор при одной странице. */
  alwaysShowPaginator?: boolean
  /** Серверный режим без локальной нарезки и сортировки. */
  lazy?: boolean
  /** Поле сортировки. */
  sortField?: string | ((item: unknown) => unknown)
  /** Направление сортировки (1 | -1 | 0 | null). */
  sortOrder?: 1 | -1 | 0 | null
  /** Ключевое поле элемента. */
  dataKey?: string
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncDataViewPassThroughSections, SncDataViewProps>
}

export type SncDataViewPageEvent = SncPaginatorPageState
