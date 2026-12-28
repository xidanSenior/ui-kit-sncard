import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import type { SncTreeNode } from '../../types'
import SncTreeSelect from './SncTreeSelect.vue'

const nodes: SncTreeNode[] = [
  {
    key: '0',
    label: 'Отделы',
    children: [
      { key: '0-0', label: 'Разработка' },
      { key: '0-1', label: 'Дизайн' }
    ]
  }
]

describe('SncTreeSelect', () => {
  it('открывает дерево, выбирает узел в single-режиме и очищает через showClear', async () => {
    const wrapper = mount(SncTreeSelect, {
      props: {
        modelValue: null,
        options: nodes,
        placeholder: 'Выберите отдел',
        showClear: true,
        appendTo: 'self',
        pt: { root: 'ts-root' }
      }
    })

    expect(wrapper.classes()).toContain('ts-root')
    expect(wrapper.find('.snc-treeselect-label').text()).toBe('Выберите отдел')

    await wrapper.trigger('click')
    expect(wrapper.find('.snc-treeselect-overlay').exists()).toBe(true)

    await wrapper.find('.snc-tree-node-content').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([{ '0': true }])
    expect(wrapper.find('.snc-treeselect-overlay').exists()).toBe(false)

    await wrapper.setProps({ modelValue: { '0': true } })
    expect(wrapper.find('.snc-treeselect-label').text()).toBe('Отделы')

    await wrapper.find('.snc-treeselect-clear-button').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([null])
  })

  it('отображает чипы при display="chip" и удаляет чип по клику', async () => {
    const wrapper = mount(SncTreeSelect, {
      props: {
        modelValue: { '0-0': { checked: true }, '0-1': { checked: true }, '0': { checked: true } },
        options: nodes,
        selectionMode: 'checkbox',
        display: 'chip',
        appendTo: 'self'
      }
    })

    expect(wrapper.findAll('.snc-treeselect-chip')).toHaveLength(3)
    await wrapper.findAll('.snc-treeselect-chip-remove')[1]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
  })
})
