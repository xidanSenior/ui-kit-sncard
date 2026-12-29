import type { HTMLAttributes, StyleValue } from 'vue'
import type { SncPassThrough } from '../../types'

export type SncColumnSelectionMode = 'single' | 'multiple'
export type SncColumnDataType = 'text' | 'numeric' | 'date' | 'boolean'
export type SncColumnAlignFrozen = 'left' | 'right'

export type SncColumnPassThroughSections = 'headerCell' | 'bodyCell' | 'footerCell'

export interface SncColumnProps {
  /** Ключ поля в объекте строки (поддерживает вложенный путь через точку). */
  field?: string
  /** Альтернативное поле для сортировки (по умолчанию используется field). */
  sortField?: string | ((item: unknown) => unknown)
  /** Альтернативное поле для фильтрации (по умолчанию используется field). */
  filterField?: string
  /** Уникальный ключ колонки (если не задан field). */
  columnKey?: string
  /** Текст заголовка колонки. */
  header?: string
  /** Текст футера колонки. */
  footer?: string
  /** Разрешить сортировку по колонке. */
  sortable?: boolean
  /** Отображать кнопку раскрытия строки / узла дерева. */
  expander?: boolean
  /** Отображать колонку кнопок редактирования строки (для editMode="row"). */
  rowEditor?: boolean
  /** Отображать колонку с ручкой перетаскивания строк. */
  rowReorder?: boolean
  /** Отображать колонку выбора строк (радиокнопка или чекбокс). */
  selectionMode?: SncColumnSelectionMode
  /** Включать ли колонку в экспорт CSV (по умолчанию true для колонок с field). */
  exportable?: boolean
  /** Альтернативный заголовок колонки при экспорте в CSV. */
  exportHeader?: string
  /** Зафиксировать колонку при горизонтальной прокрутке. */
  frozen?: boolean
  /** Сторона фиксации колонки. */
  alignFrozen?: SncColumnAlignFrozen
  /** Скрыть колонку. */
  hidden?: boolean
  /** Объединение ячеек по горизонтали (для SncColumnGroup). */
  colspan?: number
  /** Объединение ячеек по вертикали (для SncColumnGroup). */
  rowspan?: number
  /** Тип данных колонки (используется для форматирования/выравнивания). */
  dataType?: SncColumnDataType
  /** Показывать кнопку меню фильтра в режиме filterDisplay="menu". */
  showFilterMenu?: boolean
  /** Показывать кнопку очистки в меню фильтра. */
  showClearButton?: boolean
  /** Показывать кнопку применения в меню фильтра. */
  showApplyButton?: boolean
  /** Общие инлайн-стили ячейки и заголовка. */
  style?: StyleValue
  /** Общие CSS-классы ячейки и заголовка. */
  class?: HTMLAttributes['class']
  /** Инлайн-стили заголовка колонки. */
  headerStyle?: StyleValue
  /** CSS-классы заголовка колонки. */
  headerClass?: HTMLAttributes['class']
  /** Инлайн-стили ячейки тела таблицы. */
  bodyStyle?: StyleValue
  /** CSS-классы ячейки тела таблицы. */
  bodyClass?: HTMLAttributes['class']
  /** Инлайн-стили ячейки футера. */
  footerStyle?: StyleValue
  /** CSS-классы ячейки футера. */
  footerClass?: HTMLAttributes['class']
  /** PassThrough-атрибуты ячеек колонки. */
  pt?: SncPassThrough<SncColumnPassThroughSections, SncColumnProps>
}
