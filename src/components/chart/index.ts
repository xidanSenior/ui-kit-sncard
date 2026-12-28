import SncChart from './SncChart.vue'
import { useSncChartTheme } from './useSncChartTheme'

export { SncChart, useSncChartTheme }
export default SncChart
export type {
  SncChartData,
  SncChartDataset,
  SncChartInstance,
  SncChartOptions,
  SncChartPassThroughSections,
  SncChartPlugin,
  SncChartProps,
  SncChartSelectEvent,
  SncChartType
} from './types'
export type { SncChartThemeTokens, UseSncChartThemeResult } from './useSncChartTheme'
