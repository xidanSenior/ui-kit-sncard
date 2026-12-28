<script setup lang="ts">
import { computed } from 'vue'
import {
  SncIcon,
  SncIconCheck,
  SncIconChevronDown,
  SncIconChevronRight,
  SncIconMinus
} from '../../icons'
import type { SncTreeNode } from '../../types'
import {
  isNodePartialSelected,
  isNodeSelected,
  type SncTreeExpandedKeys,
  type SncTreeSelectionKeys
} from '../../utils/tree'
import type { SncTreeSelectionMode } from './types'

defineOptions({
  name: 'SncTreeNodeItem'
})

const props = defineProps<{
  node: SncTreeNode
  level: number
  selectionMode?: SncTreeSelectionMode
  selectionKeys?: SncTreeSelectionKeys | null
  expandedKeys: SncTreeExpandedKeys
  ptSection: (
    section:
      | 'node'
      | 'nodeContent'
      | 'nodeToggleButton'
      | 'nodeCheckbox'
      | 'nodeIcon'
      | 'nodeLabel'
      | 'nodeChildren',
    attrs?: Record<string, unknown>,
    context?: Record<string, unknown>
  ) => Record<string, unknown>
}>()

const emit = defineEmits<{
  'node-toggle': [node: SncTreeNode]
  'node-click': [payload: { event: Event; node: SncTreeNode }]
}>()

defineSlots<{
  default?: (props: { node: SncTreeNode }) => unknown
  togglericon?: (props: { node: SncTreeNode; expanded: boolean }) => unknown
}>()

const hasChildren = computed(() => Boolean(props.node.children && props.node.children.length > 0))
const isLeaf = computed(() =>
  props.node.leaf !== undefined ? props.node.leaf : !hasChildren.value
)
const expanded = computed(() => Boolean(props.expandedKeys[props.node.key]))
const selected = computed(() => isNodeSelected(props.node.key, props.selectionKeys))
const partialSelected = computed(() => isNodePartialSelected(props.node.key, props.selectionKeys))
const isSelectable = computed(() => Boolean(props.selectionMode) && props.node.selectable !== false)

function onToggleClick(event: Event): void {
  event.stopPropagation()
  if (!isLeaf.value) {
    emit('node-toggle', props.node)
  }
}

function onRowClick(event: Event): void {
  if (!isSelectable.value) return
  emit('node-click', { event, node: props.node })
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'ArrowRight' && !isLeaf.value && !expanded.value) {
    event.preventDefault()
    emit('node-toggle', props.node)
  } else if (event.key === 'ArrowLeft' && !isLeaf.value && expanded.value) {
    event.preventDefault()
    emit('node-toggle', props.node)
  } else if ((event.key === 'Enter' || event.key === ' ') && isSelectable.value) {
    event.preventDefault()
    emit('node-click', { event, node: props.node })
  }
}
</script>

<template>
  <li
    role="treeitem"
    :aria-expanded="!isLeaf ? expanded : undefined"
    :aria-selected="selectionMode ? (selected ? 'true' : 'false') : undefined"
    :aria-level="level + 1"
    v-bind="
      ptSection(
        'node',
        {
          class: ['snc-tree-node', node.styleClass, { 'snc-tree-node-leaf': isLeaf }],
          style: node.style
        },
        { node, expanded, selected }
      )
    "
  >
    <div
      :tabindex="0"
      v-bind="
        ptSection(
          'nodeContent',
          {
            class: [
              'snc-tree-node-content',
              {
                'snc-tree-node-selectable': isSelectable,
                'snc-tree-node-selected': selected && selectionMode !== 'checkbox'
              }
            ]
          },
          { node, expanded, selected }
        )
      "
      @click="onRowClick"
      @keydown="onKeydown"
    >
      <button
        type="button"
        tabindex="-1"
        :disabled="isLeaf"
        :aria-hidden="isLeaf ? 'true' : undefined"
        v-bind="
          ptSection(
            'nodeToggleButton',
            {
              class: ['snc-tree-node-toggle-button', { 'snc-tree-node-toggle-hidden': isLeaf }]
            },
            { node, expanded }
          )
        "
        @click="onToggleClick"
      >
        <slot name="togglericon" :node="node" :expanded="expanded">
          <SncIcon :icon="expanded ? SncIconChevronDown : SncIconChevronRight" />
        </slot>
      </button>

      <span
        v-if="selectionMode === 'checkbox'"
        role="checkbox"
        :aria-checked="partialSelected ? 'mixed' : selected ? 'true' : 'false'"
        v-bind="
          ptSection(
            'nodeCheckbox',
            {
              class: [
                'snc-tree-node-checkbox',
                {
                  'snc-tree-node-checkbox-checked': selected || partialSelected,
                  'snc-disabled': node.selectable === false
                }
              ]
            },
            { node, selected, partialSelected }
          )
        "
      >
        <SncIcon v-if="selected" :icon="SncIconCheck" :size="12" :stroke-width="3" />
        <SncIcon v-else-if="partialSelected" :icon="SncIconMinus" :size="12" :stroke-width="3" />
      </span>

      <SncIcon
        v-if="node.icon"
        :icon="node.icon"
        v-bind="ptSection('nodeIcon', { class: 'snc-tree-node-icon' }, { node })"
      />

      <span v-bind="ptSection('nodeLabel', { class: 'snc-tree-node-label' }, { node })">
        <slot :node="node">{{ node.label }}</slot>
      </span>
    </div>

    <ul
      v-if="hasChildren && expanded"
      role="group"
      v-bind="ptSection('nodeChildren', { class: 'snc-tree-node-children' }, { node })"
    >
      <SncTreeNodeItem
        v-for="child in node.children"
        :key="child.key"
        :node="child"
        :level="level + 1"
        :selection-mode="selectionMode"
        :selection-keys="selectionKeys"
        :expanded-keys="expandedKeys"
        :pt-section="ptSection"
        @node-toggle="emit('node-toggle', $event)"
        @node-click="emit('node-click', $event)"
      >
        <template v-if="$slots.default" #default="slotProps">
          <slot :node="slotProps.node" />
        </template>
        <template v-if="$slots.togglericon" #togglericon="slotProps">
          <slot name="togglericon" :node="slotProps.node" :expanded="slotProps.expanded" />
        </template>
      </SncTreeNodeItem>
    </ul>
  </li>
</template>
