import type { SncPassThrough } from '../../types'

export type SncDialogPosition =
  | 'center'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'topleft'
  | 'topright'
  | 'bottomleft'
  | 'bottomright'

export type SncDialogPassThroughSections =
  | 'mask'
  | 'root'
  | 'header'
  | 'title'
  | 'headerActions'
  | 'maximizeButton'
  | 'closeButton'
  | 'content'
  | 'footer'

export interface SncDialogProps {
  /** Видимость диалога (поддерживает v-model:visible). */
  visible?: boolean
  /** Заголовок диалога. */
  header?: string
  /** Модальный режим с затемнением фона и удержанием фокуса. */
  modal?: boolean
  /** Показывать кнопку закрытия в шапке. */
  closable?: boolean
  /** Закрывать диалог по клику на затемняющую маску. */
  dismissableMask?: boolean
  /** Закрывать верхний диалог по нажатию Escape. */
  closeOnEscape?: boolean
  /** Разрешить перетаскивание диалога за шапку. */
  draggable?: boolean
  /** Показывать кнопку разворачивания на весь экран. */
  maximizable?: boolean
  /** Позиция диалога в окне просмотра. */
  position?: SncDialogPosition
  /** Блокировать прокрутку страницы при открытом диалоге. */
  blockScroll?: boolean
  /** Целевой контейнер для Teleport ('body', CSS-селектор или 'self'). */
  appendTo?: string | HTMLElement
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncDialogPassThroughSections, SncDialogProps, { maximized: boolean }>
}
