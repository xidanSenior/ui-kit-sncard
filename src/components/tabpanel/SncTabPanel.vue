<script setup lang="ts">
import { computed, inject, ref, watch } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { SNC_TABS_KEY } from '../tabs/context'
import type { SncTabPanelPassThroughSections, SncTabPanelProps } from '../tabs/types'

defineOptions({
  name: 'SncTabPanel'
})

const props = withDefaults(defineProps<SncTabPanelProps>(), {
  as: 'div'
})

const tabs = inject(SNC_TABS_KEY, null)

const active = computed(() => tabs?.isTabActive(props.value) ?? false)
const isLazy = computed(() => tabs?.lazy.value ?? false)
const isKeepAlive = computed(() => tabs?.keepAlive.value ?? false)
const hasBeenActive = ref(active.value)

watch(active, (val) => {
  if (val) {
    hasBeenActive.value = true
  }
})

const shouldRender = computed(
  () => !isLazy.value || active.value || (isKeepAlive.value && hasBeenActive.value)
)

const tabId = computed(() => tabs?.getTabId(props.value))
const panelId = computed(() => tabs?.getPanelId(props.value))

const { pt } = usePassThrough<SncTabPanelPassThroughSections, SncTabPanelProps>('tabpanel', {
  props,
  pt: () => props.pt,
  state: () => ({ active: active.value })
})
</script>

<template>
  <component
    :is="as"
    v-if="shouldRender"
    v-show="active"
    :id="panelId"
    role="tabpanel"
    :aria-labelledby="tabId"
    v-bind="pt('root', { class: 'snc-tabpanel' })"
  >
    <slot :active="active" />
  </component>
</template>
