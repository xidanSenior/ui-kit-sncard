import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SncSplitButton from './SncSplitButton.vue'

describe('SncSplitButton', () => {
  it('обрабатывает основной клик и открывает выпадающее меню действий', async () => {
    const onDelete = vi.fn()
    const wrapper = mount(SncSplitButton, {
      props: {
        label: 'Сохранить',
        severity: 'success',
        appendTo: 'self',
        pt: { root: 'sb-root' },
        model: [{ label: 'Сохранить как копию' }, { label: 'Удалить', command: onDelete }]
      }
    })

    expect(wrapper.classes()).toContain('sb-root')

    await wrapper.find('.snc-splitbutton-button').trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)

    await wrapper.find('.snc-splitbutton-dropdown').trigger('click')
    expect(wrapper.find('.snc-menu-overlay').exists()).toBe(true)

    const menuButtons = wrapper.findAll('button[role="menuitem"]')
    await menuButtons[1]?.trigger('click')
    expect(onDelete).toHaveBeenCalledTimes(1)
    expect(wrapper.find('.snc-menu-overlay').exists()).toBe(false)
  })
})
