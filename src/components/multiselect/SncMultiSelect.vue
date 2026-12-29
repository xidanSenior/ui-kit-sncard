<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useClickOutside } from '../../composables/useClickOutside'
import { useEscapeStack } from '../../composables/useEscapeStack'
import { useId } from '../../composables/useId'
import { useOverlayPosition } from '../../composables/useOverlayPosition'
import { usePassThrough } from '../../composables/usePassThrough'
import { useZIndex } from '../../composables/useZIndex'
import { useSncLocale } from '../../config/plugin'
import {
  SncIcon,
  SncIconChevronDown,
  SncIconClose,
  SncIconCloseCircle,
  SncIconSearch,
  SncIconSpinner
} from '../../icons'
import { FilterMatchMode } from '../../types/common'
import {
  equalsValue,
  flattenOptions,
  getOptionLabel,
  getOptionValue,
  type FlatOptionEntry
} from '../../utils/options'
import SncCheckbox from '../checkbox/SncCheckbox.vue'
import type {
  SncMultiSelectAllChangeEvent,
  SncMultiSelectChangeEvent,
  SncMultiSelectFilterEvent,
  SncMultiSelectPassThroughSections,
  SncMultiSelectProps
} from './types'

defineOptions({
  name: 'SncMultiSelect'
})

const props = withDefaults(defineProps<SncMultiSelectProps>(), {
  options: () => [],
  display: 'comma',
  selectAll: null,
  showToggleAll: true,
  filter: false,
  filterMatchMode: FilterMatchMode.CONTAINS,
  showClear: false,
  loading: false,
  scrollHeight: '14rem',
  appendTo: 'body',
  variant: 'outlined',
  invalid: false,
  disabled: false,
  fluid: false
})

const emit = defineEmits<{
  'update:modelValue': [value: unknown[]]
  change: [event: SncMultiSelectChangeEvent]
  'selectall-change': [event: SncMultiSelectAllChangeEvent]
  show: []
  hide: []
  filter: [event: SncMultiSelectFilterEvent]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

const locale = useSncLocale()
const listId = useId(undefined, 'snc-multiselect-list')

const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const overlayRef = ref<HTMLElement | null>(null)
const filterInputRef = ref<HTMLInputElement | null>(null)

const overlayVisible = ref(false)
const focused = ref(false)
const filterValue = ref('')
const focusedOptionIndex = ref(-1)
const overlayMinWidth = ref<string | undefined>(undefined)

const { zIndex, allocate: allocateZIndex, release: releaseZIndex } = useZIndex('overlay')

const { floatingStyles, update: updatePosition } = useOverlayPosition(rootRef, overlayRef, {
  placement: 'bottom-start',
  offset: 4,
  enabled: overlayVisible
})

useClickOutside(
  overlayRef,
  () => {
    hide(false)
  },
  { ignore: [rootRef], enabled: overlayVisible }
)

useEscapeStack(overlayVisible, (event) => {
  event.preventDefault()
  hide(true)
})

const selectedValues = computed<unknown[]>(() =>
  Array.isArray(props.modelValue) ? props.modelValue : []
)

const allEntries = computed<FlatOptionEntry[]>(() =>
  flattenOptions(props.options, {
    optionLabel: props.optionLabel,
    optionDisabled: props.optionDisabled,
    optionGroupLabel: props.optionGroupLabel,
    optionGroupChildren: props.optionGroupChildren
  })
)

const visibleEntries = computed<FlatOptionEntry[]>(() => {
  if (!props.filter || !filterValue.value.trim()) {
    return allEntries.value
  }
  return flattenOptions(props.options, {
    optionLabel: props.optionLabel,
    optionDisabled: props.optionDisabled,
    optionGroupLabel: props.optionGroupLabel,
    optionGroupChildren: props.optionGroupChildren,
    filterQuery: filterValue.value,
    filterFields: props.filterFields,
    filterMatchMode: props.filterMatchMode
  })
})

const selectableEntries = computed(() =>
  visibleEntries.value.filter((entry) => entry.type === 'option' && !entry.disabled)
)

const isFilled = computed(() => selectedValues.value.length > 0)
const hasFilterQuery = computed(() => filterValue.value.trim().length > 0)

const resolvedEmptyMessage = computed(() => {
  if (hasFilterQuery.value) {
    return props.emptyFilterMessage ?? locale.value.emptySearchMessage
  }
  return props.emptyMessage ?? locale.value.emptyMessage
})

const isAllSelected = computed(() => {
  if (props.selectAll !== null) return props.selectAll
  if (selectableEntries.value.length === 0) return false
  return selectableEntries.value.every((entry) => isOptionSelected(entry.option))
})

const isPartiallySelected = computed(() => {
  if (props.selectAll !== null || isAllSelected.value) return false
  return selectableEntries.value.some((entry) => isOptionSelected(entry.option))
})

const selectedItemsCountLabel = computed(() => {
  const template = props.selectedItemsLabel ?? locale.value.selectionMessage
  return template.replace('{0}', String(selectedValues.value.length))
})

const isMaxExceeded = computed(
  () =>
    props.maxSelectedLabels !== undefined && selectedValues.value.length > props.maxSelectedLabels
)

const isSelectionLimitReached = computed(
  () => props.selectionLimit !== undefined && selectedValues.value.length >= props.selectionLimit
)

const teleportTarget = computed(() => (props.appendTo === 'self' ? 'body' : props.appendTo))
const teleportDisabled = computed(() => props.appendTo === 'self')

function isOptionSelected(option: unknown): boolean {
  const val = getOptionValue(option, props.optionValue)
  return selectedValues.value.some((item) => equalsValue(item, val, props.dataKey))
}

const selectedOptionKeys = computed(() => {
  const set = new Set<string>()
  for (const entry of visibleEntries.value) {
    if (entry.type === 'option' && isOptionSelected(entry.option)) {
      set.add(entry.key)
    }
  }
  return set
})

function isEntrySelected(entry: FlatOptionEntry): boolean {
  return selectedOptionKeys.value.has(entry.key)
}

function getLabelByValue(val: unknown): string {
  const entry = allEntries.value.find(
    (item) =>
      item.type === 'option' &&
      equalsValue(getOptionValue(item.option, props.optionValue), val, props.dataKey)
  )
  if (entry) {
    return getOptionLabel(entry.option, props.optionLabel)
  }
  return getOptionLabel(val, props.optionLabel)
}

const commaLabel = computed(() => {
  if (!isFilled.value) return ''
  if (isMaxExceeded.value) return selectedItemsCountLabel.value
  return selectedValues.value.map((val) => getLabelByValue(val)).join(', ')
})

function show(): void {
  if (props.disabled || props.loading || overlayVisible.value) return
  if (rootRef.value) {
    overlayMinWidth.value = `${rootRef.value.offsetWidth}px`
  }
  allocateZIndex()
  overlayVisible.value = true
  focusedOptionIndex.value = selectableEntries.value[0]?.index ?? -1
  emit('show')
  void nextTick(async () => {
    await updatePosition()
    if (!overlayVisible.value) return
    if (props.filter) {
      await nextTick()
      filterInputRef.value?.focus({ preventScroll: true })
    }
  })
}

function hide(restoreFocus = false): void {
  if (!overlayVisible.value) return
  overlayVisible.value = false
  filterValue.value = ''
  releaseZIndex()
  emit('hide')
  if (restoreFocus) {
    triggerRef.value?.focus({ preventScroll: true })
  }
}

function toggle(): void {
  if (overlayVisible.value) {
    hide(false)
  } else {
    show()
  }
}

function toggleEntry(event: Event, entry: FlatOptionEntry): void {
  if (entry.disabled || entry.type !== 'option') return
  const val = getOptionValue(entry.option, props.optionValue)
  const list = [...selectedValues.value]
  const index = list.findIndex((item) => equalsValue(item, val, props.dataKey))

  if (index >= 0) {
    list.splice(index, 1)
  } else {
    if (isSelectionLimitReached.value) return
    list.push(val)
  }

  emit('update:modelValue', list)
  emit('change', { originalEvent: event, value: list })
}

function removeChip(event: MouseEvent, val: unknown): void {
  event.stopPropagation()
  if (props.disabled) return
  const next = selectedValues.value.filter((item) => !equalsValue(item, val, props.dataKey))
  emit('update:modelValue', next)
  emit('change', { originalEvent: event, value: next })
}

function onToggleAll(event: Event): void {
  const nextChecked = !isAllSelected.value
  if (props.selectAll !== null) {
    emit('selectall-change', { originalEvent: event, checked: nextChecked })
    return
  }

  const visibleVals = selectableEntries.value.map((entry) =>
    getOptionValue(entry.option, props.optionValue)
  )
  let next: unknown[]

  if (nextChecked) {
    next = [...selectedValues.value]
    for (const val of visibleVals) {
      if (!next.some((item) => equalsValue(item, val, props.dataKey))) {
        if (props.selectionLimit !== undefined && next.length >= props.selectionLimit) break
        next.push(val)
      }
    }
  } else {
    next = selectedValues.value.filter(
      (item) => !visibleVals.some((val) => equalsValue(item, val, props.dataKey))
    )
  }

  emit('update:modelValue', next)
  emit('change', { originalEvent: event, value: next })
  emit('selectall-change', { originalEvent: event, checked: nextChecked })
}

function clearSelection(event: MouseEvent): void {
  event.stopPropagation()
  if (props.disabled) return
  emit('update:modelValue', [])
  emit('change', { originalEvent: event, value: [] })
}

function onFilterInput(event: Event): void {
  const val = (event.target as HTMLInputElement).value
  filterValue.value = val
  focusedOptionIndex.value = selectableEntries.value[0]?.index ?? -1
  emit('filter', { originalEvent: event, value: val })
}

function moveFocus(step: 1 | -1): void {
  const items = selectableEntries.value
  if (items.length === 0) return
  const currentPos = items.findIndex((item) => item.index === focusedOptionIndex.value)
  if (currentPos === -1) {
    focusedOptionIndex.value =
      step === 1 ? (items[0]?.index ?? -1) : (items[items.length - 1]?.index ?? -1)
    return
  }
  const nextPos = (currentPos + step + items.length) % items.length
  focusedOptionIndex.value = items[nextPos]?.index ?? -1
}

function onKeydown(event: KeyboardEvent): void {
  if (props.disabled) return
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      if (!overlayVisible.value) show()
      else moveFocus(1)
      break
    case 'ArrowUp':
      event.preventDefault()
      if (!overlayVisible.value) show()
      else moveFocus(-1)
      break
    case 'Enter':
    case ' ':
      event.preventDefault()
      if (!overlayVisible.value) {
        show()
      } else {
        const active = selectableEntries.value.find(
          (item) => item.index === focusedOptionIndex.value
        )
        if (active) toggleEntry(event, active)
      }
      break
    case 'Tab':
      if (overlayVisible.value) hide(false)
      break
  }
}

function onFilterKeydown(event: KeyboardEvent): void {
  if (props.disabled) return
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      moveFocus(1)
      break
    case 'ArrowUp':
      event.preventDefault()
      moveFocus(-1)
      break
    case 'Enter': {
      event.preventDefault()
      const active = selectableEntries.value.find((item) => item.index === focusedOptionIndex.value)
      if (active) toggleEntry(event, active)
      break
    }
    case 'Tab':
      if (overlayVisible.value) hide(false)
      break
  }
}

watch(visibleEntries, () => {
  if (
    overlayVisible.value &&
    !selectableEntries.value.some((item) => item.index === focusedOptionIndex.value)
  ) {
    focusedOptionIndex.value = selectableEntries.value[0]?.index ?? -1
  }
})

function onFocus(event: FocusEvent): void {
  focused.value = true
  emit('focus', event)
}

function onBlur(event: FocusEvent): void {
  focused.value = false
  emit('blur', event)
}

const { pt } = usePassThrough<SncMultiSelectPassThroughSections, SncMultiSelectProps>(
  'multiselect',
  {
    props,
    pt: () => props.pt,
    state: () => ({ focused: focused.value, overlayVisible: overlayVisible.value })
  }
)

const rootClasses = computed(() => [
  'snc-multiselect',
  'snc-inputwrapper',
  {
    'snc-multiselect-open': overlayVisible.value,
    'snc-multiselect-has-clear': props.showClear,
    'snc-multiselect-chip': props.display === 'chip',
    'snc-multiselect-sm': props.size === 'small',
    'snc-multiselect-lg': props.size === 'large',
    'snc-variant-filled': props.variant === 'filled',
    'snc-inputwrapper-filled': isFilled.value,
    'snc-inputwrapper-focus': focused.value || overlayVisible.value,
    'snc-invalid': props.invalid,
    'snc-disabled': props.disabled,
    'snc-multiselect-fluid': props.fluid,
    'snc-fluid': props.fluid
  }
])

function focus(): void {
  triggerRef.value?.focus()
}

defineExpose({
  show,
  hide,
  focus
})
</script>

<template>
  <div ref="rootRef" v-bind="pt('root', { class: rootClasses })" @click="toggle()">
    <div v-bind="pt('labelContainer', { class: 'snc-multiselect-label-container' })">
      <div
        :id="labelId"
        ref="triggerRef"
        role="combobox"
        :tabindex="disabled ? -1 : 0"
        :aria-expanded="overlayVisible"
        :aria-controls="listId"
        aria-haspopup="listbox"
        :aria-label="ariaLabel"
        :aria-labelledby="ariaLabelledby"
        :aria-disabled="disabled ? 'true' : undefined"
        :aria-invalid="invalid ? 'true' : undefined"
        v-bind="
          pt('label', {
            class: [
              'snc-multiselect-label',
              {
                'snc-placeholder': !isFilled,
                'snc-multiselect-label-chips': display === 'chip' && isFilled && !isMaxExceeded
              }
            ]
          })
        "
        @keydown="onKeydown"
        @focus="onFocus"
        @blur="onBlur"
      >
        <slot name="value" :value="selectedValues" :placeholder="placeholder">
          <template v-if="display === 'chip' && isFilled && !isMaxExceeded">
            <span
              v-for="(val, idx) in selectedValues"
              :key="idx"
              v-bind="pt('chipItem', { class: 'snc-multiselect-chip-item' })"
            >
              <slot name="chip" :value="val">
                <span v-bind="pt('chip', { class: 'snc-multiselect-token' })">
                  <span class="snc-multiselect-token-label">{{ getLabelByValue(val) }}</span>
                  <button
                    v-if="!disabled"
                    type="button"
                    class="snc-multiselect-token-remove"
                    :aria-label="`${locale.aria.removeLabel ?? 'Удалить'} ${getLabelByValue(val)}`"
                    @click="removeChip($event, val)"
                  >
                    <slot
                      name="removetokenicon"
                      :remove-callback="(e: MouseEvent) => removeChip(e, val)"
                    >
                      <SncIcon :icon="SncIconCloseCircle" />
                    </slot>
                  </button>
                </span>
              </slot>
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
      class="snc-multiselect-clear-button"
      :aria-label="locale.clear"
      @click="clearSelection"
    >
      <slot name="clearicon">
        <SncIcon
          :icon="SncIconClose"
          v-bind="pt('clearIcon', { class: 'snc-multiselect-clear-icon' })"
        />
      </slot>
    </button>

    <div v-bind="pt('dropdown', { class: 'snc-multiselect-dropdown' })" @click.stop="toggle()">
      <slot v-if="loading" name="loadingicon">
        <SncIcon
          :icon="loadingIcon ?? SncIconSpinner"
          spin
          v-bind="pt('loadingIcon', { class: 'snc-multiselect-loading-icon' })"
        />
      </slot>
      <slot v-else name="dropdownicon">
        <SncIcon
          :icon="SncIconChevronDown"
          v-bind="pt('dropdownIcon', { class: 'snc-multiselect-dropdown-icon' })"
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
              class: 'snc-multiselect-overlay',
              style: { ...floatingStyles, minWidth: overlayMinWidth, zIndex }
            })
          "
          @click.stop
        >
          <slot name="header" :value="selectedValues" :options="options" />

          <div
            v-if="showToggleAll || filter"
            v-bind="pt('header', { class: 'snc-multiselect-header' })"
          >
            <SncCheckbox
              v-if="showToggleAll"
              :model-value="isAllSelected"
              :indeterminate="isPartiallySelected"
              binary
              :aria-label="isAllSelected ? locale.aria.unselectAll : locale.aria.selectAll"
              @change="onToggleAll"
            />
            <div
              v-if="filter"
              v-bind="pt('filterContainer', { class: 'snc-multiselect-filter-container' })"
            >
              <input
                ref="filterInputRef"
                type="text"
                :value="filterValue"
                :placeholder="filterPlaceholder"
                :aria-label="locale.aria.searchLabel ?? 'Поиск по списку'"
                v-bind="pt('filterInput', { class: 'snc-inputtext snc-multiselect-filter' })"
                @input="onFilterInput"
                @keydown="onFilterKeydown"
              />
              <span class="snc-multiselect-filter-icon">
                <SncIcon :icon="SncIconSearch" />
              </span>
            </div>
          </div>

          <div
            v-bind="
              pt('listContainer', {
                class: 'snc-multiselect-list-container',
                style: { maxHeight: scrollHeight }
              })
            "
          >
            <ul
              :id="listId"
              role="listbox"
              aria-multiselectable="true"
              v-bind="pt('list', { class: 'snc-multiselect-list' })"
            >
              <template v-for="entry in visibleEntries" :key="entry.key">
                <li
                  v-if="entry.type === 'group'"
                  role="presentation"
                  v-bind="pt('optionGroup', { class: 'snc-multiselect-option-group' })"
                >
                  <slot name="optiongroup" :option="entry.option" :index="entry.groupIndex">
                    {{ entry.label }}
                  </slot>
                </li>

                <li
                  v-else
                  role="option"
                  :aria-selected="isEntrySelected(entry) ? 'true' : 'false'"
                  :aria-disabled="entry.disabled ? 'true' : undefined"
                  v-bind="
                    pt(
                      'option',
                      {
                        class: [
                          'snc-multiselect-option',
                          {
                            'snc-multiselect-option-selected': isEntrySelected(entry),
                            'snc-multiselect-option-focus': focusedOptionIndex === entry.index,
                            'snc-disabled':
                              entry.disabled ||
                              (!isEntrySelected(entry) && isSelectionLimitReached)
                          }
                        ]
                      },
                      {
                        option: entry.option,
                        index: entry.index,
                        selected: isEntrySelected(entry)
                      }
                    )
                  "
                  @click="toggleEntry($event, entry)"
                >
                  <SncCheckbox
                    :model-value="isEntrySelected(entry)"
                    binary
                    :disabled="entry.disabled"
                    tabindex="-1"
                    aria-hidden="true"
                    style="pointer-events: none"
                  />
                  <slot
                    name="option"
                    :option="entry.option"
                    :index="entry.index"
                    :selected="isEntrySelected(entry)"
                  >
                    <span>{{ entry.label }}</span>
                  </slot>
                </li>
              </template>

              <li
                v-if="visibleEntries.length === 0"
                role="presentation"
                v-bind="pt('emptyMessage', { class: 'snc-multiselect-empty-message' })"
              >
                <slot v-if="hasFilterQuery" name="emptyfilter">
                  {{ resolvedEmptyMessage }}
                </slot>
                <slot v-else name="empty">
                  {{ resolvedEmptyMessage }}
                </slot>
              </li>
            </ul>
          </div>

          <div v-if="$slots.footer" v-bind="pt('footer', { class: 'snc-multiselect-footer' })">
            <slot name="footer" :value="selectedValues" :options="options" />
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
