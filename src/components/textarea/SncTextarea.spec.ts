import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SncTextarea from './SncTextarea.vue'

describe('SncTextarea', () => {
  it('рендерит многострочное поле и обновляет v-model', async () => {
    const wrapper = mount(SncTextarea, {
      props: { modelValue: 'Строка 1' }
    })

    const textarea = wrapper.find('textarea')
    expect(textarea.element.value).toBe('Строка 1')
    expect(textarea.classes()).toContain('snc-textarea')
    expect(textarea.classes()).toContain('snc-filled')
    expect(textarea.classes()).toContain('snc-textarea-resizable')

    await textarea.setValue('Строка 1\nСтрока 2')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['Строка 1\nСтрока 2'])
  })

  it('отключает ручной resize при autoResize и выставляет высоту', async () => {
    const wrapper = mount(SncTextarea, {
      props: { modelValue: 'Текст', autoResize: true, size: 'large', invalid: true, fluid: true }
    })

    const textarea = wrapper.find('textarea')
    expect(textarea.classes()).not.toContain('snc-textarea-resizable')
    expect(textarea.classes()).toContain('snc-textarea-lg')
    expect(textarea.classes()).toContain('snc-invalid')
    expect(textarea.classes()).toContain('snc-textarea-fluid')

    Object.defineProperty(textarea.element, 'scrollHeight', { value: 120, configurable: true })
    await textarea.setValue('Много\nстрок\nтекста')
    expect(textarea.element.style.height).toBe('120px')
  })

  it('поддерживает pt', () => {
    const wrapper = mount(SncTextarea, {
      props: { pt: { root: 'my-area' } }
    })

    expect(wrapper.find('textarea').classes()).toContain('my-area')
  })
})
