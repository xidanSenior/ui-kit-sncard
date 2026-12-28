<script setup lang="ts">
import { computed } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { useSncUI } from '../../config/plugin'
import { vSncRipple } from '../../directives/ripple'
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

function resolveField(obj: unknown, path: string): unknown {
  if (!obj || typeof obj !== 'object') return undefined
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in acc) {
      return (acc as Record<string, unknown>)[key]
    }
    return undefined
  }, obj)
}

function getOptionLabel(option: unknown): string {
  if (props.optionLabel) {
    if (typeof props.optionLabel === 'function') {
      return props.optionLabel(option)
    }
    const val = resolveField(option, props.optionLabel)
    return val !== undefined && val !== null ? String(val) : ''
  }
  return option !== undefined && option !== null ? String(option) : ''
}

function getOptionValue(option: unknown): unknown {
  if (props.optionValue) {
    if (typeof props.optionValue === 'function') {
      return props.optionValue(option)
    }
    return resolveField(option, props.optionValue)
  }
  return option
}

function isOptionDisabled(option: unknown): boolean {
  if (props.disabled) return true
  if (!props.optionDisabled) return false
  if (typeof props.optionDisabled === 'function') {
    return Boolean(props.optionDisabled(option))
  }
  return Boolean(resolveField(option, props.optionDisabled))
}

function isEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (props.dataKey && a && b && typeof a === 'object' && typeof b === 'object') {
    return Object.is(resolveField(a, props.dataKey), resolveField(b, props.dataKey))
  }
  return false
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
