<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { useSncLocale } from '../../config/plugin'
import { sortRecords } from '../../utils/filters'
import SncPaginator from '../paginator/SncPaginator.vue'
import type { SncPaginatorPageState } from '../paginator/types'
import type { SncDataViewPassThroughSections, SncDataViewProps } from './types'

defineOptions({
  name: 'SncDataView'
})

const props = withDefaults(defineProps<SncDataViewProps>(), {
  value: () => [],
  layout: 'list',
  paginator: false,
  rows: 10,
  first: 0,
  paginatorPosition: 'bottom',
  alwaysShowPaginator: true,
  lazy: false
})

const emit = defineEmits<{
  'update:first': [first: number]
  'update:rows': [rows: number]
  page: [state: SncPaginatorPageState]
}>()

const locale = useSncLocale()

const internalFirst = ref(props.first)
const internalRows = ref(props.rows)

watch(
  () => props.first,
  (next) => {
    internalFirst.value = next
  }
)
watch(
  () => props.rows,
  (next) => {
    internalRows.value = next
  }
)

const processedItems = computed<unknown[]>(() => {
  const source = props.value ?? []
  if (props.lazy) return source
  return sortRecords(source, props.sortField, props.sortOrder)
})

const effectiveTotalRecords = computed(() =>
  props.lazy ? (props.totalRecords ?? processedItems.value.length) : processedItems.value.length
)

const visibleItems = computed<unknown[]>(() => {
  if (!props.paginator || props.lazy) return processedItems.value
  return processedItems.value.slice(internalFirst.value, internalFirst.value + internalRows.value)
})

const showTopPaginator = computed(
  () => props.paginator && (props.paginatorPosition === 'top' || props.paginatorPosition === 'both')
)
const showBottomPaginator = computed(
  () =>
    props.paginator && (props.paginatorPosition === 'bottom' || props.paginatorPosition === 'both')
)

function onPage(state: SncPaginatorPageState): void {
  internalFirst.value = state.first
  internalRows.value = state.rows
  emit('update:first', state.first)
  emit('update:rows', state.rows)
  emit('page', state)
}

const { pt } = usePassThrough<SncDataViewPassThroughSections, SncDataViewProps>('dataview', {
  props,
  pt: () => props.pt,
  state: () => ({ layout: props.layout })
})
</script>

<template>
  <div
    v-bind="
      pt('root', {
        class: ['snc-dataview', `snc-dataview-${layout}`]
      })
    "
  >
    <div v-if="$slots.header" v-bind="pt('header', { class: 'snc-dataview-header' })">
      <slot name="header" />
    </div>

    <SncPaginator
      v-if="showTopPaginator"
      :first="internalFirst"
      :rows="internalRows"
      :total-records="effectiveTotalRecords"
      :rows-per-page-options="rowsPerPageOptions"
      :template="paginatorTemplate"
      :always-show="alwaysShowPaginator"
      class="snc-dataview-paginator-top"
      v-bind="pt('pcPaginator')"
      @page="onPage"
    >
      <template v-if="$slots.paginatorstart" #start="slotProps">
        <slot name="paginatorstart" v-bind="slotProps" />
      </template>
      <template v-if="$slots.paginatorend" #end="slotProps">
        <slot name="paginatorend" v-bind="slotProps" />
      </template>
    </SncPaginator>

    <div v-bind="pt('content', { class: 'snc-dataview-content' })">
      <template v-if="visibleItems.length > 0">
        <slot v-if="layout === 'grid' && $slots.grid" name="grid" :items="visibleItems" />
        <slot v-else-if="$slots.list" name="list" :items="visibleItems" />
        <slot v-else :items="visibleItems" />
      </template>
      <div v-else v-bind="pt('emptyMessage', { class: 'snc-dataview-empty-message' })">
        <slot name="empty">{{ locale.emptyMessage }}</slot>
      </div>
    </div>

    <SncPaginator
      v-if="showBottomPaginator"
      :first="internalFirst"
      :rows="internalRows"
      :total-records="effectiveTotalRecords"
      :rows-per-page-options="rowsPerPageOptions"
      :template="paginatorTemplate"
      :always-show="alwaysShowPaginator"
      class="snc-dataview-paginator-bottom"
      v-bind="pt('pcPaginator')"
      @page="onPage"
    >
      <template v-if="$slots.paginatorstart" #start="slotProps">
        <slot name="paginatorstart" v-bind="slotProps" />
      </template>
      <template v-if="$slots.paginatorend" #end="slotProps">
        <slot name="paginatorend" v-bind="slotProps" />
      </template>
    </SncPaginator>

    <div v-if="$slots.footer" v-bind="pt('footer', { class: 'snc-dataview-footer' })">
      <slot name="footer" />
    </div>
  </div>
</template>
