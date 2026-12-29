import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import type { SncTreeNode } from '../../types'
import SncTree from './SncTree.vue'

const sampleTree: SncTreeNode[] = [
  {
    key: '0',
    label: 'Документы',
    children: [
      { key: '0-0', label: 'Договор.pdf' },
      { key: '0-1', label: 'Счёт.xlsx' }
    ]
  },
  {
    key: '1',
    label: 'Архив',
    children: [{ key: '1-0', label: '2025.zip' }]
  }
]

describe('SncTree', () => {
  it('раскрывает узлы, фильтрует (lenient/strict) и выбирает чекбоксами с каскадом', async () => {
    const wrapper = mount(SncTree, {
      props: {
        value: sampleTree,
        selectionMode: 'checkbox',
        filter: true,
        pt: { root: 'tree-custom' }
      }
    })

    expect(wrapper.classes()).toContain('tree-custom')
    expect(wrapper.findAll('.snc-tree-node')).toHaveLength(2)

    // Раскрываем первый узел
    await wrapper.find('.snc-tree-node-toggle-button').trigger('click')
    expect(wrapper.emitted('node-expand')?.[0]?.[0]).toMatchObject({ key: '0' })
    expect(wrapper.findAll('.snc-tree-node')).toHaveLength(4)

    // Выбор первого дочернего узла переводит родителя в partialChecked
    const rows = wrapper.findAll('.snc-tree-node-content')
    await rows[1]?.trigger('click')
    const keys1 = wrapper.emitted('update:selectionKeys')?.[0]?.[0] as Record<
      string,
      { checked?: boolean; partialChecked?: boolean }
    >
    expect(keys1['0-0']).toEqual({ checked: true, partialChecked: false })
    expect(keys1['0']).toEqual({ checked: false, partialChecked: true })

    // Выбор второго дочернего узла делает родителя полностью checked
    await rows[2]?.trigger('click')
    const keys2 = wrapper.emitted('update:selectionKeys')?.[1]?.[0] as Record<
      string,
      { checked?: boolean; partialChecked?: boolean }
    >
    expect(keys2['0']).toEqual({ checked: true, partialChecked: false })

    // Фильтрация
    await wrapper.find('.snc-tree-filter-input').setValue('2025')
    expect(wrapper.text()).toContain('Архив')
    expect(wrapper.text()).toContain('2025.zip')
    expect(wrapper.text()).not.toContain('Договор.pdf')
  })

  it('различает filterMode="strict" и "lenient" при фильтрации родительского узла', async () => {
    const lenientWrapper = mount(SncTree, {
      props: {
        value: sampleTree,
        filter: true,
        filterMode: 'lenient',
        expandedKeys: { '0': true }
      }
    })
    await lenientWrapper.find('.snc-tree-filter-input').setValue('Документы')
    // В lenient совпадение родителя сохраняет его дочерние узлы
    expect(lenientWrapper.text()).toContain('Документы')
    expect(lenientWrapper.text()).toContain('Договор.pdf')

    const strictWrapper = mount(SncTree, {
      props: {
        value: sampleTree,
        filter: true,
        filterMode: 'strict',
        expandedKeys: { '0': true }
      }
    })
    await strictWrapper.find('.snc-tree-filter-input').setValue('Документы')
    // В strict несовпадающие дети отсеиваются
    expect(strictWrapper.text()).toContain('Документы')
    expect(strictWrapper.text()).not.toContain('Договор.pdf')
  })

  it('корректно выбирает и снимает родителя в checkbox-режиме при наличии потомков с selectable: false', async () => {
    const treeWithDisabledChild: SncTreeNode[] = [
      {
        key: '0',
        label: 'Папка',
        children: [
          { key: '0-0', label: 'Доступный' },
          { key: '0-1', label: 'Заблокированный', selectable: false }
        ]
      }
    ]

    const wrapper = mount(SncTree, {
      props: {
        value: treeWithDisabledChild,
        selectionMode: 'checkbox',
        expandedKeys: { '0': true }
      }
    })

    const parentRow = wrapper.findAll('.snc-tree-node-content')[0]!
    await parentRow.trigger('click')
    const keys1 = wrapper.emitted('update:selectionKeys')?.[0]?.[0] as Record<
      string,
      { checked?: boolean; partialChecked?: boolean }
    >
    expect(keys1['0-0']).toEqual({ checked: true, partialChecked: false })
    expect(keys1['0-1']).toBeUndefined()
    // Все выбираемые потомки выбраны -> родитель должен быть checked, а не застрять в partialChecked
    expect(keys1['0']).toEqual({ checked: true, partialChecked: false })

    // Повторный клик снимает выделение с родителя и доступного потомка
    await parentRow.trigger('click')
    const keys2 = wrapper.emitted('update:selectionKeys')?.[1]?.[0] as Record<
      string,
      { checked?: boolean; partialChecked?: boolean }
    >
    expect(keys2['0']).toBeUndefined()
    expect(keys2['0-0']).toBeUndefined()
  })
})
