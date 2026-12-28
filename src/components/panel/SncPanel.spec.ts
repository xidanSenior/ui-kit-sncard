import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SncPanel from './SncPanel.vue'

describe('SncPanel', () => {
  it('рендерит заголовок, содержимое, футер и слот icons', () => {
    const wrapper = mount(SncPanel, {
      props: { header: 'Настройки', pt: { root: 'my-panel' } },
      slots: {
        icons: '<span class="extra-icon">*</span>',
        default: 'Содержимое панели',
        footer: 'Подвал панели'
      }
    })

    expect(wrapper.find('.snc-panel').classes()).toContain('my-panel')
    expect(wrapper.find('.snc-panel-title').text()).toBe('Настройки')
    expect(wrapper.find('.extra-icon').exists()).toBe(true)
    expect(wrapper.find('.snc-panel-content').text()).toBe('Содержимое панели')
    expect(wrapper.find('.snc-panel-footer').text()).toBe('Подвал панели')
  })

  it('поддерживает сворачивание toggleable и v-model:collapsed', async () => {
    const wrapper = mount(SncPanel, {
      props: { header: 'Детали', toggleable: true, collapsed: false },
      slots: { default: 'Скрываемый текст' }
    })

    const btn = wrapper.find('.snc-panel-toggle-button')
    expect(btn.attributes('aria-expanded')).toBe('true')

    await btn.trigger('click')
    expect(btn.attributes('aria-expanded')).toBe('false')
    expect(wrapper.emitted('update:collapsed')?.[0]).toEqual([true])
    expect(wrapper.emitted('toggle')?.[0]?.[0]).toMatchObject({ value: true })
  })
})
