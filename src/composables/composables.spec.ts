import { mount } from '@vue/test-utils'
import { defineComponent, nextTick, ref, type PropType } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SncUI } from '../config'
import type { SncPassThrough } from '../types'
import {
  resetEscapeStack,
  useClickOutside,
  useEscapeStack,
  useFocusTrap,
  useId,
  useOverlayPosition,
  usePassThrough,
  useZIndex,
  zIndexManager
} from './index'

afterEach(() => {
  zIndexManager.reset()
  resetEscapeStack()
})

describe('usePassThrough', () => {
  it('объединяет базовые, глобальные и локальные секции в правильном порядке', () => {
    const TestComponent = defineComponent({
      props: {
        disabled: Boolean,
        pt: Object as PropType<
          SncPassThrough<'root' | 'label', { disabled?: boolean }, { active: boolean }>
        >
      },
      setup(props) {
        const state = ref({ active: true })
        const { pt } = usePassThrough<'root' | 'label', typeof props, { active: boolean }>(
          'button',
          {
            props,
            pt: () => props.pt,
            state
          }
        )
        return { getPt: pt }
      },
      template: "<button v-bind=\"getPt('root', { class: 'snc-btn', 'data-base': '1' })\" />"
    })

    const wrapper = mount(TestComponent, {
      props: {
        disabled: true,
        pt: {
          root: ({ props, state }) => ({
            class: props.disabled && state.active ? 'local-disabled' : '',
            'data-base': '3',
            style: { color: 'red' }
          })
        }
      },
      global: {
        plugins: [
          [
            SncUI,
            {
              pt: {
                button: {
                  root: {
                    class: 'global-btn',
                    'data-base': '2',
                    'data-global': 'yes',
                    style: { fontWeight: 'bold' }
                  }
                }
              }
            }
          ]
        ]
      }
    })

    const el = wrapper.find('button')
    expect(el.classes()).toEqual(
      expect.arrayContaining(['snc-btn', 'global-btn', 'local-disabled'])
    )
    expect(el.attributes('data-base')).toBe('3')
    expect(el.attributes('data-global')).toBe('yes')
    expect(el.attributes('style')).toContain('color: red')
    expect(el.attributes('style')).toContain('font-weight: bold')
  })

  it('поддерживает строковое значение секции и режим unstyled', () => {
    const TestComponent = defineComponent({
      setup() {
        const { pt } = usePassThrough<'root'>('tag', {
          props: {},
          pt: { root: 'custom-tag' }
        })
        return { getPt: pt }
      },
      template: "<span v-bind=\"getPt('root', { class: 'snc-tag', 'data-keep': '1' })\" />"
    })

    const wrapper = mount(TestComponent, {
      global: {
        plugins: [[SncUI, { unstyled: true }]]
      }
    })

    const span = wrapper.find('span')
    expect(span.classes()).toEqual(['custom-tag'])
    expect(span.attributes('data-keep')).toBe('1')
  })
})

describe('useZIndex', () => {
  it('выдаёт возрастающий z-index и освобождает стек при размонтировании', () => {
    const Comp = defineComponent({
      props: { group: { type: String as () => 'modal' | 'overlay', default: 'modal' } },
      setup(props) {
        const { zIndex, allocate, release } = useZIndex(props.group)
        allocate()
        return { zIndex, allocate, release }
      },
      template: '<div>{{ zIndex }}</div>'
    })

    const first = mount(Comp, { props: { group: 'modal' } })
    const second = mount(Comp, { props: { group: 'modal' } })

    expect(Number(first.text())).toBe(1100)
    expect(Number(second.text())).toBe(1101)
    expect(zIndexManager.current()).toBe(1101)

    second.unmount()
    expect(zIndexManager.current()).toBe(1100)

    first.unmount()
    expect(zIndexManager.current()).toBe(0)
  })
})

describe('useEscapeStack', () => {
  it('закрывает только верхний активный оверлей при нажатии Escape', async () => {
    const firstClosed = vi.fn()
    const secondClosed = vi.fn()
    const open1 = ref(true)
    const open2 = ref(true)

    const Comp = defineComponent({
      setup() {
        useEscapeStack(open1, () => {
          firstClosed()
          open1.value = false
        })
        useEscapeStack(open2, () => {
          secondClosed()
          open2.value = false
        })
        return {}
      },
      template: '<div />'
    })

    const wrapper = mount(Comp)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(secondClosed).toHaveBeenCalledTimes(1)
    expect(firstClosed).toHaveBeenCalledTimes(0)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(firstClosed).toHaveBeenCalledTimes(1)

    wrapper.unmount()
  })
})

describe('useFocusTrap', () => {
  it('удерживает фокус по Tab/Shift+Tab и возвращает фокус на триггер', async () => {
    const trigger = document.createElement('button')
    trigger.textContent = 'Trigger'
    document.body.appendChild(trigger)
    trigger.focus()

    const active = ref(false)
    const Comp = defineComponent({
      setup() {
        const dialogRef = ref<HTMLElement | null>(null)
        useFocusTrap(dialogRef, active)
        return { dialogRef }
      },
      template: `
        <div ref="dialogRef">
          <button id="first">First</button>
          <button id="last">Last</button>
        </div>
      `
    })

    const wrapper = mount(Comp, { attachTo: document.body })
    active.value = true
    await nextTick()
    await nextTick()

    const firstBtn = wrapper.find('#first').element as HTMLButtonElement
    const lastBtn = wrapper.find('#last').element as HTMLButtonElement
    expect(document.activeElement).toBe(firstBtn)

    // Shift+Tab на первом элементе переводит фокус на последний
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true }))
    expect(document.activeElement).toBe(lastBtn)

    // Tab на последнем элементе переводит фокус на первый
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
    expect(document.activeElement).toBe(firstBtn)

    // Закрытие возвращает фокус на триггер
    active.value = false
    await nextTick()
    expect(document.activeElement).toBe(trigger)

    wrapper.unmount()
    trigger.remove()
  })
})

describe('useClickOutside', () => {
  it('срабатывает при клике снаружи и игнорирует клики внутри и по ignore-элементам', async () => {
    const onOutside = vi.fn()

    const Comp = defineComponent({
      setup() {
        const panelRef = ref<HTMLElement | null>(null)
        const triggerRef = ref<HTMLElement | null>(null)
        useClickOutside(panelRef, onOutside, { ignore: [triggerRef] })
        return { panelRef, triggerRef }
      },
      template: `
        <div>
          <button ref="triggerRef" id="trigger">Toggle</button>
          <div ref="panelRef" id="panel"><span id="inside">Inside</span></div>
          <div id="outside">Outside</div>
        </div>
      `
    })

    const wrapper = mount(Comp, { attachTo: document.body })

    wrapper.find('#inside').element.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    wrapper.find('#trigger').element.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(onOutside).not.toHaveBeenCalled()

    wrapper.find('#outside').element.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(onOutside).toHaveBeenCalledTimes(1)

    wrapper.unmount()
  })
})

describe('useOverlayPosition', () => {
  it('вычисляет позицию оверлея через @floating-ui/dom', async () => {
    const Comp = defineComponent({
      setup() {
        const refEl = ref<HTMLElement | null>(null)
        const floatEl = ref<HTMLElement | null>(null)
        const pos = useOverlayPosition(refEl, floatEl, {
          placement: 'bottom-start',
          offset: 8
        })
        return { refEl, floatEl, pos }
      },
      template: `
        <div>
          <button ref="refEl">Anchor</button>
          <div ref="floatEl" :style="pos.floatingStyles.value">Menu</div>
        </div>
      `
    })

    const wrapper = mount(Comp, { attachTo: document.body })
    await wrapper.vm.pos.update()
    await nextTick()

    expect(wrapper.vm.pos.isPositioned.value).toBe(true)
    expect(wrapper.vm.pos.floatingStyles.value.position).toBe('absolute')
    expect(wrapper.vm.pos.floatingStyles.value.top).toBe('8px')

    wrapper.unmount()
  })
})

describe('useId', () => {
  it('возвращает пользовательский id или генерирует уникальный id с префиксом', () => {
    const Comp = defineComponent({
      setup() {
        const custom = useId('my-input')
        const first = useId()
        const second = useId(undefined, 'snc-dialog')
        return { custom, first, second }
      },
      template: '<div />'
    })

    const wrapper = mount(Comp)
    expect(wrapper.vm.custom).toBe('my-input')
    expect(wrapper.vm.first).toMatch(/^snc-/)
    expect(wrapper.vm.second).toMatch(/^snc-dialog-/)
    expect(wrapper.vm.first).not.toBe(wrapper.vm.second)
  })
})
