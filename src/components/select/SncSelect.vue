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
  SncIconCheck,
  SncIconChevronDown,
  SncIconClose,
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
import type {
  SncSelectChangeEvent,
  SncSelectFilterEvent,
  SncSelectPassThroughSections,
  SncSelectProps
} from './types'

defineOptions({
  name: 'SncSelect'
})

const props = withDefaults(defineProps<SncSelectProps>(), {
  options: () => [],
  filter: false,
  filterMatchMode: FilterMatchMode.CONTAINS,
  showClear: false,
  editable: false,
  loading: false,
  checkmark: false,
  scrollHeight: '14rem',
  appendTo: 'body',
  variant: 'outlined',
  invalid: false,
  disabled: false,
  fluid: false
})

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
  change: [event: SncSelectChangeEvent]
  show: []
  hide: []
  filter: [event: SncSelectFilterEvent]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

const locale = useSncLocale()
const listId = useId(undefined, 'snc-select-list')

const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const overlayRef = ref<HTMLElement | null>(null)
const filterInputRef = ref<HTMLInputElement | null>(null)
const listContainerRef = ref<HTMLElement | null>(null)

const overlayVisible = ref(false)
const focused = ref(false)
const filterValue = ref('')
const focusedOptionIndex = ref(-1)
const overlayMinWidth = ref<string | undefined>(undefined)
const virtualScrollTop = ref(0)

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

const selectedOption = computed<unknown>(() => {
  const match = allEntries.value.find(
    (entry) =>
      entry.type === 'option' &&
      equalsValue(props.modelValue, getOptionValue(entry.option, props.optionValue), props.dataKey)
  )
  return match?.option
})

const selectedLabel = computed<string>(() => {
  if (selectedOption.value !== undefined) {
    return getOptionLabel(selectedOption.value, props.optionLabel)
  }
  if (props.editable && props.modelValue !== null && props.modelValue !== undefined) {
    return String(props.modelValue)
  }
  return ''
})

const isFilled = computed(
  () => props.modelValue !== null && props.modelValue !== undefined && props.modelValue !== ''
)

const hasFilterQuery = computed(() => filterValue.value.trim().length > 0)

const resolvedEmptyMessage = computed(() => {
  if (hasFilterQuery.value) {
    return props.emptyFilterMessage ?? locale.value.emptySearchMessage
  }
  return props.emptyMessage ?? locale.value.emptyMessage
})

const teleportTarget = computed(() => (props.appendTo === 'self' ? 'body' : props.appendTo))
const teleportDisabled = computed(() => props.appendTo === 'self')

// Расчёт окна виртуального скролла (активен только если передан virtualScrollerOptions)
const virtualState = computed(() => {
  const opts = props.virtualScrollerOptions
  const total = visibleEntries.value.length
  if (!opts || total === 0) {
    return {
      enabled: false,
      items: visibleEntries.value,
      paddingTop: 0,
      paddingBottom: 0
    }
  }

  const itemSize = Math.max(1, opts.itemSize)
  const buffer = opts.numToleratedItems ?? 4
  const viewportHeight = listContainerRef.value?.clientHeight || 224
  const startIndex = Math.max(0, Math.floor(virtualScrollTop.value / itemSize) - buffer)
  const visibleCount = Math.ceil(viewportHeight / itemSize) + buffer * 2
  const endIndex = Math.min(total, startIndex + visibleCount)

  return {
    enabled: true,
    items: visibleEntries.value.slice(startIndex, endIndex),
    paddingTop: startIndex * itemSize,
    paddingBottom: Math.max(0, (total - endIndex) * itemSize)
  }
})

function isOptionSelected(option: unknown): boolean {
  return equalsValue(props.modelValue, getOptionValue(option, props.optionValue), props.dataKey)
}

function show(): void {
  if (props.disabled || props.loading || overlayVisible.value) return
  if (rootRef.value) {
    overlayMinWidth.value = `${rootRef.value.offsetWidth}px`
  }
  allocateZIndex()
  overlayVisible.value = true
  virtualScrollTop.value = 0

  const selectedEntry = selectableEntries.value.find((entry) => isOptionSelected(entry.option))
  focusedOptionIndex.value = selectedEntry?.index ?? selectableEntries.value[0]?.index ?? -1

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

function selectEntry(event: Event, entry: FlatOptionEntry): void {
  if (entry.disabled || entry.type !== 'option') return
  const nextVal = getOptionValue(entry.option, props.optionValue)
  emit('update:modelValue', nextVal)
  emit('change', { originalEvent: event, value: nextVal })
  hide(true)
}

function clearSelection(event: MouseEvent): void {
  event.stopPropagation()
  if (props.disabled) return
  emit('update:modelValue', null)
  emit('change', { originalEvent: event, value: null })
}

function moveFocus(step: 1 | -1 | 'first' | 'last'): void {
  const items = selectableEntries.value
  if (items.length === 0) return

  if (step === 'first') {
    focusedOptionIndex.value = items[0]?.index ?? -1
    return
  }
  if (step === 'last') {
    focusedOptionIndex.value = items[items.length - 1]?.index ?? -1
    return
  }

  const currentPos = items.findIndex((item) => item.index === focusedOptionIndex.value)
  if (currentPos === -1) {
    focusedOptionIndex.value =
      step === 1 ? (items[0]?.index ?? -1) : (items[items.length - 1]?.index ?? -1)
    return
  }

  const nextPos = (currentPos + step + items.length) % items.length
  focusedOptionIndex.value = items[nextPos]?.index ?? -1
}

function onTriggerKeydown(event: KeyboardEvent): void {
  if (props.disabled) return

  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      if (!overlayVisible.value) {
        show()
      } else {
        moveFocus(1)
      }
      break
    case 'ArrowUp':
      event.preventDefault()
      if (!overlayVisible.value) {
        show()
      } else {
        moveFocus(-1)
      }
      break
    case 'Home':
      if (overlayVisible.value) {
        event.preventDefault()
        moveFocus('first')
      }
      break
    case 'End':
      if (overlayVisible.value) {
        event.preventDefault()
        moveFocus('last')
      }
      break
    case 'Enter':
      if (overlayVisible.value) {
        event.preventDefault()
        const active = selectableEntries.value.find(
          (item) => item.index === focusedOptionIndex.value
        )
        if (active) {
          selectEntry(event, active)
        }
      } else if (!props.editable) {
        event.preventDefault()
        show()
      }
      break
    case ' ':
      if (!props.editable) {
        event.preventDefault()
        if (overlayVisible.value) {
          const active = selectableEntries.value.find(
            (item) => item.index === focusedOptionIndex.value
          )
          if (active) {
            selectEntry(event, active)
          }
        } else {
          show()
        }
      }
      break
    case 'Tab':
      if (overlayVisible.value) {
        hide(false)
      }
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
      if (active) {
        selectEntry(event, active)
      }
      break
    }
    case 'Tab':
      if (overlayVisible.value) {
        hide(false)
      }
      break
  }
}

function onEditableInput(event: Event): void {
  const val = (event.target as HTMLInputElement).value
  emit('update:modelValue', val)
  emit('change', { originalEvent: event, value: val })
}

function onFilterInput(event: Event): void {
  const val = (event.target as HTMLInputElement).value
  filterValue.value = val
  virtualScrollTop.value = 0
  focusedOptionIndex.value = selectableEntries.value[0]?.index ?? -1
  emit('filter', { originalEvent: event, value: val })
}

function onListScroll(event: Event): void {
  if (props.virtualScrollerOptions) {
    virtualScrollTop.value = (event.target as HTMLElement).scrollTop
  }
}

function onFocus(event: FocusEvent): void {
  focused.value = true
  emit('focus', event)
}

function onBlur(event: FocusEvent): void {
  focused.value = false
  emit('blur', event)
}

watch(visibleEntries, () => {
  if (
    overlayVisible.value &&
    !selectableEntries.value.some((item) => item.index === focusedOptionIndex.value)
  ) {
    focusedOptionIndex.value = selectableEntries.value[0]?.index ?? -1
  }
})

const { pt } = usePassThrough<SncSelectPassThroughSections, SncSelectProps>('select', {
  props,
  pt: () => props.pt,
  state: () => ({ focused: focused.value, overlayVisible: overlayVisible.value })
})

const rootClasses = computed(() => [
  'snc-select',
  'snc-inputwrapper',
  {
    'snc-select-open': overlayVisible.value,
    'snc-select-has-clear': props.showClear,
    'snc-select-clearable': props.showClear && isFilled.value && !props.disabled,
    'snc-select-sm': props.size === 'small',
    'snc-select-lg': props.size === 'large',
    'snc-variant-filled': props.variant === 'filled',
    'snc-inputwrapper-filled': isFilled.value,
    'snc-inputwrapper-focus': focused.value || overlayVisible.value,
    'snc-invalid': props.invalid,
    'snc-disabled': props.disabled,
    'snc-select-fluid': props.fluid,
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
  <div ref="rootRef" v-bind="pt('root', { class: rootClasses })" @click="!editable && toggle()">
    <input
      v-if="editable"
      :id="labelId"
      ref="triggerRef"
      type="text"
      role="combobox"
      :value="selectedLabel"
      :placeholder="placeholder"
      :disabled="disabled"
      :aria-expanded="overlayVisible"
      :aria-controls="listId"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :aria-invalid="invalid ? 'true' : undefined"
      autocomplete="off"
      v-bind="pt('label', { class: 'snc-select-label snc-select-label-editable' })"
      @input="onEditableInput"
      @keydown="onTriggerKeydown"
      @focus="onFocus"
      @blur="onBlur"
    />

    <span
      v-else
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
          class: ['snc-select-label', { 'snc-placeholder': !isFilled }]
        })
      "
      @keydown="onTriggerKeydown"
      @focus="onFocus"
      @blur="onBlur"
    >
      <slot name="value" :value="modelValue" :placeholder="placeholder">
        {{ isFilled ? selectedLabel : (placeholder ?? '\u00A0') }}
      </slot>
    </span>

    <button
      v-if="showClear && isFilled && !disabled"
      type="button"
      class="snc-select-clear-button"
      :aria-label="locale.clear"
      @click="clearSelection"
    >
      <slot name="clearicon">
        <SncIcon
          :icon="SncIconClose"
          v-bind="pt('clearIcon', { class: 'snc-select-clear-icon' })"
        />
      </slot>
    </button>

    <div v-bind="pt('dropdown', { class: 'snc-select-dropdown' })" @click.stop="toggle()">
      <slot v-if="loading" name="loadingicon">
        <SncIcon
          :icon="loadingIcon ?? SncIconSpinner"
          spin
          v-bind="pt('loadingIcon', { class: 'snc-select-loading-icon' })"
        />
      </slot>
      <slot v-else name="dropdownicon">
        <SncIcon
          :icon="SncIconChevronDown"
          v-bind="pt('dropdownIcon', { class: 'snc-select-dropdown-icon' })"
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
              class: 'snc-select-overlay',
              style: { ...floatingStyles, minWidth: overlayMinWidth, zIndex }
            })
          "
          @click.stop
        >
          <slot name="header" :value="modelValue" :options="options" />

          <div v-if="filter" v-bind="pt('header', { class: 'snc-select-header' })">
            <div v-bind="pt('filterContainer', { class: 'snc-select-filter-container' })">
              <input
                ref="filterInputRef"
                type="text"
                :value="filterValue"
                :placeholder="filterPlaceholder"
                :aria-label="locale.aria.searchLabel ?? 'Поиск по списку'"
                v-bind="pt('filterInput', { class: 'snc-inputtext snc-select-filter' })"
                @input="onFilterInput"
                @keydown="onFilterKeydown"
              />
              <span class="snc-select-filter-icon">
                <SncIcon :icon="SncIconSearch" />
              </span>
            </div>
          </div>

          <div
            ref="listContainerRef"
            v-bind="
              pt('listContainer', {
                class: 'snc-select-list-container',
                style: { maxHeight: scrollHeight }
              })
            "
            @scroll="onListScroll"
          >
            <ul
              :id="listId"
              role="listbox"
              v-bind="pt('list', { class: 'snc-select-list' })"
              :style="
                virtualState.enabled
                  ? {
                      paddingTop: `${virtualState.paddingTop}px`,
                      paddingBottom: `${virtualState.paddingBottom}px`
                    }
                  : undefined
              "
            >
              <template v-for="entry in virtualState.items" :key="entry.key">
                <li
                  v-if="entry.type === 'group'"
                  role="presentation"
                  :style="
                    virtualState.enabled && virtualScrollerOptions
                      ? { height: `${virtualScrollerOptions.itemSize}px` }
                      : undefined
                  "
                  v-bind="pt('optionGroup', { class: 'snc-select-option-group' })"
                >
                  <slot name="optiongroup" :option="entry.option" :index="entry.groupIndex">
                    {{ entry.label }}
                  </slot>
                </li>

                <li
                  v-else
                  role="option"
                  :aria-selected="isOptionSelected(entry.option) ? 'true' : 'false'"
                  :aria-disabled="entry.disabled ? 'true' : undefined"
                  :style="
                    virtualState.enabled && virtualScrollerOptions
                      ? { height: `${virtualScrollerOptions.itemSize}px` }
                      : undefined
                  "
                  v-bind="
                    pt(
                      'option',
                      {
                        class: [
                          'snc-select-option',
                          {
                            'snc-select-option-selected': isOptionSelected(entry.option),
                            'snc-select-option-focus': focusedOptionIndex === entry.index,
                            'snc-disabled': entry.disabled
                          }
                        ]
                      },
                      {
                        option: entry.option,
                        index: entry.index,
                        selected: isOptionSelected(entry.option)
                      }
                    )
                  "
                  @click="selectEntry($event, entry)"
                >
                  <span
                    v-if="checkmark"
                    v-bind="pt('optionCheckIcon', { class: 'snc-select-option-check-icon' })"
                  >
                    <SncIcon v-if="isOptionSelected(entry.option)" :icon="SncIconCheck" />
                  </span>
                  <slot
                    name="option"
                    :option="entry.option"
                    :index="entry.index"
                    :selected="isOptionSelected(entry.option)"
                  >
                    <span>{{ entry.label }}</span>
                  </slot>
                </li>
              </template>

              <li
                v-if="visibleEntries.length === 0"
                role="presentation"
                v-bind="pt('emptyMessage', { class: 'snc-select-empty-message' })"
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

          <div v-if="$slots.footer" v-bind="pt('footer', { class: 'snc-select-footer' })">
            <slot name="footer" :value="modelValue" :options="options" />
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
