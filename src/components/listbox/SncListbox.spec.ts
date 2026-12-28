import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SncListbox from './SncListbox.vue'

describe('SncListbox', () => {
  const cities = [
    { name: 'Москва', code: 'MOW' },
    { name: 'Санкт-Петербург', code: 'LED' },
    { name: 'Казань', code: 'KZN', disabled: true }
  ]

  it('рендерит опции, выбирает значение и поддерживает клавиатуру', async () => {
    const wrapper = mount(SncListbox, {
      props: {
        modelValue: null,
        options: cities,
        optionLabel: 'name',
        optionValue: 'code',
        optionDisabled: 'disabled',
        checkmark: true
      }
    })

    const options = wrapper.findAll('[role="option"]')
    expect(options).toHaveLength(3)
    expect(options[2]?.attributes('aria-disabled')).toBe('true')

    await options[1]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['LED'])

    const list = wrapper.find('[role="listbox"]')
    await list.trigger('focus')
    await list.trigger('keydown', { key: 'ArrowUp' })
    await list.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['MOW'])
  })

  it('фильтрует опции и поддерживает multiple с группами', async () => {
    const grouped = [
      {
        label: 'Центр',
        items: [
          { name: 'Москва', code: 'MOW' },
          { name: 'Тула', code: 'TUL' }
        ]
      },
      {
        label: 'Урал',
        items: [{ name: 'Екатеринбург', code: 'SVX' }]
      }
    ]

    const wrapper = mount(SncListbox, {
      props: {
        modelValue: ['MOW'],
        options: grouped,
        optionLabel: 'name',
        optionValue: 'code',
        optionGroupLabel: 'label',
        optionGroupChildren: 'items',
        multiple: true,
        filter: true,
        pt: { root: 'lb-root' }
      }
    })

    expect(wrapper.classes()).toContain('lb-root')
    expect(wrapper.findAll('.snc-listbox-option-group')).toHaveLength(2)

    await wrapper.find('.snc-listbox-filter').setValue('екат')
    expect(wrapper.findAll('[role="option"]')).toHaveLength(1)
    expect(wrapper.find('[role="option"]').text()).toContain('Екатеринбург')

    await wrapper.find('[role="option"]').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['MOW', 'SVX']])
  })
})
