<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useClickOutside } from '../../composables/useClickOutside'
import { useEscapeStack } from '../../composables/useEscapeStack'
import { useId } from '../../composables/useId'
import { useOverlayPosition } from '../../composables/useOverlayPosition'
import { usePassThrough } from '../../composables/usePassThrough'
import { useZIndex } from '../../composables/useZIndex'
import { useSncLocale } from '../../config/plugin'
import { SncIcon, SncIconChevronDown, SncIconClose } from '../../icons'
import type { SncTreeNode } from '../../types'
import {
  findSelectedNodes,
  toggleCheckboxTreeNode,
  type SncTreeExpandedKeys,
  type SncTreeSelectionKeys
} from '../../utils/tree'
import SncTree from '../tree/SncTree.vue'
import type { SncTreeSelectPassThroughSections, SncTreeSelectProps } from './types'

defineOptions({
  name: 'SncTreeSelect'
})

const props = withDefaults(defineProps<SncTreeSelectProps>(), {
  options: () => [],
  selectionMode: 'single',
  display: 'comma',
  showClear: false,
  filter: false,
  filterMode: 'lenient',
  filterBy: 'label',
  scrollHeight: '16rem',
  appendTo: 'body',
  variant: 'outlined',
  invalid: false,
  disabled: false,
  fluid: false
})

const emit = defineEmits<{
  'update:modelValue': [value: SncTreeSelectionKeys | null]
  change: [value: SncTreeSelectionKeys | null]
  show: []
  hide: []
  'node-select': [node: SncTreeNode]
  'node-unselect': [node: SncTreeNode]
  'node-expand': [node: SncTreeNode]
  'node-collapse': [node: SncTreeNode]
}>()

const locale = useSncLocale()
const labelId = useId(undefined, 'snc-treeselect')

const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const overlayRef = ref<HTMLElement | null>(null)
const overlayVisible = ref(false)
const focused = ref(false)
const overlayMinWidth = ref<string | undefined>(undefined)
const expandedKeys = ref<SncTreeExpandedKeys>({})

const { zIndex, allocate: allocateZIndex, release: releaseZIndex } = useZIndex('overlay')

const { floatingStyles, update: updatePosition } = useOverlayPosition(rootRef, overlayRef, {
  placement: 'bottom-start',
  offset: 4,
  enabled: overlayVisible
})

useClickOutside(
  overlayRef,
  () => {
    hide()
  },
  { ignore: [rootRef], enabled: overlayVisible }
)

useEscapeStack(overlayVisible, (event) => {
  event.preventDefault()
  hide(true)
})

const teleportTarget = computed(() => (props.appendTo === 'self' ? 'body' : props.appendTo))
const teleportDisabled = computed(() => props.appendTo === 'self')

const selectedNodes = computed(() => findSelectedNodes(props.options, props.modelValue))
const isFilled = computed(() => selectedNodes.value.length > 0)
const commaLabel = computed(() => selectedNodes.value.map((n) => n.label ?? n.key).join(', '))

function show(): void {
  if (props.disabled || overlayVisible.value) return
  allocateZIndex()
  if (rootRef.value) {
    overlayMinWidth.value = `${rootRef.value.offsetWidth}px`
  }
  overlayVisible.value = true
  emit('show')
  void nextTick(updatePosition)
}

function hide(restoreFocus = false): void {
  if (!overlayVisible.value) return
  overlayVisible.value = false
  releaseZIndex()
  emit('hide')
  if (restoreFocus) {
    triggerRef.value?.focus({ preventScroll: true })
  }
}

function toggle(): void {
  if (overlayVisible.value) hide(true)
  else show()
}

function onSelectionUpdate(keys: SncTreeSelectionKeys): void {
  const next = Object.keys(keys).length > 0 ? keys : null
  emit('update:modelValue', next)
  emit('change', next)
  if (props.selectionMode === 'single' && next) {
    hide(true)
  }
}

function removeChip(event: Event, node: SncTreeNode): void {
  event.stopPropagation()
  if (props.disabled) return
  if (props.selectionMode === 'checkbox') {
    const { keys } = toggleCheckboxTreeNode(props.options, node, props.modelValue)
    onSelectionUpdate(keys)
  } else {
    const next: SncTreeSelectionKeys = { ...(props.modelValue ?? {}) }
    delete next[node.key]
    onSelectionUpdate(next)
  }
  emit('node-unselect', node)
}

function clearSelection(event: Event): void {
  event.stopPropagation()
  emit('update:modelValue', null)
  emit('change', null)
}

function onTriggerKeydown(event: KeyboardEvent): void {
  if (props.disabled) return
  if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
    event.preventDefault()
    if (!overlayVisible.value) show()
  }
}

const { pt } = usePassThrough<SncTreeSelectPassThroughSections, SncTreeSelectProps>('treeselect', {
  props,
  pt: () => props.pt,
  state: () => ({ focused: focused.value, overlayVisible: overlayVisible.value })
})

const rootClasses = computed(() => [
  'snc-treeselect',
  'snc-inputwrapper',
  {
    'snc-treeselect-open': overlayVisible.value,
    'snc-treeselect-has-clear': props.showClear,
    'snc-treeselect-sm': props.size === 'small',
    'snc-treeselect-lg': props.size === 'large',
    'snc-variant-filled': props.variant === 'filled',
    'snc-inputwrapper-filled': isFilled.value,
    'snc-inputwrapper-focus': focused.value || overlayVisible.value,
    'snc-invalid': props.invalid,
    'snc-disabled': props.disabled,
    'snc-treeselect-fluid': props.fluid,
    'snc-fluid': props.fluid
  }
])

defineExpose({ show, hide })
</script>

<template>
  <div ref="rootRef" v-bind="pt('root', { class: rootClasses })" @click="toggle">
    <div
      :id="labelId"
      ref="triggerRef"
      role="combobox"
      :tabindex="disabled ? -1 : 0"
      :aria-expanded="overlayVisible"
      aria-haspopup="tree"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :aria-disabled="disabled ? 'true' : undefined"
      :aria-invalid="invalid ? 'true' : undefined"
      v-bind="pt('labelContainer', { class: 'snc-treeselect-label-container' })"
      @keydown="onTriggerKeydown"
      @focus="focused = true"
      @blur="focused = false"
    >
      <div
        v-bind="
          pt('label', {
            class: [
              'snc-treeselect-label',
              {
                'snc-placeholder': !isFilled,
                'snc-treeselect-label-chips': display === 'chip' && isFilled
              }
            ]
          })
        "
      >
        <slot name="value" :value="selectedNodes" :placeholder="placeholder">
          <template v-if="isFilled && display === 'chip'">
            <span
              v-for="node in selectedNodes"
              :key="node.key"
              v-bind="pt('chip', { class: 'snc-treeselect-chip' })"
            >
              <span>{{ node.label ?? node.key }}</span>
              <button
                v-if="!disabled"
                type="button"
                class="snc-treeselect-chip-remove"
                :aria-label="`${locale.aria.removeLabel ?? 'Удалить'} ${node.label ?? node.key}`"
                @click="removeChip($event, node)"
              >
                <SncIcon :icon="SncIconClose" :size="12" />
              </button>
            </span>
          </template>
          <template v-else-if="isFilled">
            {{ commaLabel }}
          </template>
          <template v-else>
            {{ placeholder ?? '\u00A0' }}
          </template>
        </slot>
      </div>
    </div>

    <button
      v-if="showClear && isFilled && !disabled"
      type="button"
      class="snc-treeselect-clear-button"
      :aria-label="locale.clear"
      @click="clearSelection"
    >
      <slot name="clearicon">
        <SncIcon
          :icon="SncIconClose"
          v-bind="pt('clearIcon', { class: 'snc-treeselect-clear-icon' })"
        />
      </slot>
    </button>

    <div v-bind="pt('dropdown', { class: 'snc-treeselect-dropdown' })">
      <slot name="dropdownicon">
        <SncIcon
          :icon="SncIconChevronDown"
          v-bind="pt('dropdownIcon', { class: 'snc-treeselect-dropdown-icon' })"
        />
      </slot>
    </div>

    <Teleport :to="teleportTarget" :disabled="teleportDisabled">
      <Transition name="snc-popover">
        <div
          v-if="overlayVisible"
          ref="overlayRef"
          v-bind="
            pt('overlay', {
              class: 'snc-treeselect-overlay',
              style: { ...floatingStyles, minWidth: overlayMinWidth, zIndex }
            })
          "
          @click.stop
        >
          <slot name="header" :value="modelValue" :options="options" />

          <div class="snc-treeselect-tree-container" :style="{ maxHeight: scrollHeight }">
            <SncTree
              :value="options"
              :selection-mode="selectionMode"
              :selection-keys="modelValue ?? {}"
              :expanded-keys="expandedKeys"
              :filter="filter"
              :filter-mode="filterMode"
              :filter-by="filterBy"
              :filter-placeholder="filterPlaceholder"
              :empty-message="emptyMessage"
              v-bind="pt('tree')"
              @update:selection-keys="onSelectionUpdate"
              @update:expanded-keys="expandedKeys = $event"
              @node-select="emit('node-select', $event)"
              @node-unselect="emit('node-unselect', $event)"
              @node-expand="emit('node-expand', $event)"
              @node-collapse="emit('node-collapse', $event)"
            >
              <template v-if="$slots.empty" #empty>
                <slot name="empty" />
              </template>
            </SncTree>
          </div>

          <slot name="footer" :value="modelValue" :options="options" />
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
