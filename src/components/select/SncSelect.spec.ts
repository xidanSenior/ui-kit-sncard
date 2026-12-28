import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SncSelect from './SncSelect.vue'

describe('SncSelect', () => {
  const options = [
    { name: 'Москва', code: 'MOW' },
    { name: 'Санкт-Петербург', code: 'LED' },
    { name: 'Новосибирск', code: 'OVB', disabled: true }
  ]

  it('открывает панель, фильтрует, выбирает и очищает значение', async () => {
    const wrapper = mount(SncSelect, {
      props: {
        modelValue: null,
        options,
        optionLabel: 'name',
        optionValue: 'code',
        optionDisabled: 'disabled',
        filter: true,
        showClear: true,
        appendTo: 'self',
        placeholder: 'Выберите город'
      }
    })

    expect(wrapper.find('.snc-select-label').text()).toBe('Выберите город')

    await wrapper.trigger('click')
    expect(wrapper.find('.snc-select-overlay').exists()).toBe(true)

    await wrapper.find('.snc-select-filter').setValue('санкт')
    expect(wrapper.findAll('[role="option"]')).toHaveLength(1)

    await wrapper.find('[role="option"]').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['LED'])
    expect(wrapper.find('.snc-select-overlay').exists()).toBe(false)

    await wrapper.setProps({ modelValue: 'LED' })
    expect(wrapper.find('.snc-select-label').text()).toBe('Санкт-Петербург')

    await wrapper.find('.snc-select-clear-button').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([null])
  })

  it('поддерживает editable, Escape и virtualScrollerOptions', async () => {
    const bigList = Array.from({ length: 200 }, (_, i) => `Пункт ${i + 1}`)
    const wrapper = mount(SncSelect, {
      props: {
        modelValue: null,
        options: bigList,
        editable: true,
        appendTo: 'self',
        virtualScrollerOptions: { itemSize: 36, numToleratedItems: 2 },
        pt: { root: 'sel-root' }
      }
    })

    expect(wrapper.classes()).toContain('sel-root')
    await wrapper.find('.snc-select-dropdown').trigger('click')
    // Виртуализация рендерит только видимое окно, а не все 200 элементов
    expect(wrapper.findAll('[role="option"]').length).toBeLessThan(30)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.snc-select-overlay').exists()).toBe(false)

    await wrapper.find('input').setValue('Свой текст')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['Свой текст'])
  })
})
