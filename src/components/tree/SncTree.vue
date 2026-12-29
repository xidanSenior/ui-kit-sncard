<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { useSncLocale } from '../../config/plugin'
import { SncIcon, SncIconSearch, SncIconSpinner } from '../../icons'
import type { SncTreeNode } from '../../types'
import {
  filterTreeNodes,
  isNodeSelected,
  toggleCheckboxTreeNode,
  type SncTreeExpandedKeys,
  type SncTreeSelectionKeys
} from '../../utils/tree'
import SncTreeNodeItem from './SncTreeNodeItem.vue'
import type { SncTreePassThroughSections, SncTreeProps } from './types'

defineOptions({
  name: 'SncTree'
})

const props = withDefaults(defineProps<SncTreeProps>(), {
  value: () => [],
  filter: false,
  filterMode: 'lenient',
  filterBy: 'label',
  loading: false,
  metaKeySelection: false
})

const emit = defineEmits<{
  'update:selectionKeys': [keys: SncTreeSelectionKeys]
  'update:expandedKeys': [keys: SncTreeExpandedKeys]
  'node-select': [node: SncTreeNode]
  'node-unselect': [node: SncTreeNode]
  'node-expand': [node: SncTreeNode]
  'node-collapse': [node: SncTreeNode]
}>()

const locale = useSncLocale()

const filterValue = ref('')
const internalExpanded = ref<SncTreeExpandedKeys>({ ...(props.expandedKeys ?? {}) })
const internalSelection = ref<SncTreeSelectionKeys>({ ...(props.selectionKeys ?? {}) })

watch(
  () => props.expandedKeys,
  (next) => {
    if (next) internalExpanded.value = { ...next }
  }
)

watch(
  () => props.selectionKeys,
  (next) => {
    internalSelection.value = next ? { ...next } : {}
  }
)

const currentExpanded = computed(() => props.expandedKeys ?? internalExpanded.value)
const currentSelection = computed(() => props.selectionKeys ?? internalSelection.value)

const filteredNodes = computed(() =>
  props.filter && filterValue.value.trim()
    ? filterTreeNodes(props.value, filterValue.value, props.filterBy, props.filterMode)
    : props.value
)

const effectiveExpanded = computed<SncTreeExpandedKeys>(() => {
  if (!props.filter || !filterValue.value.trim()) {
    return currentExpanded.value
  }
  // При активной фильтрации раскрываем все родительские узлы найденных веток
  const autoExpanded: SncTreeExpandedKeys = { ...currentExpanded.value }
  const walk = (nodes: SncTreeNode[]): void => {
    for (const node of nodes) {
      if (node.children && node.children.length > 0) {
        autoExpanded[node.key] = true
        walk(node.children)
      }
    }
  }
  walk(filteredNodes.value)
  return autoExpanded
})

const resolvedEmptyMessage = computed(() => props.emptyMessage ?? locale.value.emptyMessage)

function onNodeToggle(node: SncTreeNode): void {
  const next: SncTreeExpandedKeys = { ...currentExpanded.value }
  const isExpanded = Boolean(next[node.key])
  if (isExpanded) {
    delete next[node.key]
    internalExpanded.value = next
    emit('update:expandedKeys', next)
    emit('node-collapse', node)
  } else {
    next[node.key] = true
    internalExpanded.value = next
    emit('update:expandedKeys', next)
    emit('node-expand', node)
  }
}

function onNodeClick(payload: { event: Event; node: SncTreeNode }): void {
  const { event, node } = payload
  if (!props.selectionMode || node.selectable === false) return

  if (props.selectionMode === 'checkbox') {
    const { keys, checked } = toggleCheckboxTreeNode(props.value, node, currentSelection.value)
    internalSelection.value = keys
    emit('update:selectionKeys', keys)
    if (checked) {
      emit('node-select', node)
    } else {
      emit('node-unselect', node)
    }
    return
  }

  const alreadySelected = isNodeSelected(node.key, currentSelection.value)

  if (props.selectionMode === 'single') {
    const next: SncTreeSelectionKeys = alreadySelected ? {} : { [node.key]: true }
    internalSelection.value = next
    emit('update:selectionKeys', next)
    if (alreadySelected) {
      emit('node-unselect', node)
    } else {
      emit('node-select', node)
    }
    return
  }

  // multiple
  const mouseEvt = event as MouseEvent
  const metaPressed = Boolean(mouseEvt.metaKey || mouseEvt.ctrlKey)
  const next: SncTreeSelectionKeys =
    props.metaKeySelection && !metaPressed ? {} : { ...currentSelection.value }

  if (alreadySelected) {
    delete next[node.key]
    internalSelection.value = next
    emit('update:selectionKeys', next)
    emit('node-unselect', node)
  } else {
    next[node.key] = true
    internalSelection.value = next
    emit('update:selectionKeys', next)
    emit('node-select', node)
  }
}

const { pt } = usePassThrough<SncTreePassThroughSections, SncTreeProps>('tree', {
  props,
  pt: () => props.pt,
  state: () => ({ loading: props.loading })
})
</script>

<template>
  <div v-bind="pt('root', { class: ['snc-tree', { 'snc-tree-loading': loading }] })">
    <div v-if="loading" v-bind="pt('mask', { class: 'snc-tree-mask' })">
      <slot name="loadingicon">
        <SncIcon
          :icon="SncIconSpinner"
          spin
          :size="28"
          v-bind="pt('loadingIcon', { class: 'snc-tree-loading-icon' })"
        />
      </slot>
    </div>

    <div v-if="$slots.header" v-bind="pt('header', { class: 'snc-tree-header' })">
      <slot name="header" />
    </div>

    <div v-if="filter" v-bind="pt('filter', { class: 'snc-tree-filter' })">
      <input
        v-model="filterValue"
        type="text"
        :placeholder="filterPlaceholder ?? locale.aria.searchLabel ?? 'Поиск...'"
        :aria-label="locale.aria.searchLabel ?? 'Поиск по списку'"
        v-bind="pt('filterInput', { class: 'snc-inputtext snc-tree-filter-input' })"
      />
      <span class="snc-tree-filter-icon">
        <SncIcon :icon="SncIconSearch" />
      </span>
    </div>

    <div v-bind="pt('wrapper', { class: 'snc-tree-wrapper' })">
      <ul
        v-if="filteredNodes.length > 0"
        role="tree"
        :aria-multiselectable="
          selectionMode === 'multiple' || selectionMode === 'checkbox' ? 'true' : undefined
        "
        :aria-label="ariaLabel"
        :aria-labelledby="ariaLabelledby"
        v-bind="pt('rootChildren', { class: 'snc-tree-root-children' })"
      >
        <SncTreeNodeItem
          v-for="node in filteredNodes"
          :key="node.key"
          :node="node"
          :level="0"
          :selection-mode="selectionMode"
          :selection-keys="currentSelection"
          :expanded-keys="effectiveExpanded"
          :pt-section="pt"
          @node-toggle="onNodeToggle"
          @node-click="onNodeClick"
        >
          <template v-if="$slots.default" #default="slotProps">
            <slot :node="slotProps.node" />
          </template>
          <template v-if="$slots.togglericon" #togglericon="slotProps">
            <slot name="togglericon" :node="slotProps.node" :expanded="slotProps.expanded" />
          </template>
        </SncTreeNodeItem>
      </ul>

      <div v-else v-bind="pt('emptyMessage', { class: 'snc-tree-empty-message' })">
        <slot name="empty">{{ resolvedEmptyMessage }}</slot>
      </div>
    </div>

    <div v-if="$slots.footer" v-bind="pt('footer', { class: 'snc-tree-footer' })">
      <slot name="footer" />
    </div>
  </div>
</template>
