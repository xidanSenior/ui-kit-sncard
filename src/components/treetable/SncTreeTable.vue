<script setup lang="ts">
import { computed, ref, useSlots, watch } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { useSncLocale } from '../../config/plugin'
import {
  SncIcon,
  SncIconArrowDown,
  SncIconArrowUp,
  SncIconArrowUpDown,
  SncIconCheck,
  SncIconChevronDown,
  SncIconChevronRight,
  SncIconMinus,
  SncIconSpinner
} from '../../icons'
import { FilterMatchMode, type SncTreeNode } from '../../types'
import {
  matchesFilterMeta,
  matchFilterValue,
  resolveFieldData,
  type SncFilterMetaEntry
} from '../../utils/filters'
import { extractTableSchema, SncSlotRender, type ParsedColumn } from '../../utils/table-columns'
import {
  isNodePartialSelected,
  isNodeSelected,
  sortTreeNodes,
  toggleCheckboxTreeNode,
  type SncTreeExpandedKeys,
  type SncTreeSelectionKeys
} from '../../utils/tree'
import SncPaginator from '../paginator/SncPaginator.vue'
import type { SncPaginatorPageState } from '../paginator/types'
import type {
  SncTreeTablePassThroughSections,
  SncTreeTableProps,
  SncTreeTableSortEvent
} from './types'

defineOptions({
  name: 'SncTreeTable'
})

const props = withDefaults(defineProps<SncTreeTableProps>(), {
  value: () => [],
  scrollable: false,
  paginator: false,
  rows: 10,
  first: 0,
  lazy: false,
  removableSort: false,
  filterMode: 'lenient',
  rowHover: false,
  showGridlines: false,
  loading: false
})

const emit = defineEmits<{
  'update:expandedKeys': [keys: SncTreeExpandedKeys]
  'update:selectionKeys': [keys: SncTreeSelectionKeys]
  'update:first': [first: number]
  'update:rows': [rows: number]
  'update:sortField': [field: string | ((item: unknown) => unknown) | undefined]
  'update:sortOrder': [order: 1 | -1 | 0 | null]
  'node-expand': [node: SncTreeNode]
  'node-collapse': [node: SncTreeNode]
  'node-select': [node: SncTreeNode]
  'node-unselect': [node: SncTreeNode]
  page: [event: SncPaginatorPageState]
  sort: [event: SncTreeTableSortEvent]
}>()

const slots = useSlots()
const locale = useSncLocale()

const internalExpanded = ref<SncTreeExpandedKeys>({ ...(props.expandedKeys ?? {}) })
const internalSelection = ref<SncTreeSelectionKeys>({ ...(props.selectionKeys ?? {}) })
const internalFirst = ref(props.first)
const internalRows = ref(props.rows)
const internalSortField = ref<string | ((item: unknown) => unknown) | undefined>(props.sortField)
const internalSortOrder = ref<1 | -1 | 0 | null>(props.sortOrder ?? null)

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
watch(
  () => props.sortField,
  (next) => {
    internalSortField.value = next
  }
)
watch(
  () => props.sortOrder,
  (next) => {
    internalSortOrder.value = next ?? null
  }
)

const currentExpanded = computed(() => props.expandedKeys ?? internalExpanded.value)
const currentSelection = computed(() => props.selectionKeys ?? internalSelection.value)

const schema = computed(() => extractTableSchema(slots.default ? slots.default() : []))
const columns = computed(() => schema.value.columns)
const headerGroups = computed(() => schema.value.headerGroups)
const hasExpanderColumn = computed(() => columns.value.some((c) => Boolean(c.props.expander)))

function nodeMatchesFilters(node: SncTreeNode): boolean {
  if (!props.filters) return true
  const entries = Object.entries(props.filters)
  if (entries.length === 0) return true

  for (const [field, rule] of entries) {
    if (rule === undefined || rule === null || rule === '') continue

    if (field === 'global') {
      const query = typeof rule === 'string' ? rule : (rule as { value?: unknown }).value
      if (query === undefined || query === null || query === '') continue
      const colFields = columns.value
        .map((c) => c.props.field)
        .filter((f): f is string => Boolean(f))
      const matched = colFields.some((f) =>
        matchFilterValue(resolveFieldData(node.data, f), query, FilterMatchMode.CONTAINS)
      )
      if (!matched) return false
      continue
    }

    const fieldVal = resolveFieldData(node.data, field)
    if (typeof rule === 'string') {
      if (!matchFilterValue(fieldVal, rule, FilterMatchMode.CONTAINS)) return false
    } else if (!matchesFilterMeta(fieldVal, rule as SncFilterMetaEntry)) {
      return false
    }
  }
  return true
}

function filterTreeByTableFilters(nodes: SncTreeNode[]): SncTreeNode[] {
  const hasFilters =
    props.filters &&
    Object.values(props.filters).some((v) => {
      if (typeof v === 'string') return v.trim().length > 0
      if (v && typeof v === 'object') {
        if ('constraints' in v && Array.isArray(v.constraints)) {
          return v.constraints.some(
            (c) => c.value !== null && c.value !== undefined && c.value !== ''
          )
        }
        if ('value' in v) {
          return v.value !== null && v.value !== undefined && v.value !== ''
        }
      }
      return Boolean(v)
    })
  if (!hasFilters) return nodes

  const walk = (list: SncTreeNode[]): SncTreeNode[] => {
    const out: SncTreeNode[] = []
    for (const node of list) {
      const selfMatches = nodeMatchesFilters(node)
      const filteredChildren = node.children && node.children.length > 0 ? walk(node.children) : []
      if (props.filterMode === 'lenient') {
        if (selfMatches) {
          out.push(node)
        } else if (filteredChildren.length > 0) {
          out.push({ ...node, children: filteredChildren })
        }
      } else {
        if (selfMatches || filteredChildren.length > 0) {
          out.push({ ...node, children: filteredChildren })
        }
      }
    }
    return out
  }

  return walk(nodes)
}

const processedRoots = computed<SncTreeNode[]>(() => {
  const source = props.value ?? []
  if (props.lazy) return source
  const filtered = filterTreeByTableFilters(source)
  return sortTreeNodes(
    filtered,
    internalSortField.value,
    internalSortOrder.value,
    props.multiSortMeta
  )
})

const effectiveTotalRecords = computed(() =>
  props.lazy ? (props.totalRecords ?? processedRoots.value.length) : processedRoots.value.length
)

const pagedRoots = computed<SncTreeNode[]>(() => {
  if (!props.paginator || props.lazy) return processedRoots.value
  return processedRoots.value.slice(internalFirst.value, internalFirst.value + internalRows.value)
})

interface FlattenedTreeRow {
  node: SncTreeNode
  level: number
  isLeaf: boolean
  expanded: boolean
}

const flattenedRows = computed<FlattenedTreeRow[]>(() => {
  const out: FlattenedTreeRow[] = []
  const walk = (list: SncTreeNode[], level: number): void => {
    for (const node of list) {
      const hasChildren = Boolean(node.children && node.children.length > 0)
      const isLeaf = node.leaf !== undefined ? node.leaf : !hasChildren
      const expanded = Boolean(currentExpanded.value[node.key])
      out.push({ node, level, isLeaf, expanded })
      if (hasChildren && expanded && node.children) {
        walk(node.children, level + 1)
      }
    }
  }
  walk(pagedRoots.value, 0)
  return out
})

function toggleExpand(event: Event, node: SncTreeNode): void {
  event.stopPropagation()
  const next: SncTreeExpandedKeys = { ...currentExpanded.value }
  if (next[node.key]) {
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

function onRowClick(node: SncTreeNode): void {
  if (!props.selectionMode || node.selectable === false) return

  if (props.selectionMode === 'checkbox') {
    const { keys, checked } = toggleCheckboxTreeNode(props.value, node, currentSelection.value)
    internalSelection.value = keys
    emit('update:selectionKeys', keys)
    if (checked) emit('node-select', node)
    else emit('node-unselect', node)
    return
  }

  const selected = isNodeSelected(node.key, currentSelection.value)
  if (props.selectionMode === 'single') {
    const next: SncTreeSelectionKeys = selected ? {} : { [node.key]: true }
    internalSelection.value = next
    emit('update:selectionKeys', next)
    if (selected) emit('node-unselect', node)
    else emit('node-select', node)
    return
  }

  const next: SncTreeSelectionKeys = { ...currentSelection.value }
  if (selected) {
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

function getColumnSortField(col: ParsedColumn): string | ((item: unknown) => unknown) | undefined {
  return col.props.sortField ?? col.props.field
}

function getColumnSortOrder(col: ParsedColumn): 1 | -1 | 0 {
  const field = getColumnSortField(col)
  if (!field) return 0
  return internalSortField.value === field ? (internalSortOrder.value ?? 0) : 0
}

function onSortHeaderClick(event: MouseEvent, col: ParsedColumn): void {
  if (!col.props.sortable) return
  const field = getColumnSortField(col)
  if (!field) return

  let nextOrder: 1 | -1 | 0 = 1
  if (internalSortField.value === field) {
    if (internalSortOrder.value === 1) nextOrder = -1
    else if (internalSortOrder.value === -1) nextOrder = props.removableSort ? 0 : 1
  }

  internalSortField.value = nextOrder === 0 ? undefined : field
  internalSortOrder.value = nextOrder
  emit('update:sortField', internalSortField.value)
  emit('update:sortOrder', nextOrder)
  emit('sort', {
    originalEvent: event,
    sortField: internalSortField.value,
    sortOrder: nextOrder
  })
}

function onPage(state: SncPaginatorPageState): void {
  internalFirst.value = state.first
  internalRows.value = state.rows
  emit('update:first', state.first)
  emit('update:rows', state.rows)
  emit('page', state)
}

const containerStyle = computed(() => {
  if (!props.scrollable || !props.scrollHeight || props.scrollHeight === 'flex') return undefined
  return { maxHeight: props.scrollHeight }
})

const { pt } = usePassThrough<SncTreeTablePassThroughSections, SncTreeTableProps>('treetable', {
  props,
  pt: () => props.pt,
  state: () => ({ loading: props.loading })
})
</script>

<template>
  <div
    v-bind="
      pt('root', {
        class: [
          'snc-treetable',
          {
            'snc-treetable-scrollable': scrollable,
            'snc-treetable-gridlines': showGridlines,
            'snc-treetable-hoverable': rowHover || Boolean(selectionMode),
            'snc-treetable-sm': size === 'small',
            'snc-treetable-lg': size === 'large'
          }
        ]
      })
    "
  >
    <div v-if="loading" v-bind="pt('mask', { class: 'snc-treetable-mask' })">
      <slot name="loading">
        <SncIcon
          :icon="SncIconSpinner"
          spin
          :size="32"
          v-bind="pt('loadingIcon', { class: 'snc-treetable-loading-icon' })"
        />
      </slot>
    </div>

    <div v-if="$slots.header" v-bind="pt('header', { class: 'snc-treetable-header' })">
      <slot name="header" />
    </div>

    <div
      v-bind="
        pt('tableContainer', {
          class: 'snc-treetable-table-container',
          style: containerStyle
        })
      "
    >
      <table
        role="treegrid"
        :aria-label="ariaLabel"
        v-bind="pt('table', { class: 'snc-treetable-table' })"
      >
        <thead v-bind="pt('thead', { class: 'snc-treetable-thead' })">
          <template v-if="headerGroups.length > 0">
            <tr
              v-for="row in headerGroups"
              :key="row.key"
              v-bind="pt('headerRow', { class: 'snc-treetable-header-row' })"
            >
              <th
                v-for="col in row.columns"
                :key="col.key"
                :colspan="col.props.colspan"
                :rowspan="col.props.rowspan"
                v-bind="
                  pt('headerCell', {
                    class: [
                      'snc-treetable-header-cell',
                      col.props.class,
                      col.props.headerClass,
                      {
                        'snc-treetable-sortable-column': col.props.sortable,
                        'snc-treetable-column-sorted': getColumnSortOrder(col) !== 0
                      }
                    ],
                    style: [col.props.style, col.props.headerStyle]
                  })
                "
                @click="onSortHeaderClick($event, col)"
              >
                <div
                  v-bind="
                    pt('columnHeaderContent', { class: 'snc-treetable-column-header-content' })
                  "
                >
                  <SncSlotRender
                    v-if="col.slots.header"
                    :slot-fn="col.slots.header"
                    :slot-props="{ column: col.props }"
                  />
                  <span v-else>{{ col.props.header }}</span>
                </div>
              </th>
            </tr>
          </template>
          <tr v-else v-bind="pt('headerRow', { class: 'snc-treetable-header-row' })">
            <th
              v-for="col in columns"
              :key="col.key"
              :aria-sort="
                col.props.sortable
                  ? getColumnSortOrder(col) === 1
                    ? 'ascending'
                    : getColumnSortOrder(col) === -1
                      ? 'descending'
                      : 'none'
                  : undefined
              "
              v-bind="
                pt('headerCell', {
                  class: [
                    'snc-treetable-header-cell',
                    col.props.class,
                    col.props.headerClass,
                    {
                      'snc-treetable-sortable-column': col.props.sortable,
                      'snc-treetable-column-sorted': getColumnSortOrder(col) !== 0
                    }
                  ],
                  style: [col.props.style, col.props.headerStyle]
                })
              "
              @click="onSortHeaderClick($event, col)"
            >
              <div
                v-bind="pt('columnHeaderContent', { class: 'snc-treetable-column-header-content' })"
              >
                <SncSlotRender
                  v-if="col.slots.header"
                  :slot-fn="col.slots.header"
                  :slot-props="{ column: col.props }"
                />
                <span v-else>{{ col.props.header }}</span>
                <span v-if="col.props.sortable" class="snc-treetable-sort-icon">
                  <SncIcon
                    :icon="
                      getColumnSortOrder(col) === 1
                        ? SncIconArrowUp
                        : getColumnSortOrder(col) === -1
                          ? SncIconArrowDown
                          : SncIconArrowUpDown
                    "
                    :size="14"
                  />
                </span>
              </div>
            </th>
          </tr>
        </thead>

        <tbody v-bind="pt('tbody', { class: 'snc-treetable-tbody' })">
          <template v-if="flattenedRows.length > 0">
            <tr
              v-for="row in flattenedRows"
              :key="row.node.key"
              :aria-level="row.level + 1"
              :aria-expanded="!row.isLeaf ? row.expanded : undefined"
              :aria-selected="
                selectionMode
                  ? isNodeSelected(row.node.key, currentSelection)
                    ? 'true'
                    : 'false'
                  : undefined
              "
              v-bind="
                pt(
                  'bodyRow',
                  {
                    class: [
                      'snc-treetable-body-row',
                      rowClass ? rowClass(row.node) : undefined,
                      {
                        'snc-treetable-row-selected':
                          selectionMode !== 'checkbox' &&
                          isNodeSelected(row.node.key, currentSelection)
                      }
                    ]
                  },
                  { node: row.node, level: row.level }
                )
              "
              @click="onRowClick(row.node)"
            >
              <td
                v-for="(col, colIdx) in columns"
                :key="col.key"
                v-bind="
                  pt(
                    'bodyCell',
                    {
                      class: ['snc-treetable-body-cell', col.props.class, col.props.bodyClass],
                      style: [col.props.style, col.props.bodyStyle]
                    },
                    { node: row.node, column: col.props }
                  )
                "
              >
                <div
                  v-if="col.props.expander || (colIdx === 0 && !hasExpanderColumn)"
                  class="snc-treetable-body-cell-content"
                  :style="{ paddingInlineStart: `${row.level * 1.25}rem` }"
                >
                  <button
                    type="button"
                    :disabled="row.isLeaf"
                    :aria-hidden="row.isLeaf ? 'true' : undefined"
                    :aria-label="row.expanded ? locale.aria.collapseRow : locale.aria.expandRow"
                    v-bind="
                      pt('nodeToggleButton', {
                        class: [
                          'snc-treetable-node-toggle-button',
                          { 'snc-treetable-node-toggle-hidden': row.isLeaf }
                        ]
                      })
                    "
                    @click="toggleExpand($event, row.node)"
                  >
                    <SncIcon :icon="row.expanded ? SncIconChevronDown : SncIconChevronRight" />
                  </button>

                  <span
                    v-if="selectionMode === 'checkbox'"
                    role="checkbox"
                    :aria-checked="
                      isNodePartialSelected(row.node.key, currentSelection)
                        ? 'mixed'
                        : isNodeSelected(row.node.key, currentSelection)
                          ? 'true'
                          : 'false'
                    "
                    v-bind="
                      pt('nodeCheckbox', {
                        class: [
                          'snc-treetable-node-checkbox',
                          {
                            'snc-treetable-node-checkbox-checked':
                              isNodeSelected(row.node.key, currentSelection) ||
                              isNodePartialSelected(row.node.key, currentSelection)
                          }
                        ]
                      })
                    "
                  >
                    <SncIcon
                      v-if="isNodeSelected(row.node.key, currentSelection)"
                      :icon="SncIconCheck"
                      :size="12"
                      :stroke-width="3"
                    />
                    <SncIcon
                      v-else-if="isNodePartialSelected(row.node.key, currentSelection)"
                      :icon="SncIconMinus"
                      :size="12"
                      :stroke-width="3"
                    />
                  </span>

                  <SncSlotRender
                    v-if="col.slots.body"
                    :slot-fn="col.slots.body"
                    :slot-props="{ node: row.node, column: col.props }"
                  />
                  <span v-else>{{ resolveFieldData(row.node.data, col.props.field) }}</span>
                </div>

                <template v-else>
                  <SncSlotRender
                    v-if="col.slots.body"
                    :slot-fn="col.slots.body"
                    :slot-props="{ node: row.node, column: col.props }"
                  />
                  <template v-else>
                    {{ resolveFieldData(row.node.data, col.props.field) }}
                  </template>
                </template>
              </td>
            </tr>
          </template>

          <tr v-else v-bind="pt('emptyMessage', { class: 'snc-treetable-empty-message' })">
            <td :colspan="Math.max(1, columns.length)">
              <slot name="empty">{{ locale.emptyMessage }}</slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <SncPaginator
      v-if="paginator"
      :first="internalFirst"
      :rows="internalRows"
      :total-records="effectiveTotalRecords"
      :rows-per-page-options="rowsPerPageOptions"
      class="snc-treetable-paginator"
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

    <div v-if="$slots.footer" v-bind="pt('footer', { class: 'snc-treetable-footer' })">
      <slot name="footer" />
    </div>
  </div>
</template>
