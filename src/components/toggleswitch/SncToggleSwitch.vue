<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncToggleSwitchPassThroughSections, SncToggleSwitchProps } from './types'

defineOptions({
  name: 'SncToggleSwitch'
})

const props = withDefaults(defineProps<SncToggleSwitchProps>(), {
  trueValue: () => true,
  falseValue: () => false,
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

const isChecked = computed(() => Object.is(props.modelValue, props.trueValue))

const { pt } = usePassThrough<SncToggleSwitchPassThroughSections, SncToggleSwitchProps>(
  'toggleswitch',
  {
    props,
    pt: () => props.pt,
    state: () => ({ checked: isChecked.value, focused: focused.value })
  }
)

const rootClasses = computed(() => [
  'snc-toggleswitch',
  {
    'snc-toggleswitch-checked': isChecked.value,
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

  const nextValue = isChecked.value ? props.falseValue : props.trueValue
  emit('update:modelValue', nextValue)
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
      type="checkbox"
      role="switch"
      :name="name"
      :checked="isChecked"
      :disabled="disabled"
      :readonly="readonly"
      :aria-checked="isChecked ? 'true' : 'false'"
      :aria-invalid="invalid ? 'true' : undefined"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      v-bind="pt('input', { class: 'snc-toggleswitch-input' })"
      @click="onReadonlyGuard"
      @keydown.space="onReadonlyGuard"
      @change="onChange"
      @focus="onFocus"
      @blur="onBlur"
    />
    <div v-bind="pt('slider', { class: 'snc-toggleswitch-slider' })">
      <div v-bind="pt('handle', { class: 'snc-toggleswitch-handle' })">
        <slot name="handle" :checked="isChecked" />
      </div>
    </div>
  </div>
</template>
