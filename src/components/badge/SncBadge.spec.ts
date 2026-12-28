import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SncBadge from './SncBadge.vue'

describe('SncBadge', () => {
  it('рендерит числовое значение, severity, размер и pt', () => {
    const wrapper = mount(SncBadge, {
      props: { value: 4, severity: 'warn', size: 'large', pt: { root: 'my-badge' } }
    })

    const badge = wrapper.find('.snc-badge')
    expect(badge.text()).toBe('4')
    expect(badge.classes()).toEqual(
      expect.arrayContaining([
        'snc-badge',
        'snc-badge-warn',
        'snc-badge-lg',
        'snc-badge-circle',
        'my-badge'
      ])
    )
  })

  it('отображает точку (dot), если value не передан', () => {
    const wrapper = mount(SncBadge, { props: { severity: 'danger' } })
    expect(wrapper.find('.snc-badge').classes()).toContain('snc-badge-dot')
  })
})
