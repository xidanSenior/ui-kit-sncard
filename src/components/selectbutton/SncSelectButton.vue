<script setup lang="ts">
import { computed } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { useSncUI } from '../../config/plugin'
import { vSncRipple } from '../../directives/ripple'
import {
  equalsValue,
  getOptionLabel as resolveOptionLabel,
  getOptionValue as resolveOptionValue,
  isOptionDisabled as resolveOptionDisabled
} from '../../utils/options'
import type {
  SncSelectButtonChangeEvent,
  SncSelectButtonPassThroughSections,
  SncSelectButtonProps
} from './types'

defineOptions({
  name: 'SncSelectButton'
})

const props = withDefaults(defineProps<SncSelectButtonProps>(), {
  options: () => [],
  multiple: false,
  allowEmpty: true,
  invalid: false,
  disabled: false,
  fluid: false
})

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
  change: [event: SncSelectButtonChangeEvent]
}>()

const config = useSncUI()

function getOptionLabel(option: unknown): string {
  return resolveOptionLabel(option, props.optionLabel)
}

function getOptionValue(option: unknown): unknown {
  return resolveOptionValue(option, props.optionValue)
}

function isOptionDisabled(option: unknown): boolean {
  if (props.disabled) return true
  return resolveOptionDisabled(option, props.optionDisabled)
}

function isEqual(a: unknown, b: unknown): boolean {
  return equalsValue(a, b, props.dataKey)
}

function isSelected(option: unknown): boolean {
  const optionVal = getOptionValue(option)
  if (props.multiple) {
    if (!Array.isArray(props.modelValue)) return false
    return props.modelValue.some((val) => isEqual(val, optionVal))
  }
  return isEqual(props.modelValue, optionVal)
}

const { pt } = usePassThrough<SncSelectButtonPassThroughSections, SncSelectButtonProps>(
  'selectbutton',
  {
    props,
    pt: () => props.pt
  }
)

const rootClasses = computed(() => [
  'snc-selectbutton',
  {
    'snc-selectbutton-fluid': props.fluid,
    'snc-fluid': props.fluid,
    'snc-selectbutton-sm': props.size === 'small',
    'snc-selectbutton-lg': props.size === 'large',
    'snc-invalid': props.invalid,
    'snc-disabled': props.disabled
  }
])

function onOptionClick(event: MouseEvent, option: unknown): void {
  if (isOptionDisabled(option)) return

  const optionVal = getOptionValue(option)
  const selected = isSelected(option)

  let nextValue: unknown
  if (props.multiple) {
    const current = Array.isArray(props.modelValue) ? [...props.modelValue] : []
    if (selected) {
      if (!props.allowEmpty && current.length <= 1) {
        return
      }
      nextValue = current.filter((val) => !isEqual(val, optionVal))
    } else {
      nextValue = [...current, optionVal]
    }
  } else {
    if (selected) {
      if (!props.allowEmpty) {
        return
      }
      nextValue = null
    } else {
      nextValue = optionVal
    }
  }

  emit('update:modelValue', nextValue)
  emit('change', { originalEvent: event, value: nextValue })
}
</script>

<template>
  <div
    role="group"
    :aria-labelledby="ariaLabelledby"
    :aria-invalid="invalid ? 'true' : undefined"
    v-bind="pt('root', { class: rootClasses })"
  >
    <button
      v-for="(option, index) in options"
      :key="index"
      v-snc-ripple="config.ripple"
      type="button"
      :disabled="isOptionDisabled(option)"
      :aria-pressed="isSelected(option) ? 'true' : 'false'"
      v-bind="
        pt(
          'option',
          {
            class: [
              'snc-selectbutton-option',
              {
                'snc-selectbutton-option-selected': isSelected(option),
                'snc-disabled': isOptionDisabled(option)
              }
            ]
          },
          { option, index, selected: isSelected(option) }
        )
      "
      @click="onOptionClick($event, option)"
    >
      <span v-bind="pt('optionContent', { class: 'snc-selectbutton-option-content' })">
        <slot name="option" :option="option" :index="index">
          <span v-bind="pt('optionLabel', { class: 'snc-selectbutton-option-label' })">
            {{ getOptionLabel(option) }}
          </span>
        </slot>
      </span>
    </button>
  </div>
</template>
