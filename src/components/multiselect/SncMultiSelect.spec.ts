import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SncMultiSelect from './SncMultiSelect.vue'

describe('SncMultiSelect', () => {
  const options = [
    { name: 'Москва', code: 'MOW' },
    { name: 'Санкт-Петербург', code: 'LED' },
    { name: 'Казань', code: 'KZN' }
  ]

  it('выбирает несколько значений, поддерживает toggleAll и maxSelectedLabels', async () => {
    const wrapper = mount(SncMultiSelect, {
      props: {
        modelValue: ['MOW'],
        options,
        optionLabel: 'name',
        optionValue: 'code',
        maxSelectedLabels: 1,
        selectedItemsLabel: 'Выбрано: {0}',
        appendTo: 'self'
      }
    })

    expect(wrapper.find('.snc-multiselect-label').text()).toBe('Москва')

    await wrapper.trigger('click')
    expect(wrapper.find('.snc-multiselect-overlay').exists()).toBe(true)

    const optionEls = wrapper.findAll('[role="option"]')
    await optionEls[1]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['MOW', 'LED']])

    await wrapper.setProps({ modelValue: ['MOW', 'LED'] })
    expect(wrapper.find('.snc-multiselect-label').text()).toBe('Выбрано: 2')

    // Выбрать все через чекбокс в шапке
    await wrapper.find('.snc-multiselect-header input[type="checkbox"]').trigger('change')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['MOW', 'LED', 'KZN']])
  })

  it('поддерживает display="chip", удаление чипа и фильтр', async () => {
    const wrapper = mount(SncMultiSelect, {
      props: {
        modelValue: ['MOW', 'KZN'],
        options,
        optionLabel: 'name',
        optionValue: 'code',
        display: 'chip',
        filter: true,
        appendTo: 'self',
        pt: { root: 'ms-root' }
      }
    })

    expect(wrapper.classes()).toContain('ms-root')
    const tokens = wrapper.findAll('.snc-multiselect-token')
    expect(tokens).toHaveLength(2)

    await tokens[0]?.find('.snc-multiselect-token-remove').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['KZN']])

    await wrapper.trigger('click')
    await wrapper.find('.snc-multiselect-filter').setValue('казань')
    expect(wrapper.findAll('[role="option"]')).toHaveLength(1)
  })

  it('поддерживает навигацию стрелками и выбор Enter из поля фильтра без перехвата пробела', async () => {
    const wrapper = mount(SncMultiSelect, {
      props: {
        modelValue: [],
        options,
        optionLabel: 'name',
        optionValue: 'code',
        filter: true,
        appendTo: 'self'
      }
    })

    await wrapper.trigger('click')
    const filterInput = wrapper.find('.snc-multiselect-filter')

    // Пробел в поиске не перехватывается
    const spaceEv = new KeyboardEvent('keydown', { key: ' ', cancelable: true })
    filterInput.element.dispatchEvent(spaceEv)
    expect(spaceEv.defaultPrevented).toBe(false)

    // ArrowDown + Enter выбирает второй пункт
    await filterInput.trigger('keydown', { key: 'ArrowDown' })
    await filterInput.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['LED']])
  })
})
