import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SncProgressSpinner from './SncProgressSpinner.vue'

describe('SncProgressSpinner', () => {
  it('рендерит SVG-спиннер с role="progressbar" и настраиваемыми параметрами', () => {
    const wrapper = mount(SncProgressSpinner, {
      props: {
        strokeWidth: '4',
        fill: 'transparent',
        animationDuration: '1.5s',
        pt: { root: 'custom-spinner' }
      }
    })

    const root = wrapper.find('[role="progressbar"]')
    expect(root.attributes('aria-busy')).toBe('true')
    expect(root.classes()).toContain('custom-spinner')
    expect(wrapper.find('svg').attributes('style')).toContain('animation-duration: 1.5s')
    expect(wrapper.find('circle').attributes('stroke-width')).toBe('4')
    expect(wrapper.find('circle').attributes('fill')).toBe('transparent')
  })
})
