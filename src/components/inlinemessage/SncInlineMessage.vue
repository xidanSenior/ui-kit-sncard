<script setup lang="ts">
import { computed } from 'vue'
import { mergePassThroughAttrs, resolvePassThroughSection } from '../../composables/usePassThrough'
import { useSncUI } from '../../config/plugin'
import {
  SncIconAlertCircle,
  SncIconAlertTriangle,
  SncIconCheckCircle,
  SncIconInfo
} from '../../icons'
import type { SncPassThrough, SncPassThroughContext } from '../../types'
import SncMessage from '../message/SncMessage.vue'
import type { SncMessagePassThroughSections, SncMessageProps } from '../message/types'

defineOptions({
  name: 'SncInlineMessage'
})

const props = withDefaults(defineProps<SncMessageProps>(), {
  severity: 'danger',
  size: 'small',
  closable: false
})

const emit = defineEmits<{
  close: [event: Event]
  'life-end': []
}>()

const config = useSncUI()

const mergedPt = computed<SncPassThrough<SncMessagePassThroughSections, SncMessageProps> | undefined>(() => {
  const inlineGlobalPt = config.pt.inlinemessage as
    | SncPassThrough<SncMessagePassThroughSections, SncMessageProps>
    | undefined
  if (!inlineGlobalPt) return props.pt
  const result: SncPassThrough<SncMessagePassThroughSections, SncMessageProps> = {
    ...(props.pt ?? {})
  }
  const sections = new Set<SncMessagePassThroughSections>([
    ...(Object.keys(inlineGlobalPt) as SncMessagePassThroughSections[]),
    ...(Object.keys(props.pt ?? {}) as SncMessagePassThroughSections[])
  ])
  for (const section of sections) {
    const gSection = inlineGlobalPt[section]
    const lSection = props.pt?.[section]
    result[section] = (ctx: SncPassThroughContext<SncMessageProps, Record<string, unknown>>) =>
      mergePassThroughAttrs(
        resolvePassThroughSection(gSection, ctx),
        resolvePassThroughSection(lSection, ctx)
      )
  }
  return result
})

const defaultIcon = computed(() => {
  if (props.icon) return props.icon
  switch (props.severity) {
    case 'success':
      return SncIconCheckCircle
    case 'warn':
      return SncIconAlertTriangle
    case 'danger':
      return SncIconAlertCircle
    case 'info':
      return SncIconInfo
    default:
      return undefined
  }
})
</script>

<template>
  <SncMessage
    v-bind="props"
    :pt="mergedPt"
    :icon="defaultIcon"
    class="snc-inline-message"
    @close="emit('close', $event)"
    @life-end="emit('life-end')"
  >
    <template v-if="$slots.icon" #icon>
      <slot name="icon" />
    </template>
    <slot />
    <template v-if="$slots.closeicon" #closeicon>
      <slot name="closeicon" />
    </template>
  </SncMessage>
</template>
