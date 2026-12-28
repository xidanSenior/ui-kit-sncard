import type { SncPassThrough, SncSize } from '../../types/common'

export type SncSelectButtonPassThroughSections = 'root' | 'option' | 'optionContent' | 'optionLabel'

export interface SncSelectButtonChangeEvent {
  originalEvent: Event
  value: unknown
}

export interface SncSelectButtonProps {
  /** Выбранное значение или массив значений (v-model). */
  modelValue?: unknown
  /** Список доступных опций (примитивы или объекты). */
  options?: unknown[]
  /** Имя поля или функция для получения текста опции. */
  optionLabel?: string | ((option: unknown) => string)
  /** Имя поля или функция для получения значения опции. */
  optionValue?: string | ((option: unknown) => unknown)
  /** Имя поля или функция для проверки отключённой опции. */
  optionDisabled?: string | ((option: unknown) => boolean)
  /** Разрешать множественный выбор. */
  multiple?: boolean
  /** Разрешать снятие всех выбранных опций. */
  allowEmpty?: boolean
  /** Поле уникального идентификатора для сравнения объектов. */
  dataKey?: string
  /** Размер сегментов. */
  size?: SncSize
  /** Состояние ошибки валидации. */
  invalid?: boolean
  /** Отключённое состояние всего контрола. */
  disabled?: boolean
  /** Растягивать группу кнопок на всю ширину. */
  fluid?: boolean
  /** ID элемента, описывающего группу кнопок. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncSelectButtonPassThroughSections, SncSelectButtonProps>
}
