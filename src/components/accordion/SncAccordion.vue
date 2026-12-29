<script setup lang="ts">
import { computed, provide, ref, watch } from 'vue'
import { useId } from '../../composables/useId'
import { usePassThrough } from '../../composables/usePassThrough'
import { SNC_ACCORDION_KEY } from './context'
import type {
  SncAccordionModelValue,
  SncAccordionPassThroughSections,
  SncAccordionProps,
  SncAccordionTabEvent,
  SncAccordionValue
} from './types'

defineOptions({
  name: 'SncAccordion'
})

const props = withDefaults(defineProps<SncAccordionProps>(), {
  multiple: false,
  lazy: false,
  keepAlive: false
})

const emit = defineEmits<{
  'update:value': [value: SncAccordionModelValue]
  'tab-open': [event: SncAccordionTabEvent]
  'tab-close': [event: SncAccordionTabEvent]
}>()

const baseId = useId(undefined, 'snc-accordion')
const internalValue = ref<SncAccordionModelValue>(props.value ?? (props.multiple ? [] : null))
let autoCounter = 0

watch(
  () => props.value,
  (next) => {
    internalValue.value = next
  }
)

const currentValue = computed(() => (props.value !== undefined ? props.value : internalValue.value))

function isPanelActive(val: SncAccordionValue): boolean {
  const cur = currentValue.value
  if (props.multiple) {
    return Array.isArray(cur) && cur.includes(val)
  }
  return cur === val
}

function togglePanel(event: Event, val: SncAccordionValue): void {
  const active = isPanelActive(val)
  let next: SncAccordionModelValue

  if (props.multiple) {
    const arr = Array.isArray(currentValue.value) ? [...currentValue.value] : []
    next = active ? arr.filter((item) => item !== val) : [...arr, val]
  } else {
    next = active ? null : val
  }

  internalValue.value = next
  emit('update:value', next)
  if (active) {
    emit('tab-close', { originalEvent: event, index: val })
  } else {
    emit('tab-open', { originalEvent: event, index: val })
  }
}

function nextAutoValue(): number {
  return autoCounter++
}

provide(SNC_ACCORDION_KEY, {
  multiple: computed(() => props.multiple),
  lazy: computed(() => props.lazy),
  keepAlive: computed(() => props.keepAlive),
  expandIcon: computed(() => props.expandIcon),
  collapseIcon: computed(() => props.collapseIcon),
  baseId,
  isPanelActive,
  togglePanel,
  nextAutoValue
})

const { pt } = usePassThrough<SncAccordionPassThroughSections, SncAccordionProps>('accordion', {
  props,
  pt: () => props.pt,
  state: () => ({ value: currentValue.value })
})
</script>

<template>
  <div v-bind="pt('root', { class: 'snc-accordion' })">
    <slot />
  </div>
</template>
