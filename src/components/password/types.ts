import type { Component } from 'vue'
import type { SncPassThrough, SncSize } from '../../types/common'

export type SncPasswordPassThroughSections =
  'root' | 'input' | 'maskIcon' | 'overlay' | 'content' | 'meter' | 'meterLabel' | 'meterText'

export interface SncPasswordProps {
  /** Значение поля пароля (v-model). */
  modelValue?: string | null
  /** Текст подсказки при пустом пароле (по умолчанию из локали). */
  promptLabel?: string
  /** Регулярное выражение для среднего уровня сложности. */
  mediumRegex?: string | RegExp
  /** Регулярное выражение для высокого уровня сложности. */
  strongRegex?: string | RegExp
  /** Подпись слабого пароля (по умолчанию из локали). */
  weakLabel?: string
  /** Подпись среднего пароля (по умолчанию из локали). */
  mediumLabel?: string
  /** Подпись надёжного пароля (по умолчанию из локали). */
  strongLabel?: string
  /** Показывать всплывающую панель оценки сложности пароля. */
  feedback?: boolean
  /** Отображать кнопку показа/скрытия пароля. */
  toggleMask?: boolean
  /** Контейнер телепортации панели оценки сложности ('body', селектор или 'self'). */
  appendTo?: string | HTMLElement | 'self'
  /** Кастомная иконка для скрытия пароля. */
  hideIcon?: Component
  /** Кастомная иконка для показа пароля. */
  showIcon?: Component
  /** Подсказка пустого поля. */
  placeholder?: string
  /** Идентификатор внутреннего элемента input. */
  inputId?: string
  /** Имя поля формы. */
  name?: string
  /** Атрибут autocomplete. */
  autocomplete?: string
  /** Отключённое состояние. */
  disabled?: boolean
  /** Режим только для чтения. */
  readonly?: boolean
  /** Состояние ошибки валидации. */
  invalid?: boolean
  /** Растягивать на всю ширину контейнера. */
  fluid?: boolean
  /** Размер поля ввода. */
  size?: SncSize
  /** Вариант оформления поля. */
  variant?: 'outlined' | 'filled'
  /** ARIA-метка поля. */
  ariaLabel?: string
  /** ID элемента, описывающего поле. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncPasswordPassThroughSections, SncPasswordProps>
}
