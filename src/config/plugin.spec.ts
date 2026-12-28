import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { describe, expect, it } from 'vitest'
import { DEFAULT_Z_INDEX, SncUI, useSncLocale, useSncUI } from './plugin'
import { enLocale, ruLocale } from '../locale'

describe('SncUI plugin', () => {
  it('устанавливает RU-локаль и значения по умолчанию', () => {
    const TestComponent = defineComponent({
      setup() {
        const config = useSncUI()
        const locale = useSncLocale()
        return { config, locale }
      },
      template: '<div>{{ locale.today }}|{{ config.ripple }}|{{ config.zIndex.modal }}</div>'
    })

    const wrapper = mount(TestComponent, {
      global: {
        plugins: [[SncUI]]
      }
    })

    expect(wrapper.text()).toBe(`${ruLocale.today}|false|${DEFAULT_Z_INDEX.modal}`)
    expect(wrapper.vm.locale.firstDayOfWeek).toBe(1)
    expect(wrapper.vm.locale.dateFormat).toBe('dd.mm.yy')
    expect(wrapper.vm.config.unstyled).toBe(false)
  })

  it('поддерживает частичное переопределение локали и конфига', () => {
    const TestComponent = defineComponent({
      setup() {
        const config = useSncUI()
        const locale = useSncLocale()
        return { config, locale }
      },
      template: '<div>{{ locale.accept }}|{{ locale.reject }}|{{ locale.aria.close }}</div>'
    })

    const wrapper = mount(TestComponent, {
      global: {
        plugins: [
          [
            SncUI,
            {
              ripple: true,
              locale: {
                accept: 'Принять',
                aria: { close: 'Закрыть окно' }
              },
              zIndex: { modal: 2000 },
              pt: { button: { root: 'global-btn' } }
            }
          ]
        ]
      }
    })

    expect(wrapper.text()).toBe('Принять|Нет|Закрыть окно')
    expect(wrapper.vm.config.ripple).toBe(true)
    expect(wrapper.vm.config.zIndex.modal).toBe(2000)
    expect(wrapper.vm.config.zIndex.overlay).toBe(DEFAULT_Z_INDEX.overlay)
    expect(wrapper.vm.config.pt.button?.root).toBe('global-btn')
    // Остальные ключи aria сохранились из ruLocale
    expect(wrapper.vm.locale.aria.next).toBe(ruLocale.aria.next)
  })

  it('позволяет переключиться на встроенную EN-локаль', () => {
    const TestComponent = defineComponent({
      setup() {
        const locale = useSncLocale()
        return { locale }
      },
      template: '<div>{{ locale.today }}|{{ locale.firstDayOfWeek }}</div>'
    })

    const wrapper = mount(TestComponent, {
      global: {
        plugins: [[SncUI, { locale: enLocale }]]
      }
    })

    expect(wrapper.text()).toBe('Today|0')
  })

  it('безопасно возвращает дефолтную конфигурацию без установленного плагина', () => {
    const TestComponent = defineComponent({
      setup() {
        const config = useSncUI()
        return { config }
      },
      template: '<div>{{ config.locale.clear }}</div>'
    })

    const wrapper = mount(TestComponent)
    expect(wrapper.text()).toBe(ruLocale.clear)
  })
})
