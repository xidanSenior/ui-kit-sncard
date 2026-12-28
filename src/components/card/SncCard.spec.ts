import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SncCard from './SncCard.vue'

describe('SncCard', () => {
  it('рендерит все именованные слоты и применяет pt', () => {
    const wrapper = mount(SncCard, {
      props: {
        pt: {
          root: 'custom-card',
          title: { 'data-part': 'title' }
        }
      },
      slots: {
        header: '<img alt="cover" />',
        title: 'Заголовок',
        subtitle: 'Подзаголовок',
        content: 'Основной текст',
        footer: '<button>OK</button>'
      }
    })

    expect(wrapper.find('.snc-card').classes()).toContain('custom-card')
    expect(wrapper.find('.snc-card-header img').exists()).toBe(true)
    expect(wrapper.find('[data-part="title"]').text()).toBe('Заголовок')
    expect(wrapper.find('.snc-card-subtitle').text()).toBe('Подзаголовок')
    expect(wrapper.find('.snc-card-content').text()).toBe('Основной текст')
    expect(wrapper.find('.snc-card-footer button').text()).toBe('OK')
  })

  it('рендерит default слот, если #content не задан', () => {
    const wrapper = mount(SncCard, { slots: { default: 'Контент по умолчанию' } })
    expect(wrapper.find('.snc-card-content').text()).toBe('Контент по умолчанию')
  })
})
