<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncRadioButtonPassThroughSections, SncRadioButtonProps } from './types'

defineOptions({
  name: 'SncRadioButton'
})

const props = withDefaults(defineProps<SncRadioButtonProps>(), {
  variant: 'outlined',
  invalid: false,
  disabled: false,
  readonly: false
})

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
  change: [event: Event]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

const inputRef = ref<HTMLInputElement | null>(null)
const focused = ref(false)

const isChecked = computed(
  () => props.modelValue !== undefined && Object.is(props.modelValue, props.value)
)

const { pt } = usePassThrough<SncRadioButtonPassThroughSections, SncRadioButtonProps>(
  'radiobutton',
  {
    props,
    pt: () => props.pt,
    state: () => ({ checked: isChecked.value, focused: focused.value })
  }
)

const rootClasses = computed(() => [
  'snc-radiobutton',
  {
    'snc-radiobutton-checked': isChecked.value,
    'snc-radiobutton-sm': props.size === 'small',
    'snc-radiobutton-lg': props.size === 'large',
    'snc-variant-filled': props.variant === 'filled',
    'snc-invalid': props.invalid,
    'snc-disabled': props.disabled,
    'snc-focus': focused.value
  }
])

function onReadonlyGuard(event: Event): void {
  if (props.readonly) {
    event.preventDefault()
  }
}

function onChange(event: Event): void {
  if (props.disabled || props.readonly) {
    event.preventDefault()
    if (inputRef.value) {
      inputRef.value.checked = isChecked.value
    }
    return
  }

  emit('update:modelValue', props.value)
  emit('change', event)
}

function onFocus(event: FocusEvent): void {
  focused.value = true
  emit('focus', event)
}

function onBlur(event: FocusEvent): void {
  focused.value = false
  emit('blur', event)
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
  <div v-bind="pt('root', { class: rootClasses })">
    <input
      :id="inputId"
      ref="inputRef"
      type="radio"
      :name="name"
      :checked="isChecked"
      :disabled="disabled"
      :readonly="readonly"
      :aria-invalid="invalid ? 'true' : undefined"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      v-bind="pt('input', { class: 'snc-radiobutton-input' })"
      @click="onReadonlyGuard"
      @keydown.space="onReadonlyGuard"
      @change="onChange"
      @focus="onFocus"
      @blur="onBlur"
    />
    <div v-bind="pt('box', { class: 'snc-radiobutton-box' })">
      <div v-bind="pt('icon', { class: 'snc-radiobutton-icon' })" />
    </div>
  </div>
</template>
