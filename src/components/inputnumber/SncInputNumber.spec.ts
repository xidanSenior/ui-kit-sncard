import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SncInputNumber from './SncInputNumber.vue'

describe('SncInputNumber', () => {
  it('форматирует число с учётом локали, префикса и суффикса', () => {
    const wrapper = mount(SncInputNumber, {
      props: {
        modelValue: 1250.5,
        locale: 'en-US',
        minFractionDigits: 2,
        prefix: '$',
        suffix: ' USD'
      }
    })

    expect(wrapper.find('input').element.value).toBe('$1,250.50 USD')
    expect(wrapper.classes()).toContain('snc-inputwrapper-filled')
  })

  it('обновляет значение через кнопки и ограничивает min/max', async () => {
    const wrapper = mount(SncInputNumber, {
      props: {
        modelValue: 9,
        min: 0,
        max: 10,
        step: 2,
        showButtons: true,
        buttonLayout: 'horizontal'
      }
    })

    const incBtn = wrapper.find('.snc-inputnumber-increment-button')
    await incBtn.trigger('mousedown', { button: 0 })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([10])

    await wrapper.setProps({ modelValue: 10 })
    expect(incBtn.attributes('disabled')).toBeDefined()
  })

  it('поддерживает стрелки клавиатуры и парсинг запятой при вводе', async () => {
    const wrapper = mount(SncInputNumber, {
      props: {
        modelValue: 5,
        step: 0.5,
        min: 0,
        max: 20
      }
    })

    const input = wrapper.find('input')
    await input.trigger('keydown', { key: 'ArrowUp' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([5.5])

    await input.trigger('focus')
    await input.setValue('12,75')
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([12.75])

    await input.setValue('999')
    await input.trigger('blur')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([20])
  })

  it('поддерживает pt и режим currency', async () => {
    const wrapper = mount(SncInputNumber, {
      props: {
        modelValue: 100,
        mode: 'currency',
        currency: 'USD',
        locale: 'en-US',
        pt: { root: 'num-root', input: 'num-input' }
      }
    })

    expect(wrapper.classes()).toContain('num-root')
    expect(wrapper.find('input').classes()).toContain('num-input')
    expect(wrapper.find('input').element.value).toBe('$100.00')

    const input = wrapper.find('input')
    await input.trigger('focus')
    await input.setValue('250.50 USD')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([250.5])
  })
})
