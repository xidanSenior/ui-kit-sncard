<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { SncIcon, SncIconCheck, SncIconMinus } from '../../icons'
import type { SncCheckboxPassThroughSections, SncCheckboxProps } from './types'

defineOptions({
  name: 'SncCheckbox'
})

const props = withDefaults(defineProps<SncCheckboxProps>(), {
  binary: false,
  indeterminate: false,
  trueValue: () => true,
  falseValue: () => false,
  variant: 'outlined',
  invalid: false,
  disabled: false,
  readonly: false
})

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
  'update:indeterminate': [value: boolean]
  change: [event: Event]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

const inputRef = ref<HTMLInputElement | null>(null)
const focused = ref(false)

const isBinaryMode = computed(
  () => props.binary || (!Array.isArray(props.modelValue) && props.value === undefined)
)

const isChecked = computed(() => {
  if (isBinaryMode.value) {
    return props.modelValue === props.trueValue
  }
  if (Array.isArray(props.modelValue)) {
    return props.modelValue.some((item) => Object.is(item, props.value))
  }
  return false
})

watchEffect(() => {
  if (inputRef.value) {
    inputRef.value.indeterminate = Boolean(props.indeterminate)
  }
})

const { pt } = usePassThrough<SncCheckboxPassThroughSections, SncCheckboxProps>('checkbox', {
  props,
  pt: () => props.pt,
  state: () => ({
    checked: isChecked.value,
    indeterminate: props.indeterminate,
    focused: focused.value
  })
})

const rootClasses = computed(() => [
  'snc-checkbox',
  {
    'snc-checkbox-checked': isChecked.value,
    'snc-checkbox-indeterminate': props.indeterminate,
    'snc-checkbox-sm': props.size === 'small',
    'snc-checkbox-lg': props.size === 'large',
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

  let nextValue: unknown
  if (isBinaryMode.value) {
    nextValue = isChecked.value ? props.falseValue : props.trueValue
  } else {
    const list = Array.isArray(props.modelValue) ? [...props.modelValue] : []
    const index = list.findIndex((item) => Object.is(item, props.value))
    if (index >= 0) {
      list.splice(index, 1)
    } else {
      list.push(props.value)
    }
    nextValue = list
  }

  if (props.indeterminate) {
    emit('update:indeterminate', false)
  }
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
      :name="name"
      :checked="isChecked"
      :disabled="disabled"
      :readonly="readonly"
      :aria-invalid="invalid ? 'true' : undefined"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :aria-checked="indeterminate ? 'mixed' : isChecked ? 'true' : 'false'"
      v-bind="pt('input', { class: 'snc-checkbox-input' })"
      @click="onReadonlyGuard"
      @keydown.space="onReadonlyGuard"
      @change="onChange"
      @focus="onFocus"
      @blur="onBlur"
    />
    <div v-bind="pt('box', { class: 'snc-checkbox-box' })">
      <slot name="icon" :checked="isChecked" :indeterminate="indeterminate">
        <SncIcon
          v-if="indeterminate"
          :icon="SncIconMinus"
          :stroke-width="2.75"
          v-bind="pt('icon', { class: 'snc-checkbox-icon' })"
        />
        <SncIcon
          v-else-if="isChecked"
          :icon="SncIconCheck"
          :stroke-width="2.75"
          v-bind="pt('icon', { class: 'snc-checkbox-icon' })"
        />
      </slot>
    </div>
  </div>
</template>
