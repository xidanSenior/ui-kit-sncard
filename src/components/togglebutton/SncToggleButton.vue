<script setup lang="ts">
import { computed } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { useSncLocale, useSncUI } from '../../config/plugin'
import { vSncRipple } from '../../directives/ripple'
import { SncIcon } from '../../icons'
import type { SncToggleButtonPassThroughSections, SncToggleButtonProps } from './types'

defineOptions({
  name: 'SncToggleButton'
})

const props = withDefaults(defineProps<SncToggleButtonProps>(), {
  modelValue: false,
  iconPos: 'left',
  invalid: false,
  disabled: false,
  readonly: false,
  fluid: false
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  change: [event: Event]
}>()

const config = useSncUI()
const locale = useSncLocale()

const active = computed(() => Boolean(props.modelValue))
const currentLabel = computed(() =>
  active.value ? (props.onLabel ?? locale.value.accept) : (props.offLabel ?? locale.value.reject)
)
const currentIcon = computed(() => (active.value ? props.onIcon : props.offIcon))

const { pt } = usePassThrough<SncToggleButtonPassThroughSections, SncToggleButtonProps>(
  'togglebutton',
  {
    props,
    pt: () => props.pt,
    state: () => ({ checked: active.value })
  }
)

const rootClasses = computed(() => [
  'snc-togglebutton',
  {
    'snc-togglebutton-checked': active.value,
    'snc-togglebutton-sm': props.size === 'small',
    'snc-togglebutton-lg': props.size === 'large',
    'snc-togglebutton-fluid': props.fluid,
    'snc-fluid': props.fluid,
    'snc-invalid': props.invalid,
    'snc-disabled': props.disabled
  }
])

function onClick(event: MouseEvent): void {
  if (props.disabled || props.readonly) return
  const next = !active.value
  emit('update:modelValue', next)
  emit('change', event)
}
</script>

<template>
  <button
    v-snc-ripple="config.ripple"
    type="button"
    :disabled="disabled"
    :aria-pressed="active ? 'true' : 'false'"
    :aria-invalid="invalid ? 'true' : undefined"
    :aria-label="ariaLabel"
    :aria-labelledby="ariaLabelledby"
    v-bind="pt('root', { class: rootClasses })"
    @click="onClick"
  >
    <span
      v-bind="
        pt('content', { class: ['snc-togglebutton-content', `snc-togglebutton-icon-${iconPos}`] })
      "
    >
      <slot :value="active">
        <slot name="icon" :value="active">
          <SncIcon
            v-if="currentIcon"
            :icon="currentIcon"
            v-bind="pt('icon', { class: 'snc-togglebutton-icon' })"
          />
        </slot>
        <span v-if="currentLabel" v-bind="pt('label', { class: 'snc-togglebutton-label' })">
          {{ currentLabel }}
        </span>
      </slot>
    </span>
  </button>
</template>
