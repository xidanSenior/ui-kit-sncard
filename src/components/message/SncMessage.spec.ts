import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SncIconInfo } from '../../icons'
import SncInlineMessage from '../inlinemessage/SncInlineMessage.vue'
import SncMessage from './SncMessage.vue'

afterEach(() => {
  vi.useRealTimers()
})

describe('SncMessage', () => {
  it('рендерит severity, variant, size, icon и закрывается по кнопке closable', async () => {
    const wrapper = mount(SncMessage, {
      props: {
        severity: 'warn',
        variant: 'outlined',
        size: 'small',
        icon: SncIconInfo,
        closable: true,
        pt: { root: 'my-msg' }
      },
      slots: { default: 'Проверьте данные' }
    })

    const alert = wrapper.find('[role="alert"]')
    expect(alert.classes()).toEqual(
      expect.arrayContaining([
        'snc-message',
        'snc-message-warn',
        'snc-message-outlined',
        'snc-message-sm',
        'my-msg'
      ])
    )
    expect(wrapper.find('svg').exists()).toBe(true)
    expect(wrapper.text()).toContain('Проверьте данные')

    await wrapper.find('.snc-message-close-button').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  })

  it('автоматически скрывается по истечении life и генерирует life-end', async () => {
    vi.useFakeTimers()
    const wrapper = mount(SncMessage, {
      props: { life: 2000 },
      slots: { default: 'Временное сообщение' }
    })

    expect(wrapper.find('[role="alert"]').exists()).toBe(true)
    vi.advanceTimersByTime(2000)
    await wrapper.vm.$nextTick()

    expect(wrapper.emitted('life-end')).toHaveLength(1)
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  })
})

describe('SncInlineMessage', () => {
  it('рендерит компактное inline-сообщение с иконкой по умолчанию', () => {
    const wrapper = mount(SncInlineMessage, {
      props: { severity: 'danger' },
      slots: { default: 'Поле обязательно' }
    })

    const alert = wrapper.find('[role="alert"]')
    expect(alert.classes()).toEqual(
      expect.arrayContaining([
        'snc-message',
        'snc-message-danger',
        'snc-message-sm',
        'snc-inline-message'
      ])
    )
    expect(wrapper.find('svg').exists()).toBe(true)
    expect(wrapper.text()).toBe('Поле обязательно')
  })
})
