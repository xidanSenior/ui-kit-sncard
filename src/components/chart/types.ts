import type { SncPassThrough } from '../../types'

export type SncChartType =
  'bar' | 'line' | 'scatter' | 'bubble' | 'pie' | 'doughnut' | 'polarArea' | 'radar'

export interface SncChartDataset {
  label?: string
  data: unknown[]
  backgroundColor?: string | string[]
  borderColor?: string | string[]
  borderWidth?: number
  [key: string]: unknown
}

export interface SncChartData {
  labels?: unknown[]
  datasets: SncChartDataset[]
  [key: string]: unknown
}

export type SncChartOptions = Record<string, unknown>

export interface SncChartPlugin {
  id: string
  [key: string]: unknown
}

/** Минимальный совместимый контракт экземпляра Chart.js v4 без жёсткой привязки d.ts к пакету chart.js. */
export interface SncChartInstance {
  canvas: HTMLCanvasElement
  data: SncChartData
  options: SncChartOptions
  update: (mode?: string) => void
  destroy: () => void
  resize: (width?: number, height?: number) => void
  toBase64Image: (type?: string, quality?: number) => string
  getElementsAtEventForMode: (
    e: Event,
    mode: string,
    options: Record<string, unknown>,
    useFinalPosition: boolean
  ) => unknown[]
}

export interface SncChartSelectEvent {
  originalEvent: Event
  element: unknown
  dataset: unknown[]
}

export type SncChartPassThroughSections = 'root' | 'canvas'

export interface SncChartProps {
  /** Тип диаграммы Chart.js ('bar', 'line', 'pie', 'doughnut', 'radar', 'polarArea', 'bubble', 'scatter'). */
  type?: SncChartType
  /** Данные графика (labels и datasets). */
  data?: SncChartData
  /** Настройки Chart.js. */
  options?: SncChartOptions
  /** Дополнительные плагины Chart.js. */
  plugins?: SncChartPlugin[]
  /** Опциональный конструктор Chart.js (позволяет использовать tree-shaken сборку без chart.js/auto). */
  chartConstructor?: new (canvas: HTMLCanvasElement, config: unknown) => SncChartInstance
  /** Ширина элемента canvas (в пикселях или CSS-единицах). */
  width?: number | string
  /** Высота элемента canvas (в пикселях или CSS-единицах). */
  height?: number | string
  /** Дополнительные HTML-атрибуты для элемента canvas. */
  canvasProps?: Record<string, unknown>
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncChartPassThroughSections, SncChartProps>
}
