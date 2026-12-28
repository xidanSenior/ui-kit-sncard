import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { SncIconPlus, SncIconTrash } from '../../icons'
import SncMenu from './SncMenu.vue'

describe('SncMenu', () => {
  it('рендерит группы, разделители и вызывает command в inline-режиме', async () => {
    const onCreate = vi.fn()
    const wrapper = mount(SncMenu, {
      props: {
        pt: { root: 'menu-inline' },
        model: [
          {
            label: 'Документы',
            items: [
              { label: 'Создать', icon: SncIconPlus, command: onCreate },
              { separator: true },
              { label: 'Удалить', icon: SncIconTrash, disabled: true }
            ]
          }
        ]
      }
    })

    expect(wrapper.classes()).toContain('menu-inline')
    expect(wrapper.find('.snc-menu-submenu-label').text()).toBe('Документы')
    expect(wrapper.find('[role="separator"]').exists()).toBe(true)

    const buttons = wrapper.findAll('button[role="menuitem"]')
    expect(buttons).toHaveLength(2)
    await buttons[0]?.trigger('click')
    expect(onCreate).toHaveBeenCalledTimes(1)

    await buttons[1]?.trigger('click')
    expect(onCreate).toHaveBeenCalledTimes(1)
  })

  it('работает в popup-режиме: toggle/show/hide, Esc и автозакрытие по клику', async () => {
    const onAction = vi.fn()
    const wrapper = mount(SncMenu, {
      props: {
        popup: true,
        appendTo: 'self',
        model: [{ label: 'Действие', command: onAction }]
      }
    })

    expect(wrapper.find('.snc-menu-overlay').exists()).toBe(false)

    const anchor = document.createElement('button')
    wrapper.vm.toggle(undefined, anchor)
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.snc-menu-overlay').exists()).toBe(true)
    expect(wrapper.emitted('show')).toHaveLength(1)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.snc-menu-overlay').exists()).toBe(false)
    expect(wrapper.emitted('hide')).toHaveLength(1)

    wrapper.vm.show(undefined, anchor)
    await wrapper.vm.$nextTick()
    await wrapper.find('button[role="menuitem"]').trigger('click')
    expect(onAction).toHaveBeenCalledTimes(1)
    expect(wrapper.find('.snc-menu-overlay').exists()).toBe(false)
  })
})
