import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SncBreadcrumb from './SncBreadcrumb.vue'

describe('SncBreadcrumb', () => {
  it('рендерит home, пункты с разделителями, command и слот #separator', async () => {
    const onHome = vi.fn()
    const wrapper = mount(SncBreadcrumb, {
      props: {
        home: { command: onHome },
        model: [
          { label: 'Каталог', url: '/catalog' },
          { label: 'Скрытый', visible: false },
          { label: 'Товар' }
        ],
        pt: { root: 'bc-root' }
      },
      slots: {
        separator: '<span class="custom-sep">/</span>'
      }
    })

    expect(wrapper.classes()).toContain('bc-root')
    expect(wrapper.findAll('.custom-sep')).toHaveLength(2)
    expect(wrapper.findAll('.snc-breadcrumb-item')).toHaveLength(2)

    await wrapper.find('.snc-breadcrumb-home-item button').trigger('click')
    expect(onHome).toHaveBeenCalledTimes(1)

    const lastLink = wrapper.findAll('.snc-breadcrumb-item-link').at(-1)
    expect(lastLink?.attributes('aria-current')).toBe('page')
  })
})
