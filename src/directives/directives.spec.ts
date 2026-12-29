import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SncUI } from '../config'
import { vSncRipple } from './ripple'
import { vSncTooltip } from './tooltip'

afterEach(() => {
  vi.useRealTimers()
  document.body.innerHTML = ''
})

describe('v-snc-tooltip', () => {
  it('показывает и скрывает подсказку при наведении, фокусе и Escape', async () => {
    const Comp = defineComponent({
      directives: { sncTooltip: vSncTooltip },
      template: '<button v-snc-tooltip.top="\'Подсказка\'">Наведи</button>'
    })

    const wrapper = mount(Comp, { attachTo: document.body })
    const btn = wrapper.find('button')

    await btn.trigger('mouseenter')
    const tooltip = document.body.querySelector('[role="tooltip"]')
    expect(tooltip).not.toBeNull()
    expect(tooltip?.textContent).toBe('Подсказка')

    await btn.trigger('mouseleave')
    expect(document.body.querySelector('[role="tooltip"]')).toBeNull()

    await btn.trigger('focus')
    expect(document.body.querySelector('[role="tooltip"]')).not.toBeNull()

    await btn.trigger('keydown', { key: 'Escape' })
    expect(document.body.querySelector('[role="tooltip"]')).toBeNull()

    wrapper.unmount()
  })

  it('уважает showDelay и disabled', async () => {
    vi.useFakeTimers()

    const Comp = defineComponent({
      directives: { sncTooltip: vSncTooltip },
      props: { disabled: Boolean },
      template:
        '<button v-snc-tooltip="{ value: \'С задержкой\', showDelay: 200, disabled }">Btn</button>'
    })

    const wrapper = mount(Comp, { props: { disabled: false }, attachTo: document.body })
    const btn = wrapper.find('button')

    await btn.trigger('mouseenter')
    expect(document.body.querySelector('[role="tooltip"]')).toBeNull()

    vi.advanceTimersByTime(200)
    expect(document.body.querySelector('[role="tooltip"]')?.textContent).toBe('С задержкой')

    await wrapper.setProps({ disabled: true })
    expect(document.body.querySelector('[role="tooltip"]')).toBeNull()

    wrapper.unmount()
  })

  it('связывает триггер с тултипом через aria-describedby и закрывает по Escape при hover без фокуса', async () => {
    const Comp = defineComponent({
      directives: { sncTooltip: vSncTooltip },
      template: '<button v-snc-tooltip="\'Справка\'">Наведи</button>'
    })

    const wrapper = mount(Comp, { attachTo: document.body })
    const btn = wrapper.find('button')

    await btn.trigger('mouseenter')
    const tooltip = document.body.querySelector('[role="tooltip"]')
    expect(tooltip?.id).toBeTruthy()
    expect(btn.attributes('aria-describedby')).toBe(tooltip?.id)

    // Escape на document закрывает открытый по hover тултип даже без фокуса на кнопке
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(document.body.querySelector('[role="tooltip"]')).toBeNull()
    expect(btn.attributes('aria-describedby')).toBeUndefined()

    wrapper.unmount()
  })
})

describe('v-snc-ripple', () => {
  it('создаёт элемент .snc-ink при mousedown и учитывает SncUI.ripple', async () => {
    const Comp = defineComponent({
      directives: { sncRipple: vSncRipple },
      template: '<button v-snc-ripple>Клик</button>'
    })

    const enabled = mount(Comp, {
      global: { plugins: [[SncUI, { ripple: true }]] },
      attachTo: document.body
    })
    const btnEl = enabled.find('button').element as HTMLButtonElement
    vi.spyOn(btnEl, 'getBoundingClientRect').mockReturnValue({
      width: 100,
      height: 40,
      top: 0,
      left: 0,
      right: 100,
      bottom: 40,
      x: 0,
      y: 0,
      toJSON: () => ({})
    })

    await enabled.find('button').trigger('mousedown', { clientX: 50, clientY: 20 })
    expect(enabled.find('.snc-ink').exists()).toBe(true)
    enabled.unmount()

    const disabled = mount(Comp, {
      global: { plugins: [[SncUI, { ripple: false }]] },
      attachTo: document.body
    })
    await disabled.find('button').trigger('mousedown', { clientX: 50, clientY: 20 })
    expect(disabled.find('.snc-ink').exists()).toBe(false)
    disabled.unmount()
  })

  it('не оставляет .snc-ink в DOM, если компонент перерендерился во время ripple-анимации', async () => {
    vi.useFakeTimers()

    const Comp = defineComponent({
      directives: { sncRipple: vSncRipple },
      props: { label: String },
      template: '<button v-snc-ripple="true">{{ label }}</button>'
    })

    const wrapper = mount(Comp, {
      props: { label: 'До' },
      attachTo: document.body
    })
    const btnEl = wrapper.find('button').element as HTMLButtonElement
    vi.spyOn(btnEl, 'getBoundingClientRect').mockReturnValue({
      width: 100,
      height: 40,
      top: 0,
      left: 0,
      right: 100,
      bottom: 40,
      x: 0,
      y: 0,
      toJSON: () => ({})
    })

    await wrapper.find('button').trigger('mousedown', { clientX: 50, clientY: 20 })
    expect(wrapper.find('.snc-ink').exists()).toBe(true)

    // Ре-рендер во время анимации не должен сбрасывать очистку .snc-ink
    await wrapper.setProps({ label: 'После' })
    vi.advanceTimersByTime(600)
    expect(wrapper.find('.snc-ink').exists()).toBe(false)

    wrapper.unmount()
  })
})
