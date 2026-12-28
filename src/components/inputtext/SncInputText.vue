<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncInputTextPassThroughSections, SncInputTextProps } from './types'

defineOptions({
  name: 'SncInputText'
})

const props = withDefaults(defineProps<SncInputTextProps>(), {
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

const inputRef = ref<HTMLInputElement | null>(null)

const isFilled = computed(
  () =>
    props.modelValue !== null && props.modelValue !== undefined && String(props.modelValue) !== ''
)

const { pt } = usePassThrough<SncInputTextPassThroughSections, SncInputTextProps>('inputtext', {
  props,
  pt: () => props.pt,
  state: () => ({ filled: isFilled.value })
})

const rootClasses = computed(() => [
  'snc-inputtext',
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

function onInput(event: Event): void {
  const value = (event.target as HTMLInputElement).value
  emit('update:modelValue', value)
  emit('value-change', value)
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
    ref="inputRef"
    :value="modelValue ?? ''"
    :disabled="disabled"
    :readonly="readonly"
    :aria-invalid="invalid ? 'true' : undefined"
    v-bind="pt('root', { class: rootClasses })"
    @input="onInput"
  />
</template>
