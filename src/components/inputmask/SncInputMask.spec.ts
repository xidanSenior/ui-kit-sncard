import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SncInputMask from './SncInputMask.vue'

describe('SncInputMask', () => {
  it('форматирует значение по маске и эмитит complete при заполнении', async () => {
    const wrapper = mount(SncInputMask, {
      props: {
        modelValue: '',
        mask: '99-99'
      }
    })

    const input = wrapper.find('input')
    await input.trigger('focus')
    expect(input.element.value).toBe('__-__')

    await input.setValue('1234')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['12-34'])
    expect(wrapper.emitted('complete')).toBeTruthy()
  })

  it('поддерживает режим unmask и autoClear при неполном вводе', async () => {
    const wrapper = mount(SncInputMask, {
      props: {
        modelValue: '',
        mask: '+7 (999) 999',
        unmask: true,
        autoClear: true
      }
    })

    const input = wrapper.find('input')
    await input.trigger('focus')
    await input.setValue('99912')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['99912'])

    await wrapper.setProps({ modelValue: '99912' })
    await input.trigger('blur')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([''])
  })

  it('удаляет символы по Backspace и поддерживает pt', async () => {
    const wrapper = mount(SncInputMask, {
      props: {
        modelValue: '12-34',
        mask: '99-99',
        pt: { root: 'mask-custom' }
      }
    })

    const input = wrapper.find('input')
    expect(input.classes()).toContain('mask-custom')
    expect(input.element.value).toBe('12-34')

    input.element.setSelectionRange(5, 5)
    await input.trigger('keydown', { key: 'Backspace' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['12-3_'])
  })

  it('корректно обрабатывает IME-композицию', async () => {
    const wrapper = mount(SncInputMask, {
      props: { modelValue: '', mask: '99-99' }
    })

    const input = wrapper.find('input')
    await input.trigger('compositionstart')
    input.element.value = '5678'
    await input.trigger('input')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await input.trigger('compositionend')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['56-78'])
  })

  it('обновляет буфер при динамической смене slotChar', async () => {
    const wrapper = mount(SncInputMask, {
      props: { modelValue: '', mask: '99-99', slotChar: '_' }
    })

    const input = wrapper.find('input')
    await input.trigger('focus')
    expect(input.element.value).toBe('__-__')

    await wrapper.setProps({ slotChar: '#' })
    expect(input.element.value).toBe('##-##')
  })
})
