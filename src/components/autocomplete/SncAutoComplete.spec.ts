import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SncAutoComplete from './SncAutoComplete.vue'

describe('SncAutoComplete', () => {
  it('вызывает @complete, открывает подсказки и выбирает элемент', async () => {
    const wrapper = mount(SncAutoComplete, {
      props: {
        modelValue: null,
        suggestions: [{ name: 'Москва' }, { name: 'Мурманск' }],
        optionLabel: 'name',
        delay: 0,
        appendTo: 'self'
      }
    })

    const input = wrapper.find('input')
    await input.setValue('М')
    expect(wrapper.emitted('complete')?.[0]?.[0]).toMatchObject({ query: 'М' })
    expect(wrapper.find('.snc-autocomplete-overlay').exists()).toBe(true)

    const options = wrapper.findAll('[role="option"]')
    expect(options).toHaveLength(2)

    await options[1]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([{ name: 'Мурманск' }])
    expect(wrapper.emitted('item-select')?.[0]?.[0]).toMatchObject({
      value: { name: 'Мурманск' }
    })
  })

  it('поддерживает forceSelection, dropdown и multiple с удалением по Backspace', async () => {
    const single = mount(SncAutoComplete, {
      props: {
        modelValue: null,
        suggestions: ['Яблоко'],
        forceSelection: true,
        dropdown: true,
        delay: 0,
        appendTo: 'self'
      }
    })

    const input = single.find('input')
    await input.setValue('Неизвестное')
    await input.trigger('blur')
    expect(input.element.value).toBe('')

    await single.find('.snc-autocomplete-dropdown').trigger('click')
    expect(single.emitted('dropdown-click')).toHaveLength(1)

    const multi = mount(SncAutoComplete, {
      props: {
        modelValue: ['Vue', 'TypeScript'],
        suggestions: ['Vite'],
        multiple: true,
        delay: 0,
        appendTo: 'self',
        pt: { root: 'ac-multi' }
      }
    })

    expect(multi.classes()).toContain('ac-multi')
    expect(multi.findAll('.snc-autocomplete-token')).toHaveLength(2)

    await multi.find('input').trigger('keydown', { key: 'Backspace' })
    expect(multi.emitted('update:modelValue')?.[0]).toEqual([['Vue']])
  })

  it('сбрасывает индикатор searching при закрытии/потере фокуса, даже если suggestions не менялся', async () => {
    const wrapper = mount(SncAutoComplete, {
      props: {
        modelValue: null,
        suggestions: [],
        delay: 0,
        appendTo: 'self'
      }
    })

    const input = wrapper.find('input')
    await input.setValue('abc')
    expect(wrapper.find('.snc-autocomplete-loader').exists()).toBe(true)

    // После blur/hide индикатор не должен зависать навсегда
    await input.trigger('blur')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.snc-autocomplete-loader').exists()).toBe(false)
  })
})
