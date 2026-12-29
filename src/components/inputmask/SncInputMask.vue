<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncInputMaskPassThroughSections, SncInputMaskProps } from './types'

defineOptions({
  name: 'SncInputMask'
})

interface MaskToken {
  literal: string | null
  pattern: RegExp | null
  optional: boolean
}

const MASK_DEFS: Record<string, RegExp> = {
  '9': /^[0-9]$/,
  a: /^[A-Za-zА-Яа-яЁё]$/,
  '*': /^[A-Za-zА-Яа-яЁё0-9]$/
}

const props = withDefaults(defineProps<SncInputMaskProps>(), {
  slotChar: '_',
  autoClear: true,
  unmask: false,
  variant: 'outlined',
  invalid: false,
  fluid: false,
  disabled: false,
  readonly: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string | undefined]
  complete: [event: Event]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

const inputRef = ref<HTMLInputElement | null>(null)
const focused = ref(false)
const composing = ref(false)
const buffer = ref<string[]>([])

const tokens = computed<MaskToken[]>(() => {
  if (!props.mask) return []
  const result: MaskToken[] = []
  let optional = false
  for (const ch of props.mask) {
    if (ch === '?') {
      optional = true
      continue
    }
    const pattern = MASK_DEFS[ch] ?? null
    result.push({
      literal: pattern ? null : ch,
      pattern,
      optional
    })
  }
  return result
})

const slotPlaceholderChar = computed(() => props.slotChar?.charAt(0) || '_')

function createEmptyBuffer(): string[] {
  const placeholder = slotPlaceholderChar.value
  return tokens.value.map((token) => (token.literal !== null ? token.literal : placeholder))
}

function getUnmaskedFromBuffer(buf: string[]): string {
  const placeholder = slotPlaceholderChar.value
  let out = ''
  for (let i = 0; i < tokens.value.length; i++) {
    const token = tokens.value[i]
    const ch = buf[i]
    if (token?.pattern && ch !== undefined && ch !== placeholder) {
      out += ch
    }
  }
  return out
}

function isMaskComplete(buf: string[]): boolean {
  if (tokens.value.length === 0) return false
  const placeholder = slotPlaceholderChar.value
  for (let i = 0; i < tokens.value.length; i++) {
    const token = tokens.value[i]
    if (token?.pattern && !token.optional && buf[i] === placeholder) {
      return false
    }
  }
  return true
}

function hasAnyUserInput(buf: string[]): boolean {
  return getUnmaskedFromBuffer(buf).length > 0
}

function fillBufferFromString(raw: string): string[] {
  const next = createEmptyBuffer()
  if (!raw || tokens.value.length === 0) return next
  const placeholder = slotPlaceholderChar.value

  let rawIdx = 0
  for (let i = 0; i < tokens.value.length && rawIdx < raw.length; i++) {
    const token = tokens.value[i]
    if (!token) continue
    if (token.literal !== null) {
      if (raw[rawIdx] === token.literal) {
        rawIdx++
      }
      continue
    }
    while (rawIdx < raw.length) {
      const ch = raw[rawIdx]
      rawIdx++
      if (ch === undefined || ch === placeholder) {
        break
      }
      if (token.pattern?.test(ch)) {
        next[i] = ch
        break
      }
    }
  }
  return next
}

function getEmittedValue(buf: string[]): string {
  if (!hasAnyUserInput(buf)) return ''
  return props.unmask ? getUnmaskedFromBuffer(buf) : buf.join('')
}

function findNextEditable(fromIndex: number): number {
  for (let i = Math.max(0, fromIndex); i < tokens.value.length; i++) {
    if (tokens.value[i]?.pattern) return i
  }
  return tokens.value.length
}

function findPrevEditable(fromIndex: number): number {
  for (let i = Math.min(tokens.value.length - 1, fromIndex); i >= 0; i--) {
    if (tokens.value[i]?.pattern) return i
  }
  return -1
}

function findFirstEmptyEditable(buf: string[]): number {
  const placeholder = slotPlaceholderChar.value
  for (let i = 0; i < tokens.value.length; i++) {
    if (tokens.value[i]?.pattern && buf[i] === placeholder) {
      return i
    }
  }
  return tokens.value.length
}

function syncFromModel(val: string | null | undefined): void {
  if (!props.mask) {
    buffer.value = []
    return
  }
  buffer.value = fillBufferFromString(val ?? '')
}

watch(
  [() => props.modelValue, () => props.mask, () => props.slotChar],
  ([val, nextMask, nextSlot], prev) => {
    const slotOrMaskChanged =
      prev !== undefined && (nextMask !== prev[1] || nextSlot !== prev[2])
    const currentEmitted = getEmittedValue(buffer.value)
    if (
      slotOrMaskChanged ||
      (val ?? '') !== currentEmitted ||
      buffer.value.length !== tokens.value.length
    ) {
      syncFromModel(val)
    }
  },
  { immediate: true }
)

const displayValue = computed(() => {
  if (!props.mask) {
    return props.modelValue ?? ''
  }
  if (!focused.value && !hasAnyUserInput(buffer.value)) {
    return ''
  }
  return buffer.value.join('')
})

const isFilled = computed(() => {
  if (!props.mask) {
    return props.modelValue !== null && props.modelValue !== undefined && props.modelValue !== ''
  }
  return hasAnyUserInput(buffer.value)
})

const { pt } = usePassThrough<SncInputMaskPassThroughSections, SncInputMaskProps>('inputmask', {
  props,
  pt: () => props.pt,
  state: () => ({ focused: focused.value, filled: isFilled.value })
})

const rootClasses = computed(() => [
  'snc-inputtext',
  'snc-inputmask',
  {
    'snc-filled': isFilled.value,
    'snc-variant-filled': props.variant === 'filled',
    'snc-invalid': props.invalid,
    'snc-inputtext-fluid': props.fluid,
    'snc-fluid': props.fluid,
    'snc-inputtext-sm': props.size === 'small',
    'snc-inputtext-lg': props.size === 'large'
  }
])

function setCaret(pos: number): void {
  void nextTick(() => {
    const el = inputRef.value
    if (el && document.activeElement === el) {
      el.setSelectionRange(pos, pos)
    }
  })
}

function commitBuffer(next: string[], event: Event, wasComplete: boolean): void {
  buffer.value = next
  const el = inputRef.value
  if (el) {
    el.value = next.join('')
  }
  emit('update:modelValue', getEmittedValue(next))
  const nowComplete = isMaskComplete(next)
  if (nowComplete && !wasComplete) {
    emit('complete', event)
  }
}

function clearRange(buf: string[], start: number, end: number): string[] {
  const next = [...buf]
  const placeholder = slotPlaceholderChar.value
  for (let i = Math.max(0, start); i < Math.min(tokens.value.length, end); i++) {
    if (tokens.value[i]?.pattern) {
      next[i] = placeholder
    }
  }
  return next
}

function onFocus(event: FocusEvent): void {
  focused.value = true
  if (props.mask && !props.readonly && !props.disabled) {
    const pos = findFirstEmptyEditable(buffer.value)
    setCaret(pos)
  }
  emit('focus', event)
}

function onBlur(event: FocusEvent): void {
  focused.value = false
  if (props.mask && props.autoClear && !isMaskComplete(buffer.value)) {
    buffer.value = createEmptyBuffer()
    if (props.modelValue) {
      emit('update:modelValue', '')
    }
  }
  emit('blur', event)
}

function onKeydown(event: KeyboardEvent): void {
  if (!props.mask || props.readonly || props.disabled || composing.value || event.isComposing)
    return

  const el = inputRef.value
  if (!el) return

  const start = el.selectionStart ?? 0
  const end = el.selectionEnd ?? start
  const wasComplete = isMaskComplete(buffer.value)

  if (event.key === 'Backspace') {
    event.preventDefault()
    if (end > start) {
      const next = clearRange(buffer.value, start, end)
      commitBuffer(next, event, wasComplete)
      setCaret(findNextEditable(start))
    } else {
      const prev = findPrevEditable(start - 1)
      if (prev >= 0) {
        const next = [...buffer.value]
        next[prev] = slotPlaceholderChar.value
        commitBuffer(next, event, wasComplete)
        setCaret(prev)
      }
    }
    return
  }

  if (event.key === 'Delete') {
    event.preventDefault()
    if (end > start) {
      const next = clearRange(buffer.value, start, end)
      commitBuffer(next, event, wasComplete)
      setCaret(findNextEditable(start))
    } else {
      const target = findNextEditable(start)
      if (target < tokens.value.length) {
        const next = [...buffer.value]
        next[target] = slotPlaceholderChar.value
        commitBuffer(next, event, wasComplete)
        setCaret(target)
      }
    }
    return
  }

  if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) {
    return
  }

  event.preventDefault()
  const base = end > start ? clearRange(buffer.value, start, end) : [...buffer.value]
  const pos = findNextEditable(start)
  if (pos >= tokens.value.length) return

  const token = tokens.value[pos]
  if (token?.pattern?.test(event.key)) {
    base[pos] = event.key
    commitBuffer(base, event, wasComplete)
    setCaret(findNextEditable(pos + 1))
  }
}

function onCompositionStart(): void {
  composing.value = true
}

function onCompositionEnd(event: CompositionEvent): void {
  composing.value = false
  if (!props.mask) return
  const el = event.target as HTMLInputElement
  const wasComplete = isMaskComplete(buffer.value)
  const next = fillBufferFromString(el.value)
  commitBuffer(next, event, wasComplete)
  setCaret(findFirstEmptyEditable(next))
}

function onInput(event: Event): void {
  const el = event.target as HTMLInputElement
  if (!props.mask) {
    emit('update:modelValue', el.value)
    return
  }
  if (composing.value) return

  const wasComplete = isMaskComplete(buffer.value)
  const next = fillBufferFromString(el.value)
  commitBuffer(next, event, wasComplete)
  setCaret(findFirstEmptyEditable(next))
}

function onPaste(event: ClipboardEvent): void {
  if (!props.mask || props.readonly || props.disabled) return
  const pasted = event.clipboardData?.getData('text')
  if (pasted === undefined) return

  event.preventDefault()
  const wasComplete = isMaskComplete(buffer.value)
  const next = fillBufferFromString(pasted)
  commitBuffer(next, event, wasComplete)
  setCaret(findFirstEmptyEditable(next))
}

function focus(): void {
  inputRef.value?.focus()
}

defineExpose({
  inputRef,
  focus
})
</script>

<template>
  <input
    :id="id"
    ref="inputRef"
    type="text"
    :name="name"
    :value="displayValue"
    :placeholder="placeholder"
    :autocomplete="autocomplete"
    :disabled="disabled"
    :readonly="readonly"
    :aria-invalid="invalid ? 'true' : undefined"
    :aria-label="ariaLabel"
    :aria-labelledby="ariaLabelledby"
    v-bind="pt('root', { class: rootClasses })"
    @focus="onFocus"
    @blur="onBlur"
    @keydown="onKeydown"
    @compositionstart="onCompositionStart"
    @compositionend="onCompositionEnd"
    @input="onInput"
    @paste="onPaste"
  />
</template>
