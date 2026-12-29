import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SncRadioButton from './SncRadioButton.vue'

describe('SncRadioButton', () => {
  it('выбирает значение и обновляет v-model', async () => {
    const wrapper = mount(SncRadioButton, {
      props: { modelValue: 'A', value: 'B', name: 'plan' }
    })

    expect(wrapper.classes()).not.toContain('snc-radiobutton-checked')
    await wrapper.find('input[type="radio"]').trigger('change')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['B'])

    await wrapper.setProps({ modelValue: 'B' })
    expect(wrapper.classes()).toContain('snc-radiobutton-checked')
  })

  it('не изменяет значение при disabled и поддерживает invalid/size/pt', async () => {
    const wrapper = mount(SncRadioButton, {
      props: {
        modelValue: 'A',
        value: 'B',
        disabled: true,
        invalid: true,
        size: 'small',
        pt: { root: 'rb-root', box: 'rb-box' }
      }
    })

    expect(wrapper.classes()).toContain('snc-radiobutton-sm')
    expect(wrapper.classes()).toContain('snc-invalid')
    expect(wrapper.classes()).toContain('rb-root')
    expect(wrapper.find('.snc-radiobutton-box').classes()).toContain('rb-box')

    await wrapper.find('input').trigger('change')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('блокирует клик в режиме readonly до изменения нативного состояния input', async () => {
    const wrapper = mount(SncRadioButton, {
      props: { modelValue: 'A', value: 'B', readonly: true }
    })

    const input = wrapper.find('input')
    const clickEv = new MouseEvent('click', { cancelable: true })
    input.element.dispatchEvent(clickEv)
    expect(clickEv.defaultPrevented).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
