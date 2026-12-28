import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SncCheckbox from './SncCheckbox.vue'

describe('SncCheckbox', () => {
  it('переключает boolean в binary-режиме', async () => {
    const wrapper = mount(SncCheckbox, {
      props: { modelValue: false, binary: true }
    })

    const input = wrapper.find('input[type="checkbox"]')
    expect(wrapper.classes()).not.toContain('snc-checkbox-checked')

    await input.trigger('change')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true])
    expect(wrapper.emitted('change')).toHaveLength(1)
  })

  it('добавляет и удаляет значения в режиме массива', async () => {
    const wrapper = mount(SncCheckbox, {
      props: { modelValue: ['a'], value: 'b' }
    })

    const input = wrapper.find('input')
    await input.trigger('change')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['a', 'b']])

    await wrapper.setProps({ modelValue: ['a', 'b'] })
    expect(wrapper.classes()).toContain('snc-checkbox-checked')
    await input.trigger('change')
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([['a']])
  })

  it('поддерживает indeterminate, invalid, size и pt', async () => {
    const wrapper = mount(SncCheckbox, {
      props: {
        modelValue: false,
        binary: true,
        indeterminate: true,
        invalid: true,
        size: 'large',
        pt: { root: 'cb-root', box: 'cb-box' }
      }
    })

    expect(wrapper.classes()).toContain('snc-checkbox-indeterminate')
    expect(wrapper.classes()).toContain('snc-checkbox-lg')
    expect(wrapper.classes()).toContain('snc-invalid')
    expect(wrapper.classes()).toContain('cb-root')
    expect(wrapper.find('.snc-checkbox-box').classes()).toContain('cb-box')
    expect(wrapper.find('input').attributes('aria-checked')).toBe('mixed')

    await wrapper.find('input').trigger('change')
    expect(wrapper.emitted('update:indeterminate')?.[0]).toEqual([false])
  })
})
