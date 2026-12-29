import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SncKnob from './SncKnob.vue'

describe('SncKnob', () => {
  it('рендерит SVG-дуги и текстовое значение с шаблоном valueTemplate', () => {
    const wrapper = mount(SncKnob, {
      props: {
        modelValue: 65,
        size: 120,
        strokeWidth: 10,
        valueColor: '#10b981',
        rangeColor: '#e2e8f0',
        valueTemplate: '{value}%'
      }
    })

    const svg = wrapper.find('svg')
    expect(svg.attributes('width')).toBe('120')
    expect(svg.attributes('height')).toBe('120')
    expect(svg.attributes('role')).toBe('slider')
    expect(svg.attributes('aria-valuenow')).toBe('65')
    expect(svg.attributes('aria-valuetext')).toBe('65%')
    expect(wrapper.find('.snc-knob-text').text()).toBe('65%')
    expect(wrapper.find('.snc-knob-value').attributes('stroke')).toBe('#10b981')
    expect(wrapper.find('.snc-knob-range').attributes('stroke')).toBe('#e2e8f0')
  })

  it('поддерживает клавиатурную навигацию (стрелки, PageUp/PageDown, Home/End)', async () => {
    const wrapper = mount(SncKnob, {
      props: {
        modelValue: 50,
        min: 0,
        max: 100,
        step: 5
      }
    })

    const svg = wrapper.find('svg')
    await svg.trigger('keydown', { key: 'ArrowUp' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([55])
    expect(wrapper.emitted('change')?.[0]).toEqual([55])

    await svg.trigger('keydown', { key: 'ArrowLeft' })
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([45])

    await svg.trigger('keydown', { key: 'PageUp' })
    expect(wrapper.emitted('update:modelValue')?.[2]).toEqual([100])

    await svg.trigger('keydown', { key: 'Home' })
    expect(wrapper.emitted('update:modelValue')?.[3]).toEqual([0])

    await svg.trigger('keydown', { key: 'End' })
    expect(wrapper.emitted('update:modelValue')?.[4]).toEqual([100])
  })

  it('обновляет значение по клику/перетаскиванию мышью', async () => {
    const wrapper = mount(SncKnob, {
      props: {
        modelValue: 0,
        min: 0,
        max: 100,
        step: 1
      }
    })

    const svg = wrapper.find('svg')
    svg.element.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 100,
        height: 100,
        right: 100,
        bottom: 100,
        x: 0,
        y: 0,
        toJSON: () => ({})
      }) as DOMRect

    // Верхняя точка (50, 10) соответствует середине диапазона (50)
    await svg.trigger('mousedown', { button: 0, clientX: 50, clientY: 10 })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([50])
    window.dispatchEvent(new MouseEvent('mouseup'))
  })

  it('блокирует изменение в режимах readonly и disabled и поддерживает pt', async () => {
    const readonlyWrapper = mount(SncKnob, {
      props: {
        modelValue: 40,
        readonly: true,
        pt: { root: { 'data-testid': 'knob-root' } }
      }
    })

    expect(readonlyWrapper.attributes('data-testid')).toBe('knob-root')
    await readonlyWrapper.find('svg').trigger('keydown', { key: 'ArrowUp' })
    expect(readonlyWrapper.emitted('update:modelValue')).toBeUndefined()

    const disabledWrapper = mount(SncKnob, {
      props: {
        modelValue: 40,
        disabled: true
      }
    })

    expect(disabledWrapper.classes()).toContain('snc-knob-disabled')
    expect(disabledWrapper.find('svg').attributes('tabindex')).toBe('-1')
    await disabledWrapper.find('svg').trigger('keydown', { key: 'ArrowUp' })
    expect(disabledWrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('поддерживает функцию в valueTemplate и скрытие текста при showValue=false', () => {
    const wrapper = mount(SncKnob, {
      props: {
        modelValue: 24,
        valueTemplate: (val: number) => `${val}°C`
      }
    })
    expect(wrapper.find('.snc-knob-text').text()).toBe('24°C')

    const hiddenTextWrapper = mount(SncKnob, {
      props: {
        modelValue: 24,
        showValue: false
      }
    })
    expect(hiddenTextWrapper.find('.snc-knob-text').exists()).toBe(false)
  })

  it('снимает глобальный touchmove-слушатель при touchcancel', async () => {
    const wrapper = mount(SncKnob, {
      props: { modelValue: 20, min: 0, max: 100 }
    })

    const svg = wrapper.find('svg')
    svg.element.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 100,
        height: 100,
        right: 100,
        bottom: 100,
        x: 0,
        y: 0,
        toJSON: () => ({})
      }) as DOMRect

    await svg.trigger('touchstart', { touches: [{ clientX: 50, clientY: 10 }] })
    expect(wrapper.classes()).toContain('snc-knob-dragging')

    // Системное прерывание жеста должно остановить drag и снять touchmove
    window.dispatchEvent(new Event('touchcancel'))
    await wrapper.vm.$nextTick()
    expect(wrapper.classes()).not.toContain('snc-knob-dragging')

    const moveEvent = new Event('touchmove', { cancelable: true })
    Object.defineProperty(moveEvent, 'touches', { value: [{ clientX: 10, clientY: 90 }] })
    window.dispatchEvent(moveEvent)
    expect(moveEvent.defaultPrevented).toBe(false)

    wrapper.unmount()
  })
})
