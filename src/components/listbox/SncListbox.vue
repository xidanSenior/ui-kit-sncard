<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useId } from '../../composables/useId'
import { usePassThrough } from '../../composables/usePassThrough'
import { useSncLocale } from '../../config/plugin'
import { SncIcon, SncIconCheck, SncIconSearch } from '../../icons'
import { FilterMatchMode } from '../../types/common'
import {
  equalsValue,
  flattenOptions,
  getOptionValue,
  type FlatOptionEntry
} from '../../utils/options'
import type {
  SncListboxChangeEvent,
  SncListboxFilterEvent,
  SncListboxPassThroughSections,
  SncListboxProps
} from './types'

defineOptions({
  name: 'SncListbox'
})

const props = withDefaults(defineProps<SncListboxProps>(), {
  options: () => [],
  multiple: false,
  checkmark: false,
  filter: false,
  filterMatchMode: FilterMatchMode.CONTAINS,
  highlightOnSelect: true,
  striped: false,
  scrollHeight: '14rem',
  disabled: false,
  invalid: false
})

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
  change: [event: SncListboxChangeEvent]
  filter: [event: SncListboxFilterEvent]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

const locale = useSncLocale()
const listId = useId(undefined, 'snc-listbox')

const listRef = ref<HTMLUListElement | null>(null)
const filterValue = ref('')
const focusedOptionIndex = ref(-1)
const focused = ref(false)

const visibleEntries = computed<FlatOptionEntry[]>(() =>
  flattenOptions(props.options, {
    optionLabel: props.optionLabel,
    optionDisabled: props.optionDisabled,
    optionGroupLabel: props.optionGroupLabel,
    optionGroupChildren: props.optionGroupChildren,
    filterQuery: props.filter ? filterValue.value : '',
    filterFields: props.filterFields,
    filterMatchMode: props.filterMatchMode
  })
)

const selectableEntries = computed(() =>
  visibleEntries.value.filter((entry) => entry.type === 'option' && !entry.disabled)
)

const hasFilterQuery = computed(() => filterValue.value.trim().length > 0)

const resolvedEmptyMessage = computed(() => {
  if (hasFilterQuery.value) {
    return props.emptyFilterMessage ?? locale.value.emptySearchMessage
  }
  return props.emptyMessage ?? locale.value.emptyMessage
})

const activeDescendantId = computed(() => {
  if (focusedOptionIndex.value < 0) return undefined
  return `${listId}-opt-${focusedOptionIndex.value}`
})

watch(visibleEntries, () => {
  if (
    focusedOptionIndex.value >= 0 &&
    !selectableEntries.value.some((item) => item.index === focusedOptionIndex.value)
  ) {
    focusedOptionIndex.value = selectableEntries.value[0]?.index ?? -1
  }
})

function isOptionSelected(option: unknown): boolean {
  const val = getOptionValue(option, props.optionValue)
  if (props.multiple) {
    if (!Array.isArray(props.modelValue)) return false
    return props.modelValue.some((item) => equalsValue(item, val, props.dataKey))
  }
  return equalsValue(props.modelValue, val, props.dataKey)
}

function selectEntry(event: Event, entry: FlatOptionEntry): void {
  if (props.disabled || entry.disabled || entry.type !== 'option') return

  const val = getOptionValue(entry.option, props.optionValue)
  let nextValue: unknown

  if (props.multiple) {
    const list = Array.isArray(props.modelValue) ? [...props.modelValue] : []
    const existingIndex = list.findIndex((item) => equalsValue(item, val, props.dataKey))
    if (existingIndex >= 0) {
      list.splice(existingIndex, 1)
    } else {
      list.push(val)
    }
    nextValue = list
  } else {
    nextValue = equalsValue(props.modelValue, val, props.dataKey) ? null : val
  }

  focusedOptionIndex.value = entry.index
  emit('update:modelValue', nextValue)
  emit('change', { originalEvent: event, value: nextValue })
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

function onListKeydown(event: KeyboardEvent): void {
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
    case 'Home':
      event.preventDefault()
      moveFocus('first')
      break
    case 'End':
      event.preventDefault()
      moveFocus('last')
      break
    case 'Enter':
    case ' ': {
      event.preventDefault()
      const active = selectableEntries.value.find((item) => item.index === focusedOptionIndex.value)
      if (active) {
        selectEntry(event, active)
      }
      break
    }
  }
}

function onFilterInput(event: Event): void {
  const value = (event.target as HTMLInputElement).value
  filterValue.value = value
  emit('filter', { originalEvent: event, value })
}

function onListFocus(event: FocusEvent): void {
  focused.value = true
  if (focusedOptionIndex.value < 0) {
    const selected = selectableEntries.value.find((entry) => isOptionSelected(entry.option))
    focusedOptionIndex.value = selected?.index ?? selectableEntries.value[0]?.index ?? -1
  }
  emit('focus', event)
}

function onListBlur(event: FocusEvent): void {
  focused.value = false
  emit('blur', event)
}

const { pt } = usePassThrough<SncListboxPassThroughSections, SncListboxProps>('listbox', {
  props,
  pt: () => props.pt,
  state: () => ({ focused: focused.value })
})

const rootClasses = computed(() => [
  'snc-listbox',
  {
    'snc-listbox-striped': props.striped,
    'snc-disabled': props.disabled,
    'snc-invalid': props.invalid,
    'snc-focus': focused.value
  }
])

function focus(): void {
  listRef.value?.focus()
}

defineExpose({
  focus
})
</script>

<template>
  <div v-bind="pt('root', { class: rootClasses })">
    <slot name="header" :value="modelValue" :options="options" />

    <div v-if="filter" v-bind="pt('header', { class: 'snc-listbox-header' })">
      <div v-bind="pt('filterContainer', { class: 'snc-listbox-filter-container' })">
        <input
          type="text"
          :value="filterValue"
          :placeholder="filterPlaceholder"
          :disabled="disabled"
          :aria-label="locale.aria.searchLabel ?? 'Поиск по списку'"
          v-bind="pt('filterInput', { class: 'snc-inputtext snc-listbox-filter' })"
          @input="onFilterInput"
        />
        <span v-bind="pt('filterIcon', { class: 'snc-listbox-filter-icon' })">
          <slot name="filtericon">
            <SncIcon :icon="SncIconSearch" />
          </slot>
        </span>
      </div>
    </div>

    <div
      v-bind="
        pt('listContainer', {
          class: 'snc-listbox-list-container',
          style: [{ maxHeight: scrollHeight }, listStyle]
        })
      "
    >
      <ul
        :id="listId"
        ref="listRef"
        role="listbox"
        :tabindex="disabled ? -1 : 0"
        :aria-multiselectable="multiple ? 'true' : undefined"
        :aria-activedescendant="activeDescendantId"
        :aria-label="ariaLabel"
        :aria-labelledby="ariaLabelledby"
        :aria-disabled="disabled ? 'true' : undefined"
        :aria-invalid="invalid ? 'true' : undefined"
        v-bind="pt('list', { class: 'snc-listbox-list' })"
        @keydown="onListKeydown"
        @focus="onListFocus"
        @blur="onListBlur"
      >
        <template v-for="entry in visibleEntries" :key="entry.key">
          <li
            v-if="entry.type === 'group'"
            role="presentation"
            v-bind="pt('optionGroup', { class: 'snc-listbox-option-group' })"
          >
            <slot name="optiongroup" :option="entry.option" :index="entry.groupIndex">
              {{ entry.label }}
            </slot>
          </li>

          <li
            v-else
            :id="`${listId}-opt-${entry.index}`"
            role="option"
            :aria-selected="isOptionSelected(entry.option) ? 'true' : 'false'"
            :aria-disabled="entry.disabled ? 'true' : undefined"
            v-bind="
              pt(
                'option',
                {
                  class: [
                    'snc-listbox-option',
                    {
                      'snc-listbox-option-selected':
                        highlightOnSelect && isOptionSelected(entry.option),
                      'snc-listbox-option-focus': focused && focusedOptionIndex === entry.index,
                      'snc-disabled': entry.disabled
                    }
                  ]
                },
                {
                  option: entry.option,
                  index: entry.index,
                  selected: isOptionSelected(entry.option),
                  focused: focused && focusedOptionIndex === entry.index,
                  disabled: entry.disabled
                }
              )
            "
            @click="selectEntry($event, entry)"
          >
            <span
              v-if="checkmark"
              v-bind="pt('optionCheckIcon', { class: 'snc-listbox-option-check-icon' })"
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
          v-bind="pt('emptyMessage', { class: 'snc-listbox-empty-message' })"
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

    <div v-if="$slots.footer" v-bind="pt('footer', { class: 'snc-listbox-footer' })">
      <slot name="footer" :value="modelValue" :options="options" />
    </div>
  </div>
</template>
