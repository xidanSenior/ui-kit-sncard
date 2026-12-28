import type { SncPassThrough } from '../../types'

export type SncSkeletonShape = 'rectangle' | 'circle'
export type SncSkeletonAnimation = 'wave' | 'none'
export type SncSkeletonPassThroughSections = 'root'

export interface SncSkeletonProps {
  /** Форма заглушки. */
  shape?: SncSkeletonShape
  /** Одинаковые ширина и высота (имеет приоритет над width/height). */
  size?: string
  /** Ширина заглушки (CSS-значение). */
  width?: string
  /** Высота заглушки (CSS-значение). */
  height?: string
  /** Пользовательский радиус скругления. */
  borderRadius?: string
  /** Тип анимации перелива. */
  animation?: SncSkeletonAnimation
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncSkeletonPassThroughSections, SncSkeletonProps>
}
