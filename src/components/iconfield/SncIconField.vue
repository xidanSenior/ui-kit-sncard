<script setup lang="ts">
import { Comment, computed, Fragment, useSlots, type VNode } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncIconFieldPassThroughSections, SncIconFieldProps } from './types'

defineOptions({
  name: 'SncIconField'
})

const props = defineProps<SncIconFieldProps>()
const slots = useSlots()

function flattenVNodes(nodes: VNode[]): VNode[] {
  const result: VNode[] = []
  for (const node of nodes) {
    if (node.type === Comment) continue
    if (node.type === Fragment && Array.isArray(node.children)) {
      result.push(...flattenVNodes(node.children as VNode[]))
    } else {
      result.push(node)
    }
  }
  return result
}

function isInputIconVNode(node: VNode | undefined): boolean {
  if (!node || typeof node.type !== 'object' || node.type === null) return false
  return (node.type as { name?: string }).name === 'SncInputIcon'
}

const iconPositions = computed(() => {
  const children = flattenVNodes(slots.default?.() ?? [])
  return {
    left: children.length > 1 && isInputIconVNode(children[0]),
    right: children.length > 1 && isInputIconVNode(children[children.length - 1])
  }
})

const { pt } = usePassThrough<SncIconFieldPassThroughSections, SncIconFieldProps>('iconfield', {
  props,
  pt: () => props.pt
})

const rootClasses = computed(() => [
  'snc-iconfield',
  {
    'snc-iconfield-left': iconPositions.value.left,
    'snc-iconfield-right': iconPositions.value.right
  }
])
</script>

<template>
  <div v-bind="pt('root', { class: rootClasses })">
    <slot />
  </div>
</template>
