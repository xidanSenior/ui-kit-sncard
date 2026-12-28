<script setup lang="ts">
import { computed, inject } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { SNC_ACCORDION_KEY, SNC_ACCORDION_PANEL_KEY } from '../accordion/context'
import type {
  SncAccordionContentPassThroughSections,
  SncAccordionContentProps
} from '../accordion/types'

defineOptions({
  name: 'SncAccordionContent'
})

const props = withDefaults(defineProps<SncAccordionContentProps>(), {
  as: 'div'
})

const accordion = inject(SNC_ACCORDION_KEY, null)
const panel = inject(SNC_ACCORDION_PANEL_KEY, null)

const active = computed(() => panel?.active.value ?? false)
const isLazy = computed(() => accordion?.lazy.value ?? false)

const { pt } = usePassThrough<SncAccordionContentPassThroughSections, SncAccordionContentProps>(
  'accordioncontent',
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
    :id="panel?.contentId.value"
    role="region"
    :aria-labelledby="panel?.headerId.value"
    :aria-hidden="active ? undefined : 'true'"
    v-bind="
      pt('root', {
        class: ['snc-accordioncontent', { 'snc-accordioncontent-active': active }]
      })
    "
  >
    <div class="snc-accordioncontent-wrapper">
      <div
        v-if="!isLazy || active"
        v-bind="pt('content', { class: 'snc-accordioncontent-content' })"
      >
        <slot :active="active" />
      </div>
    </div>
  </component>
</template>
