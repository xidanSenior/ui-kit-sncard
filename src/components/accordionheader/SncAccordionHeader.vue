<script setup lang="ts">
import { computed, inject } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { SncIcon, SncIconChevronDown } from '../../icons'
import { SNC_ACCORDION_KEY, SNC_ACCORDION_PANEL_KEY } from '../accordion/context'
import type {
  SncAccordionHeaderPassThroughSections,
  SncAccordionHeaderProps
} from '../accordion/types'

defineOptions({
  name: 'SncAccordionHeader'
})

const props = withDefaults(defineProps<SncAccordionHeaderProps>(), {
  as: 'button'
})

const accordion = inject(SNC_ACCORDION_KEY, null)
const panel = inject(SNC_ACCORDION_PANEL_KEY, null)

const active = computed(() => panel?.active.value ?? false)
const disabled = computed(() => panel?.disabled.value ?? false)

const hasCustomIcons = computed(
  () => Boolean(accordion?.expandIcon.value) || Boolean(accordion?.collapseIcon.value)
)

const resolvedIcon = computed(() => {
  if (active.value) {
    return accordion?.collapseIcon.value ?? accordion?.expandIcon.value ?? SncIconChevronDown
  }
  return accordion?.expandIcon.value ?? SncIconChevronDown
})

function onClick(event: Event): void {
  panel?.toggle(event)
}

function onKeydown(event: KeyboardEvent): void {
  const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End']
  if (!keys.includes(event.key)) return

  const target = event.currentTarget as HTMLElement | null
  const container = target?.closest('.snc-accordion')
  if (!container) return

  const headers = Array.from(
    container.querySelectorAll<HTMLElement>(
      ':scope > .snc-accordionpanel > .snc-accordionheader:not(:disabled):not([aria-disabled="true"])'
    )
  )
  if (headers.length === 0) return

  const currentIdx = target ? headers.indexOf(target) : -1
  let nextIdx = currentIdx
  if (event.key === 'ArrowDown') {
    nextIdx = currentIdx === -1 ? 0 : (currentIdx + 1) % headers.length
  } else if (event.key === 'ArrowUp') {
    nextIdx =
      currentIdx === -1 ? headers.length - 1 : (currentIdx - 1 + headers.length) % headers.length
  } else if (event.key === 'Home') {
    nextIdx = 0
  } else if (event.key === 'End') {
    nextIdx = headers.length - 1
  }

  const nextEl = headers[nextIdx]
  if (nextEl) {
    event.preventDefault()
    nextEl.focus()
  }
}

const { pt } = usePassThrough<SncAccordionHeaderPassThroughSections, SncAccordionHeaderProps>(
  'accordionheader',
  {
    props,
    pt: () => props.pt,
    state: () => ({ active: active.value })
  }
)
</script>

<template>
  <component
    :is="as"
    :id="panel?.headerId.value"
    :type="as === 'button' ? 'button' : undefined"
    :disabled="as === 'button' && disabled ? true : undefined"
    :aria-expanded="active ? 'true' : 'false'"
    :aria-controls="panel?.contentId.value"
    :aria-disabled="disabled ? 'true' : undefined"
    v-bind="pt('root', { class: 'snc-accordionheader' })"
    @click="onClick"
    @keydown="onKeydown"
  >
    <slot :active="active" />
    <span
      v-bind="
        pt('toggleIcon', {
          class: [
            'snc-accordionheader-toggle-icon',
            { 'snc-accordionheader-toggle-icon-rotatable': !hasCustomIcons }
          ]
        })
      "
    >
      <slot name="toggleicon" :active="active">
        <SncIcon :icon="resolvedIcon" />
      </slot>
    </span>
  </component>
</template>
