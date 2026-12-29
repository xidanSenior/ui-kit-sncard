<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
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
  SncIconSpinner
} from '../../icons'
import {
  equalsValue,
  flattenOptions,
  getOptionLabel,
  type FlatOptionEntry
} from '../../utils/options'
import type {
  SncAutoCompleteCompleteEvent,
  SncAutoCompleteItemEvent,
  SncAutoCompletePassThroughSections,
  SncAutoCompleteProps
} from './types'

defineOptions({
  name: 'SncAutoComplete'
})

const props = withDefaults(defineProps<SncAutoCompleteProps>(), {
  suggestions: () => [],
  dropdown: false,
  dropdownMode: 'blank',
  multiple: false,
  forceSelection: false,
  delay: 300,
  minLength: 1,
  showClear: false,
  loading: false,
  scrollHeight: '14rem',
  appendTo: 'body',
  variant: 'outlined',
  invalid: false,
  disabled: false,
  readonly: false,
  fluid: false
})

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
  complete: [event: SncAutoCompleteCompleteEvent]
  'item-select': [event: SncAutoCompleteItemEvent]
  'item-unselect': [event: SncAutoCompleteItemEvent]
  'dropdown-click': [event: SncAutoCompleteCompleteEvent]
  clear: []
  show: []
  hide: []
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

const locale = useSncLocale()
const listId = useId(undefined, 'snc-autocomplete-list')

const rootRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const overlayRef = ref<HTMLElement | null>(null)

const inputText = ref('')
const focused = ref(false)
const overlayVisible = ref(false)
const searching = ref(false)
const focusedOptionIndex = ref(-1)
const overlayMinWidth = ref<string | undefined>(undefined)
const matchedSelection = ref(false)

let searchTimer: ReturnType<typeof setTimeout> | null = null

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
  hide()
})

const multipleValues = computed<unknown[]>(() =>
  props.multiple && Array.isArray(props.modelValue) ? props.modelValue : []
)

const visibleEntries = computed<FlatOptionEntry[]>(() =>
  flattenOptions(props.suggestions, {
    optionLabel: props.optionLabel,
    optionDisabled: props.optionDisabled,
    optionGroupLabel: props.optionGroupLabel,
    optionGroupChildren: props.optionGroupChildren
  })
)

const selectableEntries = computed(() =>
  visibleEntries.value.filter((entry) => entry.type === 'option' && !entry.disabled)
)

const isFilled = computed(() => {
  if (props.multiple) {
    return multipleValues.value.length > 0 || inputText.value.length > 0
  }
  return (
    (props.modelValue !== null && props.modelValue !== undefined && props.modelValue !== '') ||
    inputText.value.length > 0
  )
})

const teleportTarget = computed(() => (props.appendTo === 'self' ? 'body' : props.appendTo))
const teleportDisabled = computed(() => props.appendTo === 'self')

watch(
  () => props.modelValue,
  (val) => {
    if (!props.multiple) {
      inputText.value =
        val !== null && val !== undefined ? getOptionLabel(val, props.optionLabel) : ''
      if (val !== null && val !== undefined && val !== '') {
        matchedSelection.value = true
      }
    }
  },
  { immediate: true }
)

watch(
  () => props.suggestions,
  () => {
    searching.value = false
    if (overlayVisible.value) {
      focusedOptionIndex.value = selectableEntries.value[0]?.index ?? -1
      void nextTick(updatePosition)
    }
  },
  { deep: true }
)

function clearSearchTimer(): void {
  if (searchTimer !== null) {
    clearTimeout(searchTimer)
    searchTimer = null
  }
}

function show(): void {
  if (props.disabled || props.readonly || overlayVisible.value) return
  if (rootRef.value) {
    overlayMinWidth.value = `${rootRef.value.offsetWidth}px`
  }
  allocateZIndex()
  overlayVisible.value = true
  focusedOptionIndex.value = selectableEntries.value[0]?.index ?? -1
  emit('show')
  void nextTick(updatePosition)
}

function hide(): void {
  searching.value = false
  if (!overlayVisible.value) return
  overlayVisible.value = false
  releaseZIndex()
  emit('hide')
}

function triggerSearch(event: Event, query: string): void {
  searching.value = true
  emit('complete', { originalEvent: event, query })
  show()
}

function onInput(event: Event): void {
  const query = (event.target as HTMLInputElement).value
  inputText.value = query
  matchedSelection.value = false

  if (!props.multiple && !props.forceSelection) {
    emit('update:modelValue', query)
  }

  clearSearchTimer()
  if (query.trim().length < props.minLength) {
    hide()
    return
  }

  if (props.delay <= 0) {
    triggerSearch(event, query)
  } else {
    searchTimer = setTimeout(() => {
      triggerSearch(event, query)
    }, props.delay)
  }
}

function selectEntry(event: Event, entry: FlatOptionEntry): void {
  if (entry.disabled || entry.type !== 'option') return
  const option = entry.option

  if (props.multiple) {
    const exists = multipleValues.value.some((item) => equalsValue(item, option, props.dataKey))
    if (!exists) {
      const next = [...multipleValues.value, option]
      emit('update:modelValue', next)
    }
    inputText.value = ''
    emit('item-select', { originalEvent: event, value: option })
    hide()
    inputRef.value?.focus()
  } else {
    matchedSelection.value = true
    inputText.value = getOptionLabel(option, props.optionLabel)
    emit('update:modelValue', option)
    emit('item-select', { originalEvent: event, value: option })
    hide()
  }
}

function removeItem(event: Event, option: unknown): void {
  if (props.disabled || props.readonly) return
  const next = multipleValues.value.filter((item) => !equalsValue(item, option, props.dataKey))
  emit('update:modelValue', next)
  emit('item-unselect', { originalEvent: event, value: option })
}

function onDropdownClick(event: MouseEvent): void {
  if (props.disabled || props.readonly) return
  inputRef.value?.focus()
  const query = props.dropdownMode === 'blank' ? '' : inputText.value
  emit('dropdown-click', { originalEvent: event, query })
  triggerSearch(event, query)
}

function clearValue(event: MouseEvent): void {
  event.stopPropagation()
  if (props.disabled || props.readonly) return
  inputText.value = ''
  matchedSelection.value = false
  emit('update:modelValue', props.multiple ? [] : null)
  emit('clear')
  hide()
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

function onKeydown(event: KeyboardEvent): void {
  if (props.disabled || props.readonly) return

  switch (event.key) {
    case 'ArrowDown':
      if (overlayVisible.value) {
        event.preventDefault()
        moveFocus(1)
      }
      break
    case 'ArrowUp':
      if (overlayVisible.value) {
        event.preventDefault()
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
        const active = selectableEntries.value.find(
          (item) => item.index === focusedOptionIndex.value
        )
        if (active) {
          event.preventDefault()
          selectEntry(event, active)
        }
      }
      break
    case 'Backspace':
      if (props.multiple && inputText.value === '' && multipleValues.value.length > 0) {
        const last = multipleValues.value[multipleValues.value.length - 1]
        removeItem(event, last)
      }
      break
  }
}

function onFocus(event: FocusEvent): void {
  focused.value = true
  emit('focus', event)
}

function onBlur(event: FocusEvent): void {
  focused.value = false
  searching.value = false
  if (props.forceSelection && !props.multiple && !matchedSelection.value) {
    const matched = selectableEntries.value.find(
      (entry) => entry.label.toLocaleLowerCase() === inputText.value.trim().toLocaleLowerCase()
    )
    if (matched) {
      matchedSelection.value = true
      inputText.value = matched.label
      emit('update:modelValue', matched.option)
    } else if (inputText.value !== '') {
      inputText.value = ''
      emit('update:modelValue', null)
    }
  }
  emit('blur', event)
}

const { pt } = usePassThrough<SncAutoCompletePassThroughSections, SncAutoCompleteProps>(
  'autocomplete',
  {
    props,
    pt: () => props.pt,
    state: () => ({ focused: focused.value, overlayVisible: overlayVisible.value })
  }
)

const rootClasses = computed(() => [
  'snc-autocomplete',
  'snc-inputwrapper',
  {
    'snc-autocomplete-dd': props.dropdown,
    'snc-autocomplete-multiple': props.multiple,
    'snc-autocomplete-sm': props.size === 'small',
    'snc-autocomplete-lg': props.size === 'large',
    'snc-autocomplete-fluid': props.fluid,
    'snc-fluid': props.fluid,
    'snc-inputwrapper-filled': isFilled.value,
    'snc-inputwrapper-focus': focused.value || overlayVisible.value,
    'snc-invalid': props.invalid,
    'snc-disabled': props.disabled
  }
])

function focus(): void {
  inputRef.value?.focus()
}

onBeforeUnmount(clearSearchTimer)

defineExpose({
  focus,
  show,
  hide
})
</script>

<template>
  <div ref="rootRef" v-bind="pt('root', { class: rootClasses })">
    <ul
      v-if="multiple"
      v-bind="
        pt('inputMultiple', {
          class: [
            'snc-inputtext',
            'snc-autocomplete-input-multiple',
            {
              'snc-variant-filled': variant === 'filled',
              'snc-invalid': invalid,
              'snc-disabled': disabled
            }
          ]
        })
      "
      @click="focus()"
    >
      <li
        v-for="(item, idx) in multipleValues"
        :key="idx"
        v-bind="pt('chipItem', { class: 'snc-autocomplete-chip-item' })"
      >
        <slot name="chip" :value="item">
          <span v-bind="pt('chip', { class: 'snc-autocomplete-token' })">
            <span>{{ getOptionLabel(item, optionLabel) }}</span>
            <button
              v-if="!disabled && !readonly"
              type="button"
              class="snc-autocomplete-token-remove"
              :aria-label="`${locale.aria.removeLabel ?? 'Удалить'} ${getOptionLabel(item, optionLabel)}`"
              @click.stop="removeItem($event, item)"
            >
              <SncIcon :icon="SncIconCloseCircle" />
            </button>
          </span>
        </slot>
      </li>
      <li class="snc-autocomplete-input-chip">
        <input
          :id="inputId"
          ref="inputRef"
          type="text"
          role="combobox"
          :name="name"
          :value="inputText"
          :placeholder="multipleValues.length === 0 ? placeholder : undefined"
          :disabled="disabled"
          :readonly="readonly"
          :aria-expanded="overlayVisible"
          :aria-controls="listId"
          aria-autocomplete="list"
          :aria-label="ariaLabel"
          :aria-labelledby="ariaLabelledby"
          autocomplete="off"
          @input="onInput"
          @keydown="onKeydown"
          @focus="onFocus"
          @blur="onBlur"
        />
      </li>
    </ul>

    <input
      v-else
      :id="inputId"
      ref="inputRef"
      type="text"
      role="combobox"
      :name="name"
      :value="inputText"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :aria-expanded="overlayVisible"
      :aria-controls="listId"
      aria-autocomplete="list"
      :aria-invalid="invalid ? 'true' : undefined"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      autocomplete="off"
      v-bind="
        pt('input', {
          class: [
            'snc-inputtext',
            'snc-autocomplete-input',
            {
              'snc-filled': isFilled,
              'snc-variant-filled': variant === 'filled',
              'snc-invalid': invalid,
              'snc-inputtext-sm': size === 'small',
              'snc-inputtext-lg': size === 'large'
            }
          ]
        })
      "
      @input="onInput"
      @keydown="onKeydown"
      @focus="onFocus"
      @blur="onBlur"
    />

    <span v-if="loading || searching" v-bind="pt('loader', { class: 'snc-autocomplete-loader' })">
      <slot name="loader">
        <SncIcon :icon="SncIconSpinner" spin />
      </slot>
    </span>

    <button
      v-else-if="showClear && isFilled && !disabled && !readonly"
      type="button"
      class="snc-autocomplete-clear-button"
      :aria-label="locale.clear"
      @click="clearValue"
    >
      <SncIcon :icon="SncIconClose" />
    </button>

    <button
      v-if="dropdown"
      type="button"
      tabindex="-1"
      :disabled="disabled"
      :aria-label="locale.aria.showOptions ?? 'Показать варианты'"
      v-bind="pt('dropdown', { class: 'snc-autocomplete-dropdown' })"
      @click="onDropdownClick"
    >
      <slot name="dropdownicon">
        <SncIcon :icon="SncIconChevronDown" />
      </slot>
    </button>

    <Teleport :to="teleportTarget" :disabled="teleportDisabled">
      <Transition name="snc-popover">
        <div
          v-if="overlayVisible"
          ref="overlayRef"
          v-bind="
            pt('overlay', {
              class: 'snc-autocomplete-overlay',
              style: { ...floatingStyles, minWidth: overlayMinWidth, zIndex }
            })
          "
          @mousedown.prevent
        >
          <slot name="header" :value="modelValue" :suggestions="suggestions" />

          <div class="snc-autocomplete-list-container" :style="{ maxHeight: scrollHeight }">
            <ul :id="listId" role="listbox" v-bind="pt('list', { class: 'snc-autocomplete-list' })">
              <template v-for="entry in visibleEntries" :key="entry.key">
                <li
                  v-if="entry.type === 'group'"
                  role="presentation"
                  v-bind="pt('optionGroup', { class: 'snc-autocomplete-option-group' })"
                >
                  <slot name="optiongroup" :option="entry.option" :index="entry.groupIndex">
                    {{ entry.label }}
                  </slot>
                </li>

                <li
                  v-else
                  role="option"
                  :aria-selected="focusedOptionIndex === entry.index ? 'true' : 'false'"
                  :aria-disabled="entry.disabled ? 'true' : undefined"
                  v-bind="
                    pt(
                      'option',
                      {
                        class: [
                          'snc-autocomplete-option',
                          {
                            'snc-autocomplete-option-focus': focusedOptionIndex === entry.index,
                            'snc-disabled': entry.disabled
                          }
                        ]
                      },
                      { option: entry.option, index: entry.index }
                    )
                  "
                  @click="selectEntry($event, entry)"
                >
                  <slot name="option" :option="entry.option" :index="entry.index">
                    <span>{{ entry.label }}</span>
                  </slot>
                </li>
              </template>

              <li
                v-if="visibleEntries.length === 0 && !loading && !searching"
                role="presentation"
                v-bind="pt('emptyMessage', { class: 'snc-autocomplete-empty-message' })"
              >
                <slot name="empty">
                  {{ emptySearchMessage ?? locale.emptySearchMessage }}
                </slot>
              </li>
            </ul>
          </div>

          <slot name="footer" :value="modelValue" :suggestions="suggestions" />
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
