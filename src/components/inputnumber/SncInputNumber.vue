<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import {
  SncIcon,
  SncIconChevronDown,
  SncIconChevronUp,
  SncIconMinus,
  SncIconPlus
} from '../../icons'
import type {
  SncInputNumberBlurEvent,
  SncInputNumberInputEvent,
  SncInputNumberPassThroughSections,
  SncInputNumberProps
} from './types'

defineOptions({
  name: 'SncInputNumber'
})

const props = withDefaults(defineProps<SncInputNumberProps>(), {
  modelValue: null,
  format: true,
  showButtons: false,
  buttonLayout: 'stacked',
  mode: 'decimal',
  currencyDisplay: 'symbol',
  useGrouping: true,
  step: 1,
  allowEmpty: true,
  highlightOnFocus: false,
  readonly: false,
  disabled: false,
  invalid: false,
  fluid: false,
  variant: 'outlined'
})

const emit = defineEmits<{
  'update:modelValue': [value: number | null]
  input: [event: SncInputNumberInputEvent]
  focus: [event: FocusEvent]
  blur: [event: SncInputNumberBlurEvent]
}>()

const inputRef = ref<HTMLInputElement | null>(null)
const focused = ref(false)
const rawInput = ref<string | null>(null)

let spinTimeout: ReturnType<typeof setTimeout> | null = null
let spinInterval: ReturnType<typeof setInterval> | null = null

const numberFormat = computed(() => {
  const options: Intl.NumberFormatOptions = {
    localeMatcher: props.localeMatcher,
    style: props.mode,
    currency: props.mode === 'currency' ? (props.currency ?? 'RUB') : undefined,
    currencyDisplay: props.mode === 'currency' ? props.currencyDisplay : undefined,
    useGrouping: props.useGrouping,
    minimumFractionDigits: props.minFractionDigits,
    maximumFractionDigits: props.maxFractionDigits
  }
  return new Intl.NumberFormat(props.locale, options)
})

const formatParts = computed(() => {
  const parts = numberFormat.value.formatToParts(12345.6)
  const decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.'
  const group = parts.find((p) => p.type === 'group')?.value ?? ''
  const currencyTokens = parts
    .filter((p) => p.type === 'currency')
    .map((p) => p.value)
    .filter(Boolean)
  return { decimal, group, currencyTokens }
})

function formatValue(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return ''
  }

  const prefix = props.prefix ?? ''
  const suffix = props.suffix ?? ''
  if (!props.format) {
    return `${prefix}${String(value)}${suffix}`
  }

  return `${prefix}${numberFormat.value.format(value)}${suffix}`
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function parseValue(text: string): number | null {
  let normalized = text.trim()
  if (!normalized) return null

  const trimmedPrefix = props.prefix?.trim()
  if (props.prefix && normalized.startsWith(props.prefix)) {
    normalized = normalized.slice(props.prefix.length)
  } else if (trimmedPrefix && normalized.startsWith(trimmedPrefix)) {
    normalized = normalized.slice(trimmedPrefix.length)
  }

  const trimmedSuffix = props.suffix?.trim()
  if (props.suffix && normalized.endsWith(props.suffix)) {
    normalized = normalized.slice(0, normalized.length - props.suffix.length)
  } else if (trimmedSuffix && normalized.endsWith(trimmedSuffix)) {
    normalized = normalized.slice(0, normalized.length - trimmedSuffix.length)
  }

  normalized = normalized.trim()
  if (!normalized) return null

  const { decimal, group, currencyTokens } = formatParts.value

  // Удаляем символы валюты из Intl.NumberFormat (например, ₽, RUB, $, USD)
  for (const token of currencyTokens) {
    normalized = normalized.replace(new RegExp(escapeRegExp(token), 'g'), '')
  }

  // Удаляем пробелы и разделители разрядов
  normalized = normalized.replace(/[\s\u00A0\u202F]/g, '')
  if (group && group !== '.' && group !== ',') {
    normalized = normalized.replace(new RegExp(escapeRegExp(group), 'g'), '')
  } else if (group && decimal && group !== decimal) {
    // Если в строке есть и разделитель разрядов, и десятичный разделитель — убираем group
    if (normalized.includes(decimal)) {
      normalized = normalized.replace(new RegExp(escapeRegExp(group), 'g'), '')
    } else if (group === '.') {
      // В RU-локали пользователь часто вводит точку как десятичный разделитель
      const dotCount = (normalized.match(/\./g) ?? []).length
      if (dotCount > 1) {
        normalized = normalized.replace(/\./g, '')
      }
    }
  }

  // Приводим локальный или альтернативный десятичный разделитель к точке
  if (decimal !== '.' && normalized.includes(decimal)) {
    normalized = normalized.replace(decimal, '.')
  } else if (normalized.includes(',')) {
    normalized = normalized.replace(',', '.')
  }

  // Оставляем только знак, цифры и первую точку
  normalized = normalized.replace(/[^0-9.-]/g, '')
  const negative = normalized.startsWith('-')
  normalized = normalized.replace(/-/g, '')
  const firstDot = normalized.indexOf('.')
  if (firstDot !== -1) {
    normalized =
      normalized.slice(0, firstDot + 1) + normalized.slice(firstDot + 1).replace(/\./g, '')
  }
  if (negative) {
    normalized = `-${normalized}`
  }

  if (normalized === '' || normalized === '-' || normalized === '.' || normalized === '-.') {
    return null
  }

  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? parsed : null
}

function clampValue(value: number | null): number | null {
  if (value === null) {
    if (!props.allowEmpty) {
      return props.min ?? 0
    }
    return null
  }

  let next = value
  if (props.min !== undefined && next < props.min) {
    next = props.min
  }
  if (props.max !== undefined && next > props.max) {
    next = props.max
  }

  if (props.maxFractionDigits !== undefined) {
    next = Number(next.toFixed(props.maxFractionDigits))
  }

  return next
}

function getStepPrecision(a: number, b: number): number {
  const decA = (String(a).split('.')[1] ?? '').length
  const decB = (String(b).split('.')[1] ?? '').length
  return Math.max(decA, decB)
}

const displayValue = computed(() => {
  if (focused.value && rawInput.value !== null) {
    return rawInput.value
  }
  return formatValue(props.modelValue)
})

const isFilled = computed(
  () =>
    (props.modelValue !== null && props.modelValue !== undefined) ||
    (rawInput.value !== null && rawInput.value !== '')
)

const isMinDisabled = computed(
  () =>
    props.disabled ||
    props.readonly ||
    (props.min !== undefined &&
      props.modelValue !== null &&
      props.modelValue !== undefined &&
      props.modelValue <= props.min)
)

const isMaxDisabled = computed(
  () =>
    props.disabled ||
    props.readonly ||
    (props.max !== undefined &&
      props.modelValue !== null &&
      props.modelValue !== undefined &&
      props.modelValue >= props.max)
)

const { pt } = usePassThrough<SncInputNumberPassThroughSections, SncInputNumberProps>(
  'inputnumber',
  {
    props,
    pt: () => props.pt,
    state: () => ({ focused: focused.value, filled: isFilled.value })
  }
)

const rootClasses = computed(() => [
  'snc-inputnumber',
  'snc-inputwrapper',
  {
    'snc-inputnumber-buttons-stacked': props.showButtons && props.buttonLayout === 'stacked',
    'snc-inputnumber-buttons-horizontal': props.showButtons && props.buttonLayout === 'horizontal',
    'snc-inputnumber-buttons-vertical': props.showButtons && props.buttonLayout === 'vertical',
    'snc-inputnumber-fluid': props.fluid,
    'snc-fluid': props.fluid,
    'snc-inputwrapper-filled': isFilled.value,
    'snc-inputwrapper-focus': focused.value,
    'snc-invalid': props.invalid,
    'snc-disabled': props.disabled
  }
])

const inputClasses = computed(() => [
  'snc-inputtext',
  'snc-inputnumber-input',
  {
    'snc-filled': isFilled.value,
    'snc-variant-filled': props.variant === 'filled',
    'snc-invalid': props.invalid,
    'snc-inputtext-sm': props.size === 'small',
    'snc-inputtext-lg': props.size === 'large'
  }
])

const resolvedIncrementIcon = computed(
  () =>
    props.incrementButtonIcon ?? (props.buttonLayout === 'stacked' ? SncIconChevronUp : SncIconPlus)
)

const resolvedDecrementIcon = computed(
  () =>
    props.decrementButtonIcon ??
    (props.buttonLayout === 'stacked' ? SncIconChevronDown : SncIconMinus)
)

watch(
  () => props.modelValue,
  (val) => {
    if (!focused.value) {
      rawInput.value = null
    } else if (rawInput.value !== null && parseValue(rawInput.value) !== val) {
      rawInput.value = formatValue(val)
    }
  }
)

function updateValue(event: Event, nextValue: number | null, syncRaw = false): void {
  const formatted = formatValue(nextValue)
  if (syncRaw) {
    rawInput.value = formatted
  }
  emit('update:modelValue', nextValue)
  emit('input', {
    originalEvent: event,
    value: nextValue,
    formattedValue: formatted
  })
}

function stepValue(event: Event, delta: number): void {
  if (props.disabled || props.readonly) return

  const base = props.modelValue !== null && props.modelValue !== undefined ? props.modelValue : 0
  const precision = getStepPrecision(base, delta)
  const raw = Number((base + delta).toFixed(precision))
  const clamped = clampValue(raw)
  updateValue(event, clamped, focused.value)
}

function onInput(event: Event): void {
  const value = (event.target as HTMLInputElement).value
  rawInput.value = value

  if (value.trim() === '') {
    const emptyVal = props.allowEmpty ? null : (props.min ?? 0)
    updateValue(event, emptyVal)
    return
  }

  // Промежуточный ввод знака минуса или десятичной точки не сбрасывает значение преждевременно
  if (value === '-' || value === '.' || value === ',' || value === '-.' || value === '-,') {
    return
  }

  const parsed = parseValue(value)
  if (parsed !== null) {
    updateValue(event, parsed)
  }
}

function onFocus(event: FocusEvent): void {
  focused.value = true
  rawInput.value = formatValue(props.modelValue)
  if (props.highlightOnFocus) {
    inputRef.value?.select()
  }
  emit('focus', event)
}

function onBlur(event: FocusEvent): void {
  focused.value = false
  const parsed = rawInput.value !== null ? parseValue(rawInput.value) : props.modelValue
  const clamped = clampValue(parsed)
  rawInput.value = null

  if (clamped !== props.modelValue) {
    emit('update:modelValue', clamped)
  }
  emit('blur', {
    originalEvent: event,
    value: clamped,
    formattedValue: formatValue(clamped)
  })
}

function onKeydown(event: KeyboardEvent): void {
  if (props.disabled || props.readonly) return

  switch (event.key) {
    case 'ArrowUp':
      event.preventDefault()
      stepValue(event, props.step)
      break
    case 'ArrowDown':
      event.preventDefault()
      stepValue(event, -props.step)
      break
    case 'PageUp':
      event.preventDefault()
      stepValue(event, props.step * 10)
      break
    case 'PageDown':
      event.preventDefault()
      stepValue(event, -props.step * 10)
      break
    case 'Home':
      if (props.min !== undefined) {
        event.preventDefault()
        updateValue(event, props.min, true)
      }
      break
    case 'End':
      if (props.max !== undefined) {
        event.preventDefault()
        updateValue(event, props.max, true)
      }
      break
  }
}

function clearSpinTimer(): void {
  if (spinTimeout !== null) {
    clearTimeout(spinTimeout)
    spinTimeout = null
  }
  if (spinInterval !== null) {
    clearInterval(spinInterval)
    spinInterval = null
  }
}

function startSpin(event: MouseEvent, direction: 1 | -1): void {
  if (event.button !== 0 || props.disabled || props.readonly) return
  event.preventDefault()
  inputRef.value?.focus()
  stepValue(event, props.step * direction)
  clearSpinTimer()
  spinTimeout = setTimeout(() => {
    spinInterval = setInterval(() => {
      stepValue(event, props.step * direction)
    }, 60)
  }, 400)
}

function onButtonClick(event: MouseEvent, direction: 1 | -1): void {
  // Для кликов с клавиатуры (detail === 0) делаем шаг, мышь уже отработала на mousedown
  if (event.detail === 0) {
    stepValue(event, props.step * direction)
  }
}

function focus(): void {
  inputRef.value?.focus()
}

onBeforeUnmount(clearSpinTimer)

defineExpose({
  inputRef,
  focus
})
</script>

<template>
  <span v-bind="pt('root', { class: rootClasses })">
    <button
      v-if="showButtons && buttonLayout === 'horizontal'"
      type="button"
      tabindex="-1"
      :disabled="isMinDisabled"
      aria-hidden="true"
      v-bind="
        pt('decrementButton', {
          class: 'snc-inputnumber-button snc-inputnumber-decrement-button'
        })
      "
      @mousedown="startSpin($event, -1)"
      @mouseup="clearSpinTimer"
      @mouseleave="clearSpinTimer"
      @click="onButtonClick($event, -1)"
    >
      <slot name="decrementicon">
        <SncIcon
          :icon="resolvedDecrementIcon"
          v-bind="pt('decrementIcon', { class: 'snc-inputnumber-button-icon' })"
        />
      </slot>
    </button>

    <button
      v-if="showButtons && buttonLayout === 'vertical'"
      type="button"
      tabindex="-1"
      :disabled="isMaxDisabled"
      aria-hidden="true"
      v-bind="
        pt('incrementButton', {
          class: 'snc-inputnumber-button snc-inputnumber-increment-button'
        })
      "
      @mousedown="startSpin($event, 1)"
      @mouseup="clearSpinTimer"
      @mouseleave="clearSpinTimer"
      @click="onButtonClick($event, 1)"
    >
      <slot name="incrementicon">
        <SncIcon
          :icon="resolvedIncrementIcon"
          v-bind="pt('incrementIcon', { class: 'snc-inputnumber-button-icon' })"
        />
      </slot>
    </button>

    <input
      :id="inputId"
      ref="inputRef"
      type="text"
      role="spinbutton"
      inputmode="decimal"
      :name="name"
      :value="displayValue"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :disabled="disabled"
      :readonly="readonly"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuenow="modelValue ?? undefined"
      :aria-invalid="invalid ? 'true' : undefined"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      v-bind="pt('input', { class: inputClasses })"
      @input="onInput"
      @focus="onFocus"
      @blur="onBlur"
      @keydown="onKeydown"
    />

    <span
      v-if="showButtons && buttonLayout === 'stacked'"
      v-bind="pt('buttonGroup', { class: 'snc-inputnumber-button-group' })"
    >
      <button
        type="button"
        tabindex="-1"
        :disabled="isMaxDisabled"
        aria-hidden="true"
        v-bind="
          pt('incrementButton', {
            class: 'snc-inputnumber-button snc-inputnumber-increment-button'
          })
        "
        @mousedown="startSpin($event, 1)"
        @mouseup="clearSpinTimer"
        @mouseleave="clearSpinTimer"
        @click="onButtonClick($event, 1)"
      >
        <slot name="incrementicon">
          <SncIcon
            :icon="resolvedIncrementIcon"
            v-bind="pt('incrementIcon', { class: 'snc-inputnumber-button-icon' })"
          />
        </slot>
      </button>
      <button
        type="button"
        tabindex="-1"
        :disabled="isMinDisabled"
        aria-hidden="true"
        v-bind="
          pt('decrementButton', {
            class: 'snc-inputnumber-button snc-inputnumber-decrement-button'
          })
        "
        @mousedown="startSpin($event, -1)"
        @mouseup="clearSpinTimer"
        @mouseleave="clearSpinTimer"
        @click="onButtonClick($event, -1)"
      >
        <slot name="decrementicon">
          <SncIcon
            :icon="resolvedDecrementIcon"
            v-bind="pt('decrementIcon', { class: 'snc-inputnumber-button-icon' })"
          />
        </slot>
      </button>
    </span>

    <button
      v-if="showButtons && buttonLayout === 'horizontal'"
      type="button"
      tabindex="-1"
      :disabled="isMaxDisabled"
      aria-hidden="true"
      v-bind="
        pt('incrementButton', {
          class: 'snc-inputnumber-button snc-inputnumber-increment-button'
        })
      "
      @mousedown="startSpin($event, 1)"
      @mouseup="clearSpinTimer"
      @mouseleave="clearSpinTimer"
      @click="onButtonClick($event, 1)"
    >
      <slot name="incrementicon">
        <SncIcon
          :icon="resolvedIncrementIcon"
          v-bind="pt('incrementIcon', { class: 'snc-inputnumber-button-icon' })"
        />
      </slot>
    </button>

    <button
      v-if="showButtons && buttonLayout === 'vertical'"
      type="button"
      tabindex="-1"
      :disabled="isMinDisabled"
      aria-hidden="true"
      v-bind="
        pt('decrementButton', {
          class: 'snc-inputnumber-button snc-inputnumber-decrement-button'
        })
      "
      @mousedown="startSpin($event, -1)"
      @mouseup="clearSpinTimer"
      @mouseleave="clearSpinTimer"
      @click="onButtonClick($event, -1)"
    >
      <slot name="decrementicon">
        <SncIcon
          :icon="resolvedDecrementIcon"
          v-bind="pt('decrementIcon', { class: 'snc-inputnumber-button-icon' })"
        />
      </slot>
    </button>
  </span>
</template>
