<script setup lang="ts">
import { computed, inject, provide } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { SNC_ACCORDION_KEY, SNC_ACCORDION_PANEL_KEY } from '../accordion/context'
import type {
  SncAccordionPanelPassThroughSections,
  SncAccordionPanelProps
} from '../accordion/types'

defineOptions({
  name: 'SncAccordionPanel'
})

const props = withDefaults(defineProps<SncAccordionPanelProps>(), {
  disabled: false,
  as: 'div'
})

const accordion = inject(SNC_ACCORDION_KEY, null)

const active = computed(() => accordion?.isPanelActive(props.value) ?? false)
const headerId = computed(() => `${accordion?.baseId ?? 'snc-acc'}-header-${String(props.value)}`)
const contentId = computed(() => `${accordion?.baseId ?? 'snc-acc'}-content-${String(props.value)}`)

function toggle(event: Event): void {
  if (props.disabled) return
  accordion?.togglePanel(event, props.value)
}

provide(SNC_ACCORDION_PANEL_KEY, {
  value: computed(() => props.value),
  disabled: computed(() => props.disabled),
  active,
  headerId,
  contentId,
  toggle
})

const { pt } = usePassThrough<SncAccordionPanelPassThroughSections, SncAccordionPanelProps>(
  'accordionpanel',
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
    v-bind="
      pt('root', {
        class: [
          'snc-accordionpanel',
          { 'snc-accordionpanel-active': active, 'snc-disabled': disabled }
        ]
      })
    "
  >
    <slot :active="active" />
  </component>
</template>
