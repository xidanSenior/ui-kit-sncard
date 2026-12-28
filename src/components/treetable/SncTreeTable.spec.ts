import { defineComponent, ref } from 'vue'
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import type { SncTreeNode } from '../../types'
import type { SncTreeExpandedKeys, SncTreeSelectionKeys } from '../../utils/tree'
import SncColumn from '../column/SncColumn.vue'
import SncTreeTable from './SncTreeTable.vue'
import type { SncTreeTableFilters } from './types'

const treeData: SncTreeNode[] = [
  {
    key: '0',
    data: { name: 'Бэкенд', size: 200 },
    children: [
      { key: '0-0', data: { name: 'API', size: 120 } },
      { key: '0-1', data: { name: 'DB', size: 80 } }
    ]
  },
  {
    key: '1',
    data: { name: 'Фронтенд', size: 150 },
    children: [{ key: '1-0', data: { name: 'UI Kit', size: 150 } }]
  }
]

describe('SncTreeTable', () => {
  it('раскрывает узлы, сортирует, фильтрует и поддерживает checkbox selection', async () => {
    const expandedKeys = ref<SncTreeExpandedKeys>({})
    const selectionKeys = ref<SncTreeSelectionKeys>({})
    const filters = ref<SncTreeTableFilters>({ name: '' })

    const Host = defineComponent({
      components: { SncTreeTable, SncColumn },
      setup() {
        return { nodes: treeData, expandedKeys, selectionKeys, filters }
      },
      template: `
        <SncTreeTable
          :value="nodes"
          v-model:expanded-keys="expandedKeys"
          v-model:selection-keys="selectionKeys"
          :filters="filters"
          selection-mode="checkbox"
          :pt="{ root: 'tt-root' }"
        >
          <SncColumn field="name" header="Раздел" expander sortable />
          <SncColumn field="size" header="Размер" sortable />
        </SncTreeTable>
      `
    })

    const wrapper = mount(Host)

    expect(wrapper.find('.snc-treetable').classes()).toContain('tt-root')
    expect(wrapper.findAll('.snc-treetable-body-row')).toHaveLength(2)

    // Раскрываем первый узел
    await wrapper.find('.snc-treetable-node-toggle-button').trigger('click')
    expect(expandedKeys.value).toEqual({ '0': true })
    expect(wrapper.findAll('.snc-treetable-body-row')).toHaveLength(4)

    // Выбираем дочерний узел — родитель становится partialChecked
    await wrapper.findAll('.snc-treetable-body-row')[1]?.trigger('click')
    expect(selectionKeys.value['0-0']).toEqual({ checked: true, partialChecked: false })
    expect(selectionKeys.value['0']).toEqual({ checked: false, partialChecked: true })

    // Сортировка по размеру (150 перед 200)
    await wrapper.findAll('.snc-treetable-header-cell')[1]?.trigger('click')
    expect(wrapper.findAll('.snc-treetable-body-row')[0]?.text()).toContain('Фронтенд')

    // Фильтрация
    filters.value = { name: 'UI Kit' }
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('.snc-treetable-body-row')).toHaveLength(1)
    expect(wrapper.text()).toContain('Фронтенд')
  })
})
