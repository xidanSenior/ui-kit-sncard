import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SncDivider from './SncDivider.vue'

describe('SncDivider', () => {
  it('устанавливает role="separator", layout, type, align и контент', () => {
    const wrapper = mount(SncDivider, {
      props: {
        layout: 'horizontal',
        type: 'dashed',
        align: 'center',
        pt: { root: 'my-div', content: 'my-div-text' }
      },
      slots: { default: 'ИЛИ' }
    })

    const sep = wrapper.find('[role="separator"]')
    expect(sep.attributes('aria-orientation')).toBe('horizontal')
    expect(sep.classes()).toEqual(
      expect.arrayContaining([
        'snc-divider',
        'snc-divider-horizontal',
        'snc-divider-dashed',
        'snc-divider-center',
        'my-div'
      ])
    )
    expect(wrapper.find('.snc-divider-content').classes()).toContain('my-div-text')
    expect(wrapper.text()).toBe('ИЛИ')
  })

  it('поддерживает вертикальный layout без контента', () => {
    const wrapper = mount(SncDivider, { props: { layout: 'vertical', type: 'dotted' } })
    expect(wrapper.find('[role="separator"]').attributes('aria-orientation')).toBe('vertical')
    expect(wrapper.find('.snc-divider-content').exists()).toBe(false)
  })
})
