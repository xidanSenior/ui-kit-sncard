import type { SncTreeNode } from '../types'
import { compareValues, resolveFieldData, type SncSortMeta } from './filters'

/** Состояние выбора узла в режиме checkbox. */
export interface SncTreeCheckboxState {
  checked?: boolean
  partialChecked?: boolean
}

/** Словарь выбранных ключей дерева (совместим с PrimeVue Tree / TreeSelect / TreeTable). */
export type SncTreeSelectionKeys = Record<string, boolean | SncTreeCheckboxState>

/** Словарь раскрытых ключей дерева. */
export type SncTreeExpandedKeys = Record<string, boolean>

/** Проверяет, полностью ли выбран узел. */
export function isNodeSelected(key: string, selectionKeys?: SncTreeSelectionKeys | null): boolean {
  if (!selectionKeys) return false
  const entry = selectionKeys[key]
  if (typeof entry === 'boolean') return entry
  return Boolean(entry?.checked)
}

/** Проверяет, находится ли узел в частично выбранном состоянии (indeterminate). */
export function isNodePartialSelected(
  key: string,
  selectionKeys?: SncTreeSelectionKeys | null
): boolean {
  if (!selectionKeys) return false
  const entry = selectionKeys[key]
  if (!entry || typeof entry === 'boolean') return false
  return Boolean(entry.partialChecked) && !entry.checked
}

function setSubtreeSelection(
  node: SncTreeNode,
  checked: boolean,
  keys: SncTreeSelectionKeys
): void {
  if (node.selectable !== false) {
    if (checked) {
      keys[node.key] = { checked: true, partialChecked: false }
    } else {
      delete keys[node.key]
    }
  }
  if (node.children) {
    for (const child of node.children) {
      setSubtreeSelection(child, checked, keys)
    }
  }
}

function syncAncestorStates(
  nodes: SncTreeNode[],
  keys: SncTreeSelectionKeys
): { checked: boolean; partial: boolean; selectableCount: number } {
  let selectableTotal = 0
  let checkedCount = 0
  let partialCount = 0

  for (const node of nodes) {
    const isSelectable = node.selectable !== false
    if (node.children && node.children.length > 0) {
      const childSummary = syncAncestorStates(node.children, keys)
      if (isSelectable) {
        selectableTotal++
        if (childSummary.selectableCount > 0) {
          if (childSummary.checked) {
            keys[node.key] = { checked: true, partialChecked: false }
            checkedCount++
          } else if (childSummary.partial) {
            keys[node.key] = { checked: false, partialChecked: true }
            partialCount++
          } else {
            delete keys[node.key]
          }
        } else if (isNodeSelected(node.key, keys)) {
          checkedCount++
        }
      } else {
        delete keys[node.key]
        if (childSummary.selectableCount > 0) {
          selectableTotal++
          if (childSummary.checked) checkedCount++
          else if (childSummary.partial) partialCount++
        }
      }
    } else if (isSelectable) {
      selectableTotal++
      if (isNodeSelected(node.key, keys)) {
        checkedCount++
      }
    }
  }

  const allChecked = selectableTotal > 0 && checkedCount === selectableTotal
  const anySelected = checkedCount > 0 || partialCount > 0
  return { checked: allChecked, partial: !allChecked && anySelected, selectableCount: selectableTotal }
}

/** Переключает чекбокс узла с каскадным распространением вниз на потомков и вверх на родителей. */
export function toggleCheckboxTreeNode(
  rootNodes: SncTreeNode[],
  targetNode: SncTreeNode,
  currentKeys?: SncTreeSelectionKeys | null
): { keys: SncTreeSelectionKeys; checked: boolean } {
  const nextKeys: SncTreeSelectionKeys = { ...(currentKeys ?? {}) }
  const currentlyChecked = isNodeSelected(targetNode.key, nextKeys)
  const nextChecked = !currentlyChecked

  setSubtreeSelection(targetNode, nextChecked, nextKeys)
  syncAncestorStates(rootNodes, nextKeys)

  return { keys: nextKeys, checked: nextChecked }
}

/** Возвращает все полностью выбранные узлы дерева в порядке обхода. */
export function findSelectedNodes(
  nodes: SncTreeNode[],
  selectionKeys?: SncTreeSelectionKeys | null
): SncTreeNode[] {
  const result: SncTreeNode[] = []
  if (!selectionKeys) return result

  const walk = (list: SncTreeNode[]): void => {
    for (const node of list) {
      if (isNodeSelected(node.key, selectionKeys)) {
        result.push(node)
      }
      if (node.children && node.children.length > 0) {
        walk(node.children)
      }
    }
  }

  walk(nodes)
  return result
}

/** Фильтрует дерево в режимах lenient (сохраняет потомков совпавшего узла) или strict. */
export function filterTreeNodes(
  nodes: SncTreeNode[],
  query: string,
  filterBy: string = 'label',
  filterMode: 'lenient' | 'strict' = 'lenient'
): SncTreeNode[] {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return nodes

  const fields = filterBy
    .split(',')
    .map((f) => f.trim())
    .filter(Boolean)

  const matchesNode = (node: SncTreeNode): boolean =>
    fields.some((field) => {
      const direct = resolveFieldData(node, field)
      const fromData = direct === undefined ? resolveFieldData(node.data, field) : direct
      if (fromData === undefined || fromData === null) return false
      return String(fromData).toLowerCase().includes(normalized)
    })

  const filterList = (list: SncTreeNode[]): SncTreeNode[] => {
    const out: SncTreeNode[] = []
    for (const node of list) {
      const selfMatches = matchesNode(node)
      const filteredChildren =
        node.children && node.children.length > 0 ? filterList(node.children) : []

      if (filterMode === 'lenient') {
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

  return filterList(nodes)
}

/** Рекурсивно сортирует узлы дерева на каждом уровне вложенности (по node.data или node). */
export function sortTreeNodes(
  nodes: SncTreeNode[],
  sortField?: string | ((item: unknown) => unknown),
  sortOrder?: number | null,
  multiSortMeta?: SncSortMeta[] | null
): SncTreeNode[] {
  const hasMulti = Boolean(multiSortMeta && multiSortMeta.some((m) => m.field && m.order !== 0))
  if (!hasMulti && (!sortField || !sortOrder)) return nodes

  const getNodeValue = (
    node: SncTreeNode,
    field: string | ((item: unknown) => unknown)
  ): unknown => {
    const fromData = resolveFieldData(node.data, field)
    return fromData !== undefined ? fromData : resolveFieldData(node, field)
  }

  const sortLevel = (list: SncTreeNode[]): SncTreeNode[] => {
    const sorted = [...list].sort((a, b) => {
      if (hasMulti && multiSortMeta) {
        for (const meta of multiSortMeta) {
          if (!meta.field || meta.order === 0) continue
          const res = compareValues(
            getNodeValue(a, meta.field),
            getNodeValue(b, meta.field),
            meta.order
          )
          if (res !== 0) return res
        }
        return 0
      }
      return compareValues(getNodeValue(a, sortField!), getNodeValue(b, sortField!), sortOrder ?? 1)
    })

    return sorted.map((node) =>
      node.children && node.children.length > 0
        ? { ...node, children: sortLevel(node.children) }
        : node
    )
  }

  return sortLevel(nodes)
}
