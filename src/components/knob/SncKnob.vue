<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncKnobPassThroughSections, SncKnobProps } from './types'

defineOptions({
  name: 'SncKnob'
})

const props = withDefaults(defineProps<SncKnobProps>(), {
  modelValue: 0,
  size: 100,
  disabled: false,
  readonly: false,
  step: 1,
  min: 0,
  max: 100,
  valueColor: 'var(--snc-knob-value-background)',
  rangeColor: 'var(--snc-knob-range-background)',
  textColor: 'var(--snc-knob-text-color)',
  strokeWidth: 14,
  showValue: true,
  valueTemplate: '{value}',
  tabindex: 0
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
  change: [value: number]
}>()

const RADIUS = 40
const MID_X = 50
const MID_Y = 50
const MIN_RADIANS = (4 * Math.PI) / 3
const MAX_RADIANS = -Math.PI / 3
const ARC_SPAN = MIN_RADIANS - MAX_RADIANS // 5*PI/3 (300 градусов)
const ARC_LENGTH = RADIUS * ARC_SPAN
const DEAD_ZONE_MID = ARC_SPAN + (2 * Math.PI - ARC_SPAN) / 2

const svgRef = ref<SVGSVGElement | null>(null)
const isDragging = ref(false)

const isInteractive = computed(() => !props.disabled && !props.readonly)

const safeStep = computed(() => (props.step > 0 ? props.step : 1))

const stepPrecision = computed(() => {
  const str = String(safeStep.value)
  const dot = str.indexOf('.')
  return dot === -1 ? 0 : str.length - dot - 1
})

const clampedValue = computed(() => {
  const val = Number.isFinite(props.modelValue) ? props.modelValue : props.min
  return Math.min(props.max, Math.max(props.min, val))
})

const ratio = computed(() => {
  const span = props.max - props.min
  if (span <= 0) return 0
  return (clampedValue.value - props.min) / span
})

const minX = MID_X + Math.cos(MIN_RADIANS) * RADIUS
const minY = MID_Y - Math.sin(MIN_RADIANS) * RADIUS
const maxX = MID_X + Math.cos(MAX_RADIANS) * RADIUS
const maxY = MID_Y - Math.sin(MAX_RADIANS) * RADIUS

const rangePath = `M ${minX.toFixed(3)} ${minY.toFixed(3)} A ${RADIUS} ${RADIUS} 0 1 1 ${maxX.toFixed(3)} ${maxY.toFixed(3)}`

const dashArray = ARC_LENGTH.toFixed(3)
const dashOffset = computed(() => (ARC_LENGTH * (1 - ratio.value)).toFixed(3))

const formattedValue = computed(() => {
  if (typeof props.valueTemplate === 'function') {
    return props.valueTemplate(clampedValue.value)
  }
  return props.valueTemplate.replace('{value}', String(clampedValue.value))
})

function normalizeValue(raw: number): number {
  const step = safeStep.value
  const snapped = Math.round((raw - props.min) / step) * step + props.min
  const clamped = Math.min(props.max, Math.max(props.min, snapped))
  const precision = stepPrecision.value
  return precision > 0 ? Number(clamped.toFixed(precision)) : Math.round(clamped)
}

function updateValue(nextRaw: number): void {
  if (!isInteractive.value) return
  const next = normalizeValue(nextRaw)
  if (next !== props.modelValue) {
    emit('update:modelValue', next)
    emit('change', next)
  }
}

function updateFromPoint(clientX: number, clientY: number): void {
  const el = svgRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) return

  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  const dx = clientX - cx
  const dy = clientY - cy

  const theta = Math.atan2(-dy, dx)
  let angle = (MIN_RADIANS - theta) % (2 * Math.PI)
  if (angle < 0) angle += 2 * Math.PI

  let nextRatio: number
  if (angle <= ARC_SPAN) {
    nextRatio = angle / ARC_SPAN
  } else if (angle < DEAD_ZONE_MID) {
    nextRatio = 1
  } else {
    nextRatio = 0
  }

  const raw = props.min + nextRatio * (props.max - props.min)
  updateValue(raw)
}

function onMouseMove(event: MouseEvent): void {
  if (!isDragging.value) return
  event.preventDefault()
  updateFromPoint(event.clientX, event.clientY)
}

function onMouseUp(): void {
  stopDragging()
}

function onTouchMove(event: TouchEvent): void {
  if (!isDragging.value) return
  const touch = event.touches[0]
  if (!touch) return
  event.preventDefault()
  updateFromPoint(touch.clientX, touch.clientY)
}

function onTouchEnd(): void {
  stopDragging()
}

function stopDragging(): void {
  isDragging.value = false
  if (typeof window !== 'undefined') {
    window.removeEventListener('mousemove', onMouseMove)
    window.removeEventListener('mouseup', onMouseUp)
    window.removeEventListener('touchmove', onTouchMove)
    window.removeEventListener('touchend', onTouchEnd)
    window.removeEventListener('touchcancel', onTouchEnd)
  }
}

function onMouseDown(event: MouseEvent): void {
  if (!isInteractive.value || event.button !== 0) return
  event.preventDefault()
  isDragging.value = true
  updateFromPoint(event.clientX, event.clientY)
  svgRef.value?.focus()
  if (typeof window !== 'undefined') {
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
  }
}

function onTouchStart(event: TouchEvent): void {
  if (!isInteractive.value) return
  const touch = event.touches[0]
  if (!touch) return
  event.preventDefault()
  isDragging.value = true
  updateFromPoint(touch.clientX, touch.clientY)
  if (typeof window !== 'undefined') {
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd)
    window.addEventListener('touchcancel', onTouchEnd)
  }
}

function onKeydown(event: KeyboardEvent): void {
  if (!isInteractive.value) return
  const step = safeStep.value

  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowUp':
      event.preventDefault()
      updateValue(clampedValue.value + step)
      break
    case 'ArrowLeft':
    case 'ArrowDown':
      event.preventDefault()
      updateValue(clampedValue.value - step)
      break
    case 'PageUp':
      event.preventDefault()
      updateValue(clampedValue.value + step * 10)
      break
    case 'PageDown':
      event.preventDefault()
      updateValue(clampedValue.value - step * 10)
      break
    case 'Home':
      event.preventDefault()
      updateValue(props.min)
      break
    case 'End':
      event.preventDefault()
      updateValue(props.max)
      break
    default:
      break
  }
}

onBeforeUnmount(() => {
  stopDragging()
})

const { pt } = usePassThrough<SncKnobPassThroughSections, SncKnobProps>('knob', {
  props,
  pt: () => props.pt,
  state: () => ({
    value: clampedValue.value,
    dragging: isDragging.value
  })
})
</script>

<template>
  <div
    v-bind="
      pt('root', {
        class: [
          'snc-knob',
          {
            'snc-knob-disabled': disabled,
            'snc-knob-readonly': readonly,
            'snc-knob-dragging': isDragging
          }
        ]
      })
    "
  >
    <svg
      ref="svgRef"
      viewBox="0 0 100 100"
      :width="size"
      :height="size"
      role="slider"
      :tabindex="disabled ? -1 : tabindex"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuenow="clampedValue"
      :aria-valuetext="formattedValue"
      :aria-disabled="disabled || undefined"
      :aria-readonly="readonly || undefined"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      v-bind="pt('svg', { class: 'snc-knob-svg' })"
      @mousedown="onMouseDown"
      @touchstart="onTouchStart"
      @keydown="onKeydown"
    >
      <path
        :d="rangePath"
        :stroke="rangeColor"
        :stroke-width="strokeWidth"
        fill="none"
        v-bind="pt('range', { class: 'snc-knob-range' })"
      />
      <path
        :d="rangePath"
        :stroke="valueColor"
        :stroke-width="strokeWidth"
        :stroke-dasharray="dashArray"
        :stroke-dashoffset="dashOffset"
        fill="none"
        v-bind="pt('value', { class: 'snc-knob-value' })"
      />
      <text
        v-if="showValue"
        x="50"
        y="57"
        text-anchor="middle"
        :fill="textColor"
        v-bind="pt('text', { class: 'snc-knob-text' })"
      >
        {{ formattedValue }}
      </text>
    </svg>
  </div>
</template>
