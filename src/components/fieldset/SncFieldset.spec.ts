import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SncFieldset from './SncFieldset.vue'

describe('SncFieldset', () => {
  it('рендерит legend, содержимое и pt', () => {
    const wrapper = mount(SncFieldset, {
      props: { legend: 'Параметры', pt: { root: 'my-fieldset' } },
      slots: { default: 'Поля формы' }
    })

    expect(wrapper.find('fieldset').classes()).toContain('my-fieldset')
    expect(wrapper.find('legend').text()).toBe('Параметры')
    expect(wrapper.find('.snc-fieldset-content').text()).toBe('Поля формы')
  })

  it('переключает collapsed при toggleable=true', async () => {
    const wrapper = mount(SncFieldset, {
      props: { legend: 'Дополнительно', toggleable: true, collapsed: true },
      slots: { default: 'Скрытые поля' }
    })

    const btn = wrapper.find('.snc-fieldset-toggle-button')
    expect(btn.attributes('aria-expanded')).toBe('false')

    await btn.trigger('click')
    expect(btn.attributes('aria-expanded')).toBe('true')
    expect(wrapper.emitted('update:collapsed')?.[0]).toEqual([false])
    expect(wrapper.emitted('toggle')?.[0]?.[0]).toMatchObject({ value: false })
  })
})
