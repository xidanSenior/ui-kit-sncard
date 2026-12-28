import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SncToggleSwitch from './SncToggleSwitch.vue'

describe('SncToggleSwitch', () => {
  it('переключает boolean и выставляет role="switch"', async () => {
    const wrapper = mount(SncToggleSwitch, {
      props: { modelValue: false }
    })

    const input = wrapper.find('input[role="switch"]')
    expect(input.attributes('aria-checked')).toBe('false')

    await input.trigger('change')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true])

    await wrapper.setProps({ modelValue: true })
    expect(wrapper.classes()).toContain('snc-toggleswitch-checked')
    expect(input.attributes('aria-checked')).toBe('true')
  })

  it('поддерживает trueValue/falseValue, слот handle и pt', async () => {
    const wrapper = mount(SncToggleSwitch, {
      props: {
        modelValue: 'off',
        trueValue: 'on',
        falseValue: 'off',
        invalid: true,
        pt: { root: 'ts-root', slider: 'ts-slider' }
      },
      slots: {
        handle: ({ checked }: { checked: boolean }) => (checked ? '1' : '0')
      }
    })

    expect(wrapper.classes()).toContain('ts-root')
    expect(wrapper.classes()).toContain('snc-invalid')
    expect(wrapper.find('.snc-toggleswitch-slider').classes()).toContain('ts-slider')
    expect(wrapper.find('.snc-toggleswitch-handle').text()).toBe('0')

    await wrapper.find('input').trigger('change')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['on'])
  })
})
