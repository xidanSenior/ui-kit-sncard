import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SncInputText from './SncInputText.vue'

describe('SncInputText', () => {
  it('рендерит базовое поле и обновляет v-model', async () => {
    const wrapper = mount(SncInputText, {
      props: { modelValue: 'Привет' }
    })

    const input = wrapper.find('input')
    expect(input.element.value).toBe('Привет')
    expect(input.classes()).toContain('snc-inputtext')
    expect(input.classes()).toContain('snc-filled')

    await input.setValue('Мир')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['Мир'])
    expect(wrapper.emitted('value-change')?.[0]).toEqual(['Мир'])
  })

  it('поддерживает размеры, variant, invalid, fluid и disabled', () => {
    const wrapper = mount(SncInputText, {
      props: {
        size: 'small',
        variant: 'filled',
        invalid: true,
        fluid: true,
        disabled: true
      }
    })

    const input = wrapper.find('input')
    expect(input.classes()).toContain('snc-inputtext-sm')
    expect(input.classes()).toContain('snc-variant-filled')
    expect(input.classes()).toContain('snc-invalid')
    expect(input.classes()).toContain('snc-inputtext-fluid')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('disabled')).toBeDefined()
  })

  it('поддерживает PassThrough и метод focus', () => {
    const wrapper = mount(SncInputText, {
      attachTo: document.body,
      props: {
        pt: { root: { class: 'custom-input', 'data-test': 'it' } }
      }
    })

    expect(wrapper.find('input').classes()).toContain('custom-input')
    expect(wrapper.find('input').attributes('data-test')).toBe('it')

    wrapper.vm.focus()
    expect(document.activeElement).toBe(wrapper.find('input').element)
    wrapper.unmount()
  })
})
