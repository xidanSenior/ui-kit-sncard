<script setup lang="ts">
import { computed, useSlots } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { useSncUI } from '../../config/plugin'
import { vSncRipple } from '../../directives/ripple'
import { SncIcon, SncIconSpinner } from '../../icons'
import SncBadge from '../badge/SncBadge.vue'
import type { SncButtonPassThroughSections, SncButtonProps } from './types'

defineOptions({
  name: 'SncButton'
})

const props = withDefaults(defineProps<SncButtonProps>(), {
  iconPos: 'left',
  outlined: false,
  text: false,
  link: false,
  rounded: false,
  raised: false,
  plain: false,
  loading: false,
  fluid: false,
  disabled: false,
  as: 'button',
  type: 'button'
})

const slots = useSlots()
const config = useSncUI()

const isDisabled = computed(() => props.disabled || props.loading)
const isOutlined = computed(() => props.outlined || props.variant === 'outlined')
const isText = computed(() => props.text || props.variant === 'text')
const isLink = computed(() => props.link || props.variant === 'link')
const hasIcon = computed(() => Boolean(props.icon || props.loading || slots.icon))
const hasLabel = computed(() => Boolean(props.label || slots.default))
const isIconOnly = computed(() => hasIcon.value && !hasLabel.value && props.badge === undefined)
const isVertical = computed(() => props.iconPos === 'top' || props.iconPos === 'bottom')

const { pt } = usePassThrough<SncButtonPassThroughSections, SncButtonProps>('button', {
  props,
  pt: () => props.pt
})

const rootClasses = computed(() => [
  'snc-button',
  props.severity ? `snc-button-${props.severity}` : undefined,
  {
    'snc-button-outlined': isOutlined.value,
    'snc-button-text': isText.value,
    'snc-button-link': isLink.value,
    'snc-button-plain': props.plain,
    'snc-button-rounded': props.rounded,
    'snc-button-raised': props.raised,
    'snc-button-fluid': props.fluid,
    'snc-button-sm': props.size === 'small',
    'snc-button-lg': props.size === 'large',
    'snc-button-icon-only': isIconOnly.value,
    'snc-button-vertical': isVertical.value,
    'snc-button-loading': props.loading,
    'snc-button-disabled': isDisabled.value
  }
])

const iconClasses = computed(() => ['snc-button-icon', `snc-button-icon-${props.iconPos}`])

function onRootClick(event: MouseEvent): void {
  if (props.as !== 'button' && isDisabled.value) {
    event.preventDefault()
    event.stopImmediatePropagation()
  }
}
</script>

<template>
  <component
    :is="as"
    v-snc-ripple="config.ripple"
    :type="as === 'button' ? type : undefined"
    :disabled="as === 'button' ? isDisabled : undefined"
    :tabindex="as !== 'button' && isDisabled ? -1 : undefined"
    :aria-disabled="as !== 'button' && isDisabled ? 'true' : undefined"
    :aria-busy="loading ? 'true' : undefined"
    v-bind="pt('root', { class: rootClasses })"
    @click="onRootClick"
  >
    <slot>
      <template v-if="loading">
        <slot name="loadingicon">
          <SncIcon
            :icon="loadingIcon ?? SncIconSpinner"
            spin
            v-bind="pt('loadingIcon', { class: iconClasses })"
          />
        </slot>
      </template>

      <template v-else-if="icon || $slots.icon">
        <span v-bind="pt('icon', { class: iconClasses })">
          <slot name="icon">
            <SncIcon v-if="icon" :icon="icon" />
          </slot>
        </span>
      </template>

      <span v-if="label !== undefined" v-bind="pt('label', { class: 'snc-button-label' })">
        {{ label }}
      </span>
      <span
        v-else-if="isIconOnly"
        v-bind="pt('label', { class: 'snc-button-label' })"
        aria-hidden="true"
        >&nbsp;</span
      >

      <SncBadge
        v-if="badge !== undefined"
        :value="badge"
        :severity="badgeSeverity"
        size="small"
        v-bind="pt('badge')"
      />
    </slot>
  </component>
</template>
