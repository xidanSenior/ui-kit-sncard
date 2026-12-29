<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncTextareaPassThroughSections, SncTextareaProps } from './types'

defineOptions({
  name: 'SncTextarea'
})

const props = withDefaults(defineProps<SncTextareaProps>(), {
  autoResize: false,
  variant: 'outlined',
  invalid: false,
  fluid: false,
  disabled: false,
  readonly: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string | undefined]
  'value-change': [value: string | undefined]
}>()

const textareaRef = ref<HTMLTextAreaElement | null>(null)

const isFilled = computed(
  () => props.modelValue !== null && props.modelValue !== undefined && props.modelValue !== ''
)

const { pt } = usePassThrough<SncTextareaPassThroughSections, SncTextareaProps>('textarea', {
  props,
  pt: () => props.pt,
  state: () => ({ filled: isFilled.value })
})

const rootClasses = computed(() => [
  'snc-textarea',
  {
    'snc-textarea-resizable': !props.autoResize,
    'snc-filled': isFilled.value,
    'snc-variant-filled': props.variant === 'filled',
    'snc-invalid': props.invalid,
    'snc-textarea-fluid': props.fluid,
    'snc-fluid': props.fluid,
    'snc-textarea-sm': props.size === 'small',
    'snc-textarea-lg': props.size === 'large'
  }
])

function resize(): void {
  const el = textareaRef.value
  if (!el || !props.autoResize) return

  el.style.height = 'auto'
  const scrollH = el.scrollHeight
  el.style.height = `${scrollH}px`

  let maxH = Number.POSITIVE_INFINITY
  if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
    const computedMax = window.getComputedStyle(el).maxHeight
    if (computedMax && computedMax !== 'none') {
      const parsed = Number.parseFloat(computedMax)
      if (Number.isFinite(parsed)) {
        maxH = parsed
      }
    }
  } else if (el.style.maxHeight) {
    const parsed = Number.parseFloat(el.style.maxHeight)
    if (Number.isFinite(parsed)) {
      maxH = parsed
    }
  }

  if (scrollH >= maxH) {
    el.style.overflowY = 'auto'
  } else {
    el.style.overflow = 'hidden'
  }
}

function onInput(event: Event): void {
  const value = (event.target as HTMLTextAreaElement).value
  emit('update:modelValue', value)
  emit('value-change', value)
  if (props.autoResize) {
    resize()
  }
}

function focus(): void {
  textareaRef.value?.focus()
}

onMounted(() => {
  if (props.autoResize) {
    resize()
  }
})

watch(
  () => props.modelValue,
  () => {
    if (props.autoResize) {
      void nextTick(resize)
    }
  }
)

watch(
  () => props.autoResize,
  (enabled) => {
    const el = textareaRef.value
    if (!el) return
    if (enabled) {
      void nextTick(resize)
    } else {
      el.style.height = ''
      el.style.overflow = ''
      el.style.overflowY = ''
    }
  }
)

defineExpose({
  textareaRef,
  focus,
  resize
})
</script>

<template>
  <textarea
    ref="textareaRef"
    :value="modelValue ?? ''"
    :disabled="disabled"
    :readonly="readonly"
    :aria-invalid="invalid ? 'true' : undefined"
    v-bind="pt('root', { class: rootClasses })"
    @input="onInput"
  />
</template>
