import type { SncPassThrough } from '../../types'

export type SncCarouselOrientation = 'horizontal' | 'vertical'

export interface SncCarouselResponsiveOption {
  /** Брейкпоинт максимальной ширины окна (например, '1024px' или '768px'). */
  breakpoint: string
  /** Число одновременно видимых элементов при срабатывании брейкпоинта. */
  numVisible: number
  /** Число прокручиваемых элементов за один шаг при срабатывании брейкпоинта. */
  numScroll: number
}

export type SncCarouselPassThroughSections =
  | 'root'
  | 'header'
  | 'contentContainer'
  | 'content'
  | 'prevButton'
  | 'nextButton'
  | 'viewport'
  | 'itemList'
  | 'item'
  | 'indicatorList'
  | 'indicator'
  | 'indicatorButton'
  | 'footer'
  | 'empty'

export interface SncCarouselProps {
  /** Массив элементов карусели. */
  value?: unknown[]
  /** Текущий индекс страницы (v-model:page). */
  page?: number
  /** Количество одновременно видимых слайдов. */
  numVisible?: number
  /** Количество слайдов, прокручиваемых за один шаг. */
  numScroll?: number
  /** Адаптивные настройки для разных ширин экрана. */
  responsiveOptions?: SncCarouselResponsiveOption[]
  /** Ориентация прокрутки: горизонтальная или вертикальная. */
  orientation?: SncCarouselOrientation
  /** Высота области просмотра в вертикальном режиме. */
  verticalViewPortHeight?: string
  /** Дополнительный CSS-класс для области контента. */
  contentClass?: string
  /** Дополнительный CSS-класс для контейнера ленты и навигации. */
  containerClass?: string
  /** Дополнительный CSS-класс для списка индикаторов. */
  indicatorsContentClass?: string
  /** Бесконечная циклическая прокрутка. */
  circular?: boolean
  /** Интервал автопрокрутки в миллисекундах (0 — выключено). */
  autoplayInterval?: number
  /** Показывать кнопки «Назад» / «Вперёд». */
  showNavigators?: boolean
  /** Показывать точки-индикаторы страниц. */
  showIndicators?: boolean
  /** Дополнительные атрибуты для кнопки «Назад». */
  prevButtonProps?: Record<string, unknown>
  /** Дополнительные атрибуты для кнопки «Вперёд». */
  nextButtonProps?: Record<string, unknown>
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncCarouselPassThroughSections, SncCarouselProps>
}
