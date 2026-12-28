import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { SncIconCheck } from '../../icons'
import SncTag from './SncTag.vue'

describe('SncTag', () => {
  it('рендерит value, severity, rounded, icon и pt', () => {
    const wrapper = mount(SncTag, {
      props: {
        value: 'Активен',
        severity: 'success',
        rounded: true,
        icon: SncIconCheck,
        pt: { root: { 'data-tag': 'ok' }, label: 'tag-text' }
      }
    })

    const root = wrapper.find('.snc-tag')
    expect(root.classes()).toEqual(
      expect.arrayContaining(['snc-tag', 'snc-tag-success', 'snc-tag-rounded'])
    )
    expect(root.attributes('data-tag')).toBe('ok')
    expect(wrapper.find('.snc-tag-label').classes()).toContain('tag-text')
    expect(wrapper.text()).toBe('Активен')
    expect(wrapper.find('svg').exists()).toBe(true)
  })

  it('поддерживает переопределение текста через слот default', () => {
    const wrapper = mount(SncTag, {
      slots: { default: '<strong>Новый</strong>' }
    })
    expect(wrapper.find('strong').text()).toBe('Новый')
  })
})
