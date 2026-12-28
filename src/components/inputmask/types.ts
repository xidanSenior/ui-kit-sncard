import type { SncPassThrough, SncSize } from '../../types/common'

export type SncInputMaskPassThroughSections = 'root'

export interface SncInputMaskProps {
  /** Значение поля с маской (v-model). */
  modelValue?: string | null
  /** Шаблон маски: '9' — цифра, 'a' — буква, '*' — буква или цифра, '?' — начало необязательной части. */
  mask?: string
  /** Символ-заполнитель незаполненных позиций маски. */
  slotChar?: string
  /** Автоматически очищать неполное значение при потере фокуса. */
  autoClear?: boolean
  /** Передавать в modelValue только введённые символы без литералов маски. */
  unmask?: boolean
  /** Подсказка пустого поля. */
  placeholder?: string
  /** Идентификатор поля ввода. */
  id?: string
  /** Имя поля формы. */
  name?: string
  /** Атрибут autocomplete. */
  autocomplete?: string
  /** Размер поля ввода. */
  size?: SncSize
  /** Вариант оформления поля. */
  variant?: 'outlined' | 'filled'
  /** Состояние ошибки валидации. */
  invalid?: boolean
  /** Растягивать поле на всю ширину. */
  fluid?: boolean
  /** Отключённое состояние. */
  disabled?: boolean
  /** Режим только для чтения. */
  readonly?: boolean
  /** ARIA-метка поля. */
  ariaLabel?: string
  /** ID элемента, описывающего поле. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncInputMaskPassThroughSections, SncInputMaskProps>
}
