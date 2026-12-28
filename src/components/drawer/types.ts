import type { SncPassThrough } from '../../types'

export type SncDrawerPosition = 'left' | 'right' | 'top' | 'bottom' | 'full'

export type SncDrawerPassThroughSections =
  'mask' | 'root' | 'header' | 'title' | 'closeButton' | 'content' | 'footer'

export interface SncDrawerProps {
  /** Видимость боковой панели (поддерживает v-model:visible). */
  visible?: boolean
  /** Сторона появления панели. */
  position?: SncDrawerPosition
  /** Модальный режим с затемняющей маской и focus-trap. */
  modal?: boolean
  /** Заголовок панели. */
  header?: string
  /** Показывать кнопку закрытия. */
  closable?: boolean
  /** Закрывать панель кликом по маске. */
  dismissableMask?: boolean
  /** Закрывать панель по нажатию Escape. */
  closeOnEscape?: boolean
  /** Блокировать прокрутку страницы. */
  blockScroll?: boolean
  /** Целевой контейнер для Teleport ('body', CSS-селектор или 'self'). */
  appendTo?: string | HTMLElement
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncDrawerPassThroughSections, SncDrawerProps>
}
