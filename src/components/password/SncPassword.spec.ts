import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SncPassword from './SncPassword.vue'

describe('SncPassword', () => {
  it('переключает видимость пароля при toggleMask', async () => {
    const wrapper = mount(SncPassword, {
      props: {
        modelValue: 'secret',
        toggleMask: true,
        feedback: false
      }
    })

    const input = wrapper.find('input')
    expect(input.attributes('type')).toBe('password')

    const toggleBtn = wrapper.find('.snc-password-toggle-button')
    await toggleBtn.trigger('click')
    expect(input.attributes('type')).toBe('text')

    await toggleBtn.trigger('click')
    expect(input.attributes('type')).toBe('password')
  })

  it('показывает панель сложности при фокусе и оценивает weak/medium/strong', async () => {
    const wrapper = mount(SncPassword, {
      props: {
        modelValue: '',
        appendTo: 'self'
      }
    })

    const input = wrapper.find('input')
    await input.trigger('focus')
    expect(wrapper.find('.snc-password-overlay').exists()).toBe(true)
    expect(wrapper.find('.snc-password-meter-text').text()).toBe('Введите пароль')

    await wrapper.setProps({ modelValue: 'abc' })
    expect(wrapper.find('.snc-password-meter-label').classes()).toContain('snc-password-meter-weak')
    expect(wrapper.find('.snc-password-meter-text').text()).toBe('Простой')

    await wrapper.setProps({ modelValue: 'abcdef1' })
    expect(wrapper.find('.snc-password-meter-label').classes()).toContain(
      'snc-password-meter-medium'
    )

    await wrapper.setProps({ modelValue: 'Abcdef12' })
    expect(wrapper.find('.snc-password-meter-label').classes()).toContain(
      'snc-password-meter-strong'
    )

    await input.trigger('blur')
    expect(wrapper.find('.snc-password-overlay').exists()).toBe(false)
  })

  it('обновляет v-model и поддерживает pt', async () => {
    const wrapper = mount(SncPassword, {
      props: {
        modelValue: '',
        pt: { root: 'pwd-root', input: 'pwd-input' }
      }
    })

    expect(wrapper.classes()).toContain('pwd-root')
    expect(wrapper.find('input').classes()).toContain('pwd-input')

    await wrapper.find('input').setValue('Pass1234')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['Pass1234'])
  })
})
