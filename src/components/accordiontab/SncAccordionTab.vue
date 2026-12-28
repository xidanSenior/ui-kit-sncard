<script setup lang="ts">
import { computed, inject } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import SncAccordionContent from '../accordioncontent/SncAccordionContent.vue'
import SncAccordionHeader from '../accordionheader/SncAccordionHeader.vue'
import SncAccordionPanel from '../accordionpanel/SncAccordionPanel.vue'
import { SNC_ACCORDION_KEY } from '../accordion/context'
import type { SncAccordionTabPassThroughSections, SncAccordionTabProps } from '../accordion/types'

defineOptions({
  name: 'SncAccordionTab'
})

const props = withDefaults(defineProps<SncAccordionTabProps>(), {
  disabled: false
})

const accordion = inject(SNC_ACCORDION_KEY, null)
const fallbackValue = accordion ? accordion.nextAutoValue() : 0
const resolvedValue = computed(() => props.value ?? fallbackValue)

const { pt } = usePassThrough<SncAccordionTabPassThroughSections, SncAccordionTabProps>(
  'accordiontab',
  {
    props,
    pt: () => props.pt
  }
)
</script>

<template>
  <SncAccordionPanel :value="resolvedValue" :disabled="disabled" :pt="{ root: pt('root') }">
    <SncAccordionHeader :pt="{ root: pt('header') }">
      <slot name="header">{{ header }}</slot>
    </SncAccordionHeader>
    <SncAccordionContent :pt="{ content: pt('content') }">
      <slot />
    </SncAccordionContent>
  </SncAccordionPanel>
</template>
