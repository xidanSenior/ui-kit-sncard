import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SncDataView from './SncDataView.vue'

describe('SncDataView', () => {
  const items = [
    { id: 1, title: 'Элемент B' },
    { id: 2, title: 'Элемент A' },
    { id: 3, title: 'Элемент C' }
  ]

  it('переключает layout (list/grid), сортирует и пагинирует элементы', async () => {
    const wrapper = mount(SncDataView, {
      props: {
        value: items,
        layout: 'list',
        paginator: true,
        rows: 2,
        sortField: 'title',
        sortOrder: 1,
        pt: { root: 'dv-root' }
      },
      slots: {
        list: `<template #list="{ items }"><div class="list-view">{{ items.map(i => i.title).join(',') }}</div></template>`,
        grid: `<template #grid="{ items }"><div class="grid-view">{{ items.length }}</div></template>`
      }
    })

    expect(wrapper.classes()).toContain('dv-root')
    expect(wrapper.find('.list-view').text()).toBe('Элемент A,Элемент B')

    await wrapper.find('.snc-paginator-next').trigger('click')
    expect(wrapper.find('.list-view').text()).toBe('Элемент C')

    await wrapper.setProps({ layout: 'grid' })
    expect(wrapper.find('.grid-view').text()).toBe('1')

    await wrapper.find('.snc-paginator-first').trigger('click')
    expect(wrapper.find('.grid-view').text()).toBe('2')
  })

  it('показывает #empty при пустом массиве', () => {
    const wrapper = mount(SncDataView, {
      props: { value: [] },
      slots: { empty: '<span class="empty-box">Пусто</span>' }
    })
    expect(wrapper.find('.empty-box').text()).toBe('Пусто')
  })
})
