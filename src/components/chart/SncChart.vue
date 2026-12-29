<script setup lang="ts">
import {
  computed,
  isProxy,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  toRaw,
  watch,
  type CSSProperties
} from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import type {
  SncChartInstance,
  SncChartPassThroughSections,
  SncChartProps,
  SncChartSelectEvent
} from './types'

defineOptions({
  name: 'SncChart'
})

const props = withDefaults(defineProps<SncChartProps>(), {
  type: 'bar',
  plugins: () => []
})

const emit = defineEmits<{
  select: [event: SncChartSelectEvent]
  loaded: [chart: SncChartInstance]
}>()

const rootRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const needsFallbackHeight = ref(false)
let chartInstance: SncChartInstance | null = null
let initToken = 0
let isInitializing = false
let isUnmounted = false

const isFillMode = computed(() => props.options?.maintainAspectRatio === false)

/** Рекурсивно снимает Vue-прокси с простых объектов и массивов, чтобы Chart.js мог безопасно их мутировать. */
function unwrapPlainValue<T>(value: T, seen = new WeakMap<object, unknown>()): T {
  const raw = isProxy(value) ? toRaw(value) : value
  if (raw === null || typeof raw !== 'object') {
    return raw
  }

  if (seen.has(raw as object)) {
    return seen.get(raw as object) as T
  }

  if (Array.isArray(raw)) {
    const arr: unknown[] = []
    seen.set(raw, arr)
    for (const item of raw) {
      arr.push(unwrapPlainValue(item, seen))
    }
    return arr as T
  }

  const proto = Object.getPrototypeOf(raw)
  if (proto === Object.prototype || proto === null) {
    const clone: Record<string, unknown> = {}
    seen.set(raw as object, clone)
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      clone[k] = unwrapPlainValue(v, seen)
    }
    return clone as T
  }

  return raw
}

const canvasWidth = computed(() => (typeof props.width === 'number' ? props.width : undefined))
const canvasHeight = computed(() => (typeof props.height === 'number' ? props.height : undefined))

const rootStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {}
  if (props.width !== undefined) {
    style.width = typeof props.width === 'number' ? `${props.width}px` : props.width
  }
  if (props.height !== undefined) {
    style.height = typeof props.height === 'number' ? `${props.height}px` : props.height
  } else if (isFillMode.value && needsFallbackHeight.value) {
    style.height = 'var(--snc-chart-default-height, 18rem)'
  }
  return style
})

async function syncFallbackHeight(): Promise<void> {
  if (!isFillMode.value || props.height !== undefined) {
    needsFallbackHeight.value = false
    return
  }

  // Измеряем высоту контейнера без резервного значения: при height: auto у родителя она равна 0
  if (needsFallbackHeight.value) {
    needsFallbackHeight.value = false
    await nextTick()
  }

  const root = rootRef.value
  if (root && root.clientHeight === 0) {
    needsFallbackHeight.value = true
    await nextTick()
  }
}

function destroyChart(): void {
  if (chartInstance) {
    chartInstance.destroy()
    chartInstance = null
  }
  // Сбрасываем остаточные inline-размеры холста перед сменой типа графика
  if (canvasRef.value) {
    canvasRef.value.removeAttribute('style')
  }
}

async function initChart(): Promise<void> {
  const canvas = canvasRef.value
  if (!canvas || isUnmounted) return

  const token = ++initToken
  isInitializing = true
  destroyChart()
  await syncFallbackHeight()
  if (isUnmounted || token !== initToken || !canvasRef.value) {
    if (token === initToken) isInitializing = false
    return
  }

  try {
    type ChartCtorType = new (canvas: HTMLCanvasElement, config: never) => unknown
    let ChartCtor = props.chartConstructor as unknown as ChartCtorType | undefined

    if (!ChartCtor) {
      const chartModule = await import('chart.js/auto')
      if (isUnmounted || token !== initToken || !canvasRef.value) {
        if (token === initToken) isInitializing = false
        return
      }
      ChartCtor = (chartModule.default ?? chartModule.Chart) as unknown as ChartCtorType | undefined
    }

    if (!ChartCtor) {
      isInitializing = false
      return
    }

    const config = {
      type: props.type,
      data: unwrapPlainValue(props.data ?? { labels: [], datasets: [] }),
      options: unwrapPlainValue(props.options ?? {}),
      plugins: props.plugins ? props.plugins.map((plugin) => toRaw(plugin)) : []
    }

    // Приведение через unknown безопасно: Chart.js v4 реализует интерфейс SncChartInstance
    const instance = new ChartCtor(canvasRef.value, config as never) as unknown as SncChartInstance
    chartInstance = instance
    isInitializing = false
    emit('loaded', instance)
  } catch (error) {
    if (token === initToken) isInitializing = false
    if (!isUnmounted && token === initToken) {
      console.warn(
        '[ui-kit-sncard] Не удалось инициализировать SncChart. Убедитесь, что установлен пакет "chart.js" (^4.0.0).',
        error
      )
    }
  }
}

function getChart(): SncChartInstance | null {
  return chartInstance
}

function getCanvas(): HTMLCanvasElement | null {
  return canvasRef.value
}

function getBase64Image(): string | undefined {
  return chartInstance?.toBase64Image()
}

function refresh(): void {
  if (chartInstance) {
    chartInstance.update()
  } else {
    void initChart()
  }
}

async function reinit(): Promise<void> {
  await initChart()
}

function onCanvasClick(event: MouseEvent): void {
  if (!chartInstance) return
  const elements = chartInstance.getElementsAtEventForMode(
    event,
    'nearest',
    { intersect: true },
    false
  )
  if (!elements || elements.length === 0) return

  const dataset = chartInstance.getElementsAtEventForMode(
    event,
    'dataset',
    { intersect: true },
    false
  )

  emit('select', {
    originalEvent: event,
    element: elements[0],
    dataset: dataset ?? []
  })
}

watch(
  () => [props.type, props.plugins, props.chartConstructor],
  () => {
    void initChart()
  },
  { deep: true }
)

watch(
  () => [props.data, props.options, props.height],
  async () => {
    if (isInitializing) return
    const currentToken = initToken
    await syncFallbackHeight()
    if (isUnmounted || isInitializing || currentToken !== initToken) return
    if (chartInstance) {
      chartInstance.data = unwrapPlainValue(props.data ?? { labels: [], datasets: [] })
      chartInstance.options = unwrapPlainValue(props.options ?? {})
      chartInstance.update()
    } else {
      void initChart()
    }
  },
  { deep: true }
)

onMounted(() => {
  void initChart()
})

onBeforeUnmount(() => {
  isUnmounted = true
  initToken++
  destroyChart()
})

defineExpose({
  getChart,
  getCanvas,
  getBase64Image,
  refresh,
  reinit
})

const { pt } = usePassThrough<SncChartPassThroughSections, SncChartProps>('chart', {
  props,
  pt: () => props.pt
})
</script>

<template>
  <div
    ref="rootRef"
    v-bind="
      pt('root', {
        class: ['snc-chart', { 'snc-chart-fill': isFillMode }],
        style: rootStyle
      })
    "
  >
    <canvas
      ref="canvasRef"
      role="img"
      :width="canvasWidth"
      :height="canvasHeight"
      v-bind="
        pt('canvas', {
          class: 'snc-chart-canvas',
          ...canvasProps
        })
      "
      @click="onCanvasClick"
    />
  </div>
</template>
