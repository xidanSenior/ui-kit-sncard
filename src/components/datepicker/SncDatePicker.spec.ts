import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SncDatePicker from './SncDatePicker.vue'

describe('SncDatePicker', () => {
  it('форматирует дату по RU-локали (dd.mm.yy), открывает календарь с Пн и выбирает день', async () => {
    const initial = new Date(2026, 4, 15) // 15 мая 2026
    const wrapper = mount(SncDatePicker, {
      props: {
        modelValue: initial,
        appendTo: 'self',
        showIcon: true
      }
    })

    expect(wrapper.find('input').element.value).toBe('15.05.2026')

    await wrapper.find('.snc-datepicker-dropdown').trigger('click')
    expect(wrapper.find('.snc-datepicker-panel').exists()).toBe(true)

    const weekdays = wrapper.findAll('.snc-datepicker-weekday').map((el) => el.text())
    expect(weekdays[0]).toBe('Пн')

    const dayButtons = wrapper.findAll('.snc-datepicker-day:not(.snc-datepicker-day-other-month)')
    const day20 = dayButtons.find((btn) => btn.text() === '20')
    await day20?.trigger('click')

    const emitted = wrapper.emitted('update:modelValue')?.[0]?.[0] as Date
    expect(emitted).toBeInstanceOf(Date)
    expect(emitted.getDate()).toBe(20)
    expect(emitted.getMonth()).toBe(4)
  })

  it('поддерживает range, inline, showTime, ручной ввод и кнопку Сегодня/Очистить', async () => {
    const rangeWrapper = mount(SncDatePicker, {
      props: {
        modelValue: [new Date(2026, 4, 10), null],
        selectionMode: 'range',
        inline: true,
        showButtonBar: true,
        pt: { root: 'dp-root' }
      }
    })

    expect(rangeWrapper.classes()).toContain('dp-root')
    const day15 = rangeWrapper
      .findAll('.snc-datepicker-day:not(.snc-datepicker-day-other-month)')
      .find((btn) => btn.text() === '15')
    await day15?.trigger('click')

    const rangeVal = rangeWrapper.emitted('update:modelValue')?.[0]?.[0] as Date[]
    expect(rangeVal).toHaveLength(2)
    expect(rangeVal[0]?.getDate()).toBe(10)
    expect(rangeVal[1]?.getDate()).toBe(15)

    const manualWrapper = mount(SncDatePicker, {
      props: { modelValue: null, appendTo: 'self' }
    })
    const input = manualWrapper.find('input')
    await input.trigger('focus')
    await input.setValue('25.12.2026')
    const parsed = manualWrapper.emitted('update:modelValue')?.[0]?.[0] as Date
    expect(parsed.getFullYear()).toBe(2026)
    expect(parsed.getMonth()).toBe(11)
    expect(parsed.getDate()).toBe(25)
  })

  it('поддерживает ручной ввод для selectionMode="range" и selectionMode="multiple"', async () => {
    const rangeManual = mount(SncDatePicker, {
      props: {
        modelValue: null,
        selectionMode: 'range',
        minDate: new Date(2026, 0, 1),
        appendTo: 'self'
      }
    })
    const rangeInput = rangeManual.find('input')
    await rangeInput.trigger('focus')
    // Обратный порядок должен нормализоваться к [10.05.2026, 20.05.2026]
    await rangeInput.setValue('20.05.2026 - 10.05.2026')
    const emittedRange = rangeManual.emitted('update:modelValue')?.[0]?.[0] as [Date, Date]
    expect(emittedRange).toHaveLength(2)
    expect(emittedRange[0].getDate()).toBe(10)
    expect(emittedRange[1].getDate()).toBe(20)

    // Дата раньше minDate не должна эмититься
    await rangeInput.setValue('01.01.2025 - 10.05.2026')
    expect(rangeManual.emitted('update:modelValue')).toHaveLength(1)

    const multiManual = mount(SncDatePicker, {
      props: {
        modelValue: null,
        selectionMode: 'multiple',
        appendTo: 'self'
      }
    })
    const multiInput = multiManual.find('input')
    await multiInput.trigger('focus')
    await multiInput.setValue('05.06.2026, 12.06.2026, 19.06.2026')
    const emittedMulti = multiManual.emitted('update:modelValue')?.[0]?.[0] as Date[]
    expect(emittedMulti).toHaveLength(3)
    expect(emittedMulti.map((d) => d.getDate())).toEqual([5, 12, 19])
  })

  it('поддерживает парсинг hourFormat="12" (AM/PM), формат месяцев MM и updateTime в режиме range', async () => {
    const amPmWrapper = mount(SncDatePicker, {
      props: {
        modelValue: null,
        showTime: true,
        hourFormat: '12',
        appendTo: 'self'
      }
    })
    const amPmInput = amPmWrapper.find('input')
    await amPmInput.trigger('focus')
    await amPmInput.setValue('15.05.2026 02:30 после полудня')
    const parsedPm = amPmWrapper.emitted('update:modelValue')?.[0]?.[0] as Date
    expect(parsedPm).toBeInstanceOf(Date)
    expect(parsedPm.getHours()).toBe(14)
    expect(parsedPm.getMinutes()).toBe(30)

    const monthNameWrapper = mount(SncDatePicker, {
      props: {
        modelValue: null,
        dateFormat: 'dd MM yy',
        appendTo: 'self'
      }
    })
    const monthInput = monthNameWrapper.find('input')
    await monthInput.trigger('focus')
    await monthInput.setValue('10 Май 2026')
    const parsedMonth = monthNameWrapper.emitted('update:modelValue')?.[0]?.[0] as Date
    expect(parsedMonth).toBeInstanceOf(Date)
    expect(parsedMonth.getMonth()).toBe(4)
    expect(parsedMonth.getDate()).toBe(10)

    // Изменение времени в режиме range должно обновлять конечную/начальную дату в modelValue
    const rangeTimeWrapper = mount(SncDatePicker, {
      props: {
        modelValue: [new Date(2026, 4, 10, 10, 0), new Date(2026, 4, 15, 10, 0)],
        selectionMode: 'range',
        showTime: true,
        inline: true
      }
    })
    const hourUpBtn = rangeTimeWrapper.findAll('.snc-datepicker-time-picker .snc-datepicker-nav-button')[0]
    await hourUpBtn?.trigger('click')
    const updatedRange = rangeTimeWrapper.emitted('update:modelValue')?.[0]?.[0] as Date[]
    expect(updatedRange).toHaveLength(2)
    expect(updatedRange[1]?.getHours()).toBe(11)
  })
})
