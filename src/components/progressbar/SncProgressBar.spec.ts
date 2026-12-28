import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SncProgressBar from './SncProgressBar.vue'

describe('SncProgressBar', () => {
  it('корректно отображает determinate-прогресс и ограничивает значение диапазоном 0–100', () => {
    const wrapper = mount(SncProgressBar, {
      props: { value: 65, pt: { root: 'my-progress' } }
    })

    const bar = wrapper.find('[role="progressbar"]')
    expect(bar.classes()).toEqual(
      expect.arrayContaining(['snc-progressbar', 'snc-progressbar-determinate', 'my-progress'])
    )
    expect(bar.attributes('aria-valuenow')).toBe('65')
    expect(wrapper.find('.snc-progressbar-value').attributes('style')).toContain('width: 65%')
    expect(wrapper.find('.snc-progressbar-label').text()).toBe('65%')

    const overflow = mount(SncProgressBar, { props: { value: 150, showValue: false } })
    expect(overflow.find('[role="progressbar"]').attributes('aria-valuenow')).toBe('100')
    expect(overflow.find('.snc-progressbar-label').exists()).toBe(false)
  })

  it('поддерживает режим indeterminate и пользовательский слот', () => {
    const indet = mount(SncProgressBar, { props: { mode: 'indeterminate' } })
    expect(indet.find('[role="progressbar"]').classes()).toContain('snc-progressbar-indeterminate')
    expect(indet.find('[role="progressbar"]').attributes('aria-valuenow')).toBeUndefined()

    const custom = mount(SncProgressBar, {
      props: { value: 40 },
      slots: { default: '40 из 100' }
    })
    expect(custom.find('.snc-progressbar-label').text()).toBe('40 из 100')
  })
})
