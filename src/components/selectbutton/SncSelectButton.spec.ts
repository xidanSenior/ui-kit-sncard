import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SncSelectButton from './SncSelectButton.vue'

describe('SncSelectButton', () => {
  it('работает в одиночном режиме и уважает allowEmpty', async () => {
    const wrapper = mount(SncSelectButton, {
      props: {
        modelValue: 'День',
        options: ['День', 'Неделя', 'Месяц'],
        allowEmpty: false
      }
    })

    const buttons = wrapper.findAll('button')
    expect(buttons).toHaveLength(3)
    expect(buttons[0]?.attributes('aria-pressed')).toBe('true')

    // При allowEmpty: false повторный клик не сбрасывает выбор
    await buttons[0]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await buttons[1]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['Неделя'])
  })

  it('поддерживает multiple, optionLabel/optionValue/optionDisabled и слот option', async () => {
    const options = [
      { name: 'Чтение', code: 'r' },
      { name: 'Запись', code: 'w' },
      { name: 'Удаление', code: 'd', locked: true }
    ]

    const wrapper = mount(SncSelectButton, {
      props: {
        modelValue: ['r'],
        options,
        optionLabel: 'name',
        optionValue: 'code',
        optionDisabled: 'locked',
        multiple: true,
        pt: { root: 'sb-root' }
      }
    })

    expect(wrapper.classes()).toContain('sb-root')
    const buttons = wrapper.findAll('button')
    expect(buttons[2]?.attributes('disabled')).toBeDefined()

    await buttons[1]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['r', 'w']])

    await buttons[2]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
  })

  it('не допускает обход цепочки прототипов через optionLabel/optionValue', () => {
    const wrapper = mount(SncSelectButton, {
      props: {
        options: [{ name: 'Ок' }],
        optionLabel: 'constructor.name'
      }
    })
    expect(wrapper.find('.snc-selectbutton-option-label').text()).toBe('')
  })
})
