import { Comment, Fragment, isVNode, type FunctionalComponent, type Slot, type VNode } from 'vue'
import type { SncColumnProps } from '../components/column/types'

/** Функциональный рендерер для вызова слотов декларативных <SncColumn> без лишних обёрток (совместим с SSR). */
export const SncSlotRender: FunctionalComponent<{
  slotFn?: Slot
  slotProps?: Record<string, unknown>
}> = (props) => (typeof props.slotFn === 'function' ? props.slotFn(props.slotProps ?? {}) : null)

SncSlotRender.props = ['slotFn', 'slotProps']

export interface ParsedColumn {
  key: string
  props: SncColumnProps
  slots: Record<string, Slot | undefined>
}

export interface ParsedRow {
  key: string
  columns: ParsedColumn[]
}

export interface ParsedTableSchema {
  columns: ParsedColumn[]
  headerGroups: ParsedRow[]
  footerGroups: ParsedRow[]
}

function getComponentName(vnode: VNode): string | undefined {
  if (typeof vnode.type === 'object' && vnode.type !== null && 'name' in vnode.type) {
    return (vnode.type as { name?: string }).name
  }
  return undefined
}

function getVNodeChildren(vnode: VNode): VNode[] {
  if (Array.isArray(vnode.children)) {
    return vnode.children.filter((child): child is VNode => isVNode(child))
  }
  if (
    vnode.children &&
    typeof vnode.children === 'object' &&
    'default' in vnode.children &&
    typeof (vnode.children as Record<string, unknown>).default === 'function'
  ) {
    const result = ((vnode.children as Record<string, Slot>).default?.() ?? []) as VNode[]
    return result.filter((child): child is VNode => isVNode(child))
  }
  return []
}

function flattenVNodes(nodes: VNode[]): VNode[] {
  const out: VNode[] = []
  for (const node of nodes) {
    if (!isVNode(node) || node.type === Comment) continue
    if (node.type === Fragment && Array.isArray(node.children)) {
      out.push(...flattenVNodes(node.children.filter((child): child is VNode => isVNode(child))))
    } else {
      out.push(node)
    }
  }
  return out
}

const BOOLEAN_COLUMN_PROPS = new Set([
  'sortable',
  'expander',
  'rowEditor',
  'rowReorder',
  'exportable',
  'frozen',
  'hidden',
  'showFilterMenu',
  'showClearButton',
  'showApplyButton'
])

function toParsedColumn(vnode: VNode, index: number): ParsedColumn {
  const rawProps = (vnode.props ?? {}) as Record<string, unknown>
  // Нормализуем kebab-case атрибуты, которые Vue передаёт в VNode.props при шаблонных декларациях
  const normalized: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(rawProps)) {
    const camel = k.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase())
    normalized[camel] = v === '' && BOOLEAN_COLUMN_PROPS.has(camel) ? true : v
  }
  const colProps = normalized as unknown as SncColumnProps
  const rawSlots: Record<string, Slot | undefined> = {}
  if (vnode.children && typeof vnode.children === 'object' && !Array.isArray(vnode.children)) {
    for (const [slotName, slotVal] of Object.entries(vnode.children as Record<string, unknown>)) {
      if (typeof slotVal === 'function') {
        rawSlots[slotName] = slotVal as Slot
      }
    }
  }
  const baseKey = colProps.columnKey ?? colProps.field
  const key =
    baseKey !== undefined && baseKey !== ''
      ? String(baseKey)
      : colProps.header
        ? `${colProps.header}-${index}`
        : `col-${index}`
  return { key, props: colProps, slots: rawSlots }
}

/** Разбирает декларативные VNode <SncColumn>, <SncColumnGroup> и <SncRow> из default-слота таблицы. */
export function extractTableSchema(slotNodes: VNode[]): ParsedTableSchema {
  const columns: ParsedColumn[] = []
  const headerGroups: ParsedRow[] = []
  const footerGroups: ParsedRow[] = []

  const flat = flattenVNodes(slotNodes)
  flat.forEach((vnode, idx) => {
    const name = getComponentName(vnode)
    if (name === 'SncColumn') {
      const col = toParsedColumn(vnode, idx)
      if (!col.props.hidden) {
        columns.push(col)
      }
      return
    }

    if (name === 'SncColumnGroup') {
      const groupType = (vnode.props?.type as string | undefined) ?? 'header'
      const groupChildren = flattenVNodes(getVNodeChildren(vnode))
      groupChildren.forEach((rowNode, rowIdx) => {
        if (getComponentName(rowNode) !== 'SncRow') return
        const rowCols = flattenVNodes(getVNodeChildren(rowNode))
          .filter((c) => getComponentName(c) === 'SncColumn')
          .map((c, cIdx) => toParsedColumn(c, cIdx))
          .filter((c) => !c.props.hidden)

        const parsedRow: ParsedRow = {
          key: `row-${groupType}-${rowIdx}`,
          columns: rowCols
        }
        if (groupType === 'footer') {
          footerGroups.push(parsedRow)
        } else {
          headerGroups.push(parsedRow)
        }
      })
    }
  })

  return { columns, headerGroups, footerGroups }
}
