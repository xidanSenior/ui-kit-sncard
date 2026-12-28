import type { SncPassThrough } from '../../types'

export type SncProgressSpinnerPassThroughSections = 'root' | 'spin' | 'circle'

export interface SncProgressSpinnerProps {
  /** Толщина штриха круговой линии SVG. */
  strokeWidth?: string | number
  /** Цвет внутренней заливки круга SVG. */
  fill?: string
  /** Длительность полного цикла анимации (например, '2s'). */
  animationDuration?: string
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncProgressSpinnerPassThroughSections, SncProgressSpinnerProps>
}
