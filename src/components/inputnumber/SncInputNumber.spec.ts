import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SncInputNumber from './SncInputNumber.vue'

describe('SncInputNumber', () => {
  it('форматирует число с учётом локали, префикса и суффикса', () => {
    const wrapper = mount(SncInputNumber, {
      props: {
        modelValue: 1250.5,
        locale: 'en-US',
        minFractionDigits: 2,
        prefix: '$',
        suffix: ' USD'
      }
    })

    expect(wrapper.find('input').element.value).toBe('$1,250.50 USD')
    expect(wrapper.classes()).toContain('snc-inputwrapper-filled')
  })

  it('обновляет значение через кнопки и ограничивает min/max', async () => {
    const wrapper = mount(SncInputNumber, {
      props: {
        modelValue: 9,
        min: 0,
        max: 10,
        step: 2,
        showButtons: true,
        buttonLayout: 'horizontal'
      }
    })

    const incBtn = wrapper.find('.snc-inputnumber-increment-button')
    await incBtn.trigger('mousedown', { button: 0 })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([10])

    await wrapper.setProps({ modelValue: 10 })
    expect(incBtn.attributes('disabled')).toBeDefined()
  })

  it('поддерживает стрелки клавиатуры и парсинг запятой при вводе', async () => {
    const wrapper = mount(SncInputNumber, {
      props: {
        modelValue: 5,
        step: 0.5,
        min: 0,
        max: 20
      }
    })

    const input = wrapper.find('input')
    await input.trigger('keydown', { key: 'ArrowUp' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([5.5])

    await input.trigger('focus')
    await input.setValue('12,75')
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([12.75])

    await input.setValue('999')
    await input.trigger('blur')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([20])
  })

  it('поддерживает pt и режим currency', async () => {
    const wrapper = mount(SncInputNumber, {
      props: {
        modelValue: 100,
        mode: 'currency',
        currency: 'USD',
        locale: 'en-US',
        pt: { root: 'num-root', input: 'num-input' }
      }
    })

    expect(wrapper.classes()).toContain('num-root')
    expect(wrapper.find('input').classes()).toContain('num-input')
    expect(wrapper.find('input').element.value).toBe('$100.00')

    const input = wrapper.find('input')
    await input.trigger('focus')
    await input.setValue('250.50 USD')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([250.5])
  })

  it('блокирует буквы сразу при вводе, очищает вставку и ограничивает max/maxFractionDigits без ожидания blur', async () => {
    const wrapper = mount(SncInputNumber, {
      props: {
        modelValue: 10,
        min: 0,
        max: 100,
        maxFractionDigits: 2,
        suffix: ' кг'
      }
    })

    const input = wrapper.find('input')
    expect(input.element.value).toBe('10 кг')

    // В фокусе отображается чистое число без суффикса
    await input.trigger('focus')
    expect(input.element.value).toBe('10')

    // Буквы и минус (при min >= 0) блокируются сразу на keydown
    const letterEv = new KeyboardEvent('keydown', { key: 'a', cancelable: true })
    input.element.dispatchEvent(letterEv)
    expect(letterEv.defaultPrevented).toBe(true)

    const cyrillicEv = new KeyboardEvent('keydown', { key: 'ф', cancelable: true })
    input.element.dispatchEvent(cyrillicEv)
    expect(cyrillicEv.defaultPrevented).toBe(true)

    const minusEv = new KeyboardEvent('keydown', { key: '-', cancelable: true })
    input.element.dispatchEvent(minusEv)
    expect(minusEv.defaultPrevented).toBe(true)

    // При вставке строки с буквами и лишними знаками после запятой поле очищается мгновенно
    await input.setValue('45abc.6789')
    expect(input.element.value).toBe('45.67')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([45.67])

    // Превышение max ограничивается сразу при вводе, без клика вне инпута
    await input.setValue('250')
    expect(input.element.value).toBe('100')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([100])
  })

  it('не эмитит значение ниже положительного min: сразу ограничивает недостижимый префикс и фиксирует достижимый по Enter', async () => {
    // 1. min=10, max=15: цифра "5" не может стать валидным числом в [10, 15] -> ограничивается сразу до 10
    const strictWrapper = mount(SncInputNumber, {
      props: {
        modelValue: 12,
        min: 10,
        max: 15
      }
    })
    const strictInput = strictWrapper.find('input')
    await strictInput.trigger('focus')
    await strictInput.setValue('5')
    expect(strictInput.element.value).toBe('10')
    expect(strictWrapper.emitted('update:modelValue')?.at(-1)).toEqual([10])

    // 2. min=10, max=100: цифра "5" — валидный префикс для "50", но невалидное "5" не эмитится в v-model
    const rangeWrapper = mount(SncInputNumber, {
      props: {
        modelValue: 20,
        min: 10,
        max: 100
      }
    })
    const rangeInput = rangeWrapper.find('input')
    await rangeInput.trigger('focus')
    await rangeInput.setValue('5')
    expect(rangeInput.element.value).toBe('5')
    expect(rangeWrapper.emitted('update:modelValue')).toBeUndefined()
    expect(rangeWrapper.classes()).toContain('snc-invalid')

    // Дописываем до "50" — становится валидным и сразу эмитится
    await rangeInput.setValue('50')
    expect(rangeWrapper.classes()).not.toContain('snc-invalid')
    expect(rangeWrapper.emitted('update:modelValue')?.at(-1)).toEqual([50])

    // При нажатии Enter на незавершённом префиксе "5" сразу фиксируется min=10
    await rangeInput.setValue('5')
    expect(rangeWrapper.classes()).toContain('snc-invalid')
    await rangeInput.trigger('keydown', { key: 'Enter' })
    expect(rangeInput.element.value).toBe('10')
    expect(rangeWrapper.classes()).not.toContain('snc-invalid')
    expect(rangeWrapper.emitted('update:modelValue')?.at(-1)).toEqual([10])
  })

  it('останавливает spinInterval при достижении max (когда кнопка становится disabled) и при window mouseup', async () => {
    vi.useFakeTimers()
    try {
      const wrapper = mount(SncInputNumber, {
        props: {
          modelValue: 8,
          min: 0,
          max: 10,
          step: 1,
          showButtons: true,
          buttonLayout: 'horizontal',
          'onUpdate:modelValue': (val: number | null) => {
            void wrapper.setProps({ modelValue: val })
          }
        }
      })

      const incBtn = wrapper.find('.snc-inputnumber-increment-button')
      await incBtn.trigger('mousedown', { button: 0 })
      // Шаг на mousedown: 8 -> 9
      expect(wrapper.props('modelValue')).toBe(9)

      // Через 400 + 60 мс достигает max = 10, кнопка становится disabled
      vi.advanceTimersByTime(460)
      await wrapper.vm.$nextTick()
      expect(wrapper.props('modelValue')).toBe(10)

      const countAtMax = wrapper.emitted('update:modelValue')?.length ?? 0

      // Ещё через 500 мс интервал должен быть остановлен и не спамить событиями
      vi.advanceTimersByTime(500)
      await wrapper.vm.$nextTick()
      expect(wrapper.emitted('update:modelValue')?.length).toBe(countAtMax)

      wrapper.unmount()
    } finally {
      vi.useRealTimers()
    }
  })

  it('не падает при некорректных опциях Intl.NumberFormat и ограничивает отрицательный max', async () => {
    expect(() =>
      mount(SncInputNumber, {
        props: {
          modelValue: 10,
          minFractionDigits: 4,
          maxFractionDigits: 2
        }
      })
    ).not.toThrow()

    const negWrapper = mount(SncInputNumber, {
      props: {
        modelValue: -20,
        min: -100,
        max: -10
      }
    })
    const input = negWrapper.find('input')
    await input.trigger('focus')
    await input.setValue('-5')
    expect(negWrapper.emitted('update:modelValue')?.at(-1)).toEqual([-10])
  })
})

afterEach(() => {
  vi.useRealTimers()
})
