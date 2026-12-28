import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { SncIconCheck, SncIconClose } from '../../icons'
import SncToggleButton from './SncToggleButton.vue'

describe('SncToggleButton', () => {
  it('переключает состояние, текст и иконки', async () => {
    const wrapper = mount(SncToggleButton, {
      props: {
        modelValue: false,
        onLabel: 'Вкл',
        offLabel: 'Выкл',
        onIcon: SncIconCheck,
        offIcon: SncIconClose
      }
    })

    expect(wrapper.text()).toContain('Выкл')
    expect(wrapper.attributes('aria-pressed')).toBe('false')

    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true])

    await wrapper.setProps({ modelValue: true })
    expect(wrapper.classes()).toContain('snc-togglebutton-checked')
    expect(wrapper.text()).toContain('Вкл')
    expect(wrapper.attributes('aria-pressed')).toBe('true')
  })

  it('поддерживает disabled, invalid, size и pt', async () => {
    const wrapper = mount(SncToggleButton, {
      props: {
        modelValue: false,
        disabled: true,
        invalid: true,
        size: 'small',
        pt: { root: 'tb-root' }
      }
    })

    expect(wrapper.classes()).toContain('snc-togglebutton-sm')
    expect(wrapper.classes()).toContain('snc-invalid')
    expect(wrapper.classes()).toContain('tb-root')

    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
