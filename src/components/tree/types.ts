import type { SncPassThrough, SncTreeNode } from '../../types'
import type { SncTreeExpandedKeys, SncTreeSelectionKeys } from '../../utils/tree'

export type SncTreeSelectionMode = 'single' | 'multiple' | 'checkbox'
export type SncTreeFilterMode = 'lenient' | 'strict'

export type SncTreePassThroughSections =
  | 'root'
  | 'mask'
  | 'loadingIcon'
  | 'header'
  | 'filter'
  | 'filterInput'
  | 'wrapper'
  | 'rootChildren'
  | 'node'
  | 'nodeContent'
  | 'nodeToggleButton'
  | 'nodeCheckbox'
  | 'nodeIcon'
  | 'nodeLabel'
  | 'nodeChildren'
  | 'emptyMessage'
  | 'footer'

export interface SncTreeProps {
  /** Иерархический массив узлов дерева. */
  value?: SncTreeNode[]
  /** Режим выбора узлов. */
  selectionMode?: SncTreeSelectionMode
  /** Словарь выбранных ключей (v-model:selectionKeys). */
  selectionKeys?: SncTreeSelectionKeys | null
  /** Словарь раскрытых ключей (v-model:expandedKeys). */
  expandedKeys?: SncTreeExpandedKeys
  /** Показать строку поиска по дереву. */
  filter?: boolean
  /** Режим фильтрации: lenient (оставляет потомков совпавшего узла) или strict. */
  filterMode?: SncTreeFilterMode
  /** Поля узла для фильтрации (через запятую, по умолчанию 'label'). */
  filterBy?: string
  /** Подсказка в поле фильтрации. */
  filterPlaceholder?: string
  /** Состояние загрузки с оверлеем-индикатором. */
  loading?: boolean
  /** Требовать Ctrl/Cmd при множественном выборе (по умолчанию false). */
  metaKeySelection?: boolean
  /** Сообщение при отсутствии узлов. */
  emptyMessage?: string
  /** ARIA-метка дерева. */
  ariaLabel?: string
  /** Ссылка на ID элемента с ARIA-меткой. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncTreePassThroughSections, SncTreeProps>
}
