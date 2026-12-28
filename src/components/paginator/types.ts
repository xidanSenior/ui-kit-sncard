import type { SncPassThrough } from '../../types'

export type SncPaginatorPassThroughSections =
  | 'root'
  | 'start'
  | 'content'
  | 'first'
  | 'prev'
  | 'pages'
  | 'page'
  | 'next'
  | 'last'
  | 'current'
  | 'rowsPerPageDropdown'
  | 'jumpToPageInput'
  | 'end'

export interface SncPaginatorPageState {
  /** Номер страницы (0-based). */
  page: number
  /** Индекс первой записи на странице (0-based). */
  first: number
  /** Количество записей на странице. */
  rows: number
  /** Общее количество страниц. */
  pageCount: number
}

export interface SncPaginatorProps {
  /** Общее количество записей. */
  totalRecords?: number
  /** Количество записей на одной странице (v-model:rows). */
  rows?: number
  /** Индекс первой записи на текущей странице (0-based, v-model:first). */
  first?: number
  /** Максимальное число отображаемых кнопок страниц. */
  pageLinkSize?: number
  /** Варианты выбора количества строк на странице. */
  rowsPerPageOptions?: number[]
  /** Шаблон расположения элементов пагинатора. */
  template?: string
  /** Шаблон текста отчёта о текущей странице ({currentPage}, {totalPages}, {first}, {last}, {totalRecords}, {rows}). */
  currentPageReportTemplate?: string
  /** Отображать пагинатор даже если всего одна страница. */
  alwaysShow?: boolean
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncPaginatorPassThroughSections, SncPaginatorProps>
}
