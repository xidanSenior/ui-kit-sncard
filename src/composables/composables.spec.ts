import { mount } from '@vue/test-utils'
import { defineComponent, effectScope, nextTick, ref, type PropType } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import SncSelect from '../components/select/SncSelect.vue'
import SncTabs from '../components/tabs/SncTabs.vue'
import SncTabList from '../components/tablist/SncTabList.vue'
import SncTab from '../components/tab/SncTab.vue'
import SncAccordion from '../components/accordion/SncAccordion.vue'
import SncAccordionPanel from '../components/accordionpanel/SncAccordionPanel.vue'
import SncAccordionHeader from '../components/accordionheader/SncAccordionHeader.vue'
import SncAccordionContent from '../components/accordioncontent/SncAccordionContent.vue'
import SncListbox from '../components/listbox/SncListbox.vue'
import SncMultiSelect from '../components/multiselect/SncMultiSelect.vue'
import SncAutoComplete from '../components/autocomplete/SncAutoComplete.vue'
import SncPassword from '../components/password/SncPassword.vue'
import SncStepper from '../components/stepper/SncStepper.vue'
import SncStepList from '../components/steplist/SncStepList.vue'
import SncStep from '../components/step/SncStep.vue'
import SncTreeSelect from '../components/treeselect/SncTreeSelect.vue'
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

  it('корректно работает при вложенных focus-trap и игнорирует элементы внутри display:none родителя', async () => {
    const outerActive = ref(true)
    const innerActive = ref(false)

    const Comp = defineComponent({
      setup() {
        const outerRef = ref<HTMLElement | null>(null)
        const innerRef = ref<HTMLElement | null>(null)
        useFocusTrap(outerRef, outerActive)
        useFocusTrap(innerRef, innerActive)
        return { outerRef, innerRef, innerActive }
      },
      template: `
        <div>
          <div ref="outerRef">
            <button id="outer-btn">Outer</button>
            <div style="display: none"><button id="hidden-child">Hidden</button></div>
          </div>
          <div v-if="innerActive" ref="innerRef">
            <button id="inner-1">Inner 1</button>
            <button id="inner-2">Inner 2</button>
          </div>
        </div>
      `
    })

    const wrapper = mount(Comp, { attachTo: document.body })
    await nextTick()
    await nextTick()

    // Скрытый потомок не должен попадать в цикл Tab
    const outerBtn = wrapper.find('#outer-btn').element as HTMLButtonElement
    outerBtn.focus()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
    expect(document.activeElement).toBe(outerBtn)

    // Открываем вложенный trap: Tab должен циклиться внутри innerRef, а не улетать в outerRef
    innerActive.value = true
    await nextTick()
    await nextTick()

    const inner1 = wrapper.find('#inner-1').element as HTMLButtonElement
    const inner2 = wrapper.find('#inner-2').element as HTMLButtonElement
    expect(document.activeElement).toBe(inner1)

    // Tab на первом элементе вложенного trap НЕ должен перехватываться внешним trap
    const tabOnInner1 = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true })
    document.dispatchEvent(tabOnInner1)
    expect(tabOnInner1.defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(inner1)

    inner2.focus()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
    expect(document.activeElement).toBe(inner1)

    wrapper.unmount()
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
    expect(wrapper.vm.pos.isPositioned.value).toBe(false)
    expect(wrapper.vm.pos.floatingStyles.value.visibility).toBe('hidden')
    expect(wrapper.vm.pos.floatingStyles.value.pointerEvents).toBe('none')

    await wrapper.vm.pos.update()
    await nextTick()

    expect(wrapper.vm.pos.isPositioned.value).toBe(true)
    expect(wrapper.vm.pos.floatingStyles.value.position).toBe('absolute')
    expect(wrapper.vm.pos.floatingStyles.value.top).toBe('8px')
    expect(wrapper.vm.pos.floatingStyles.value.visibility).toBeUndefined()
    expect(wrapper.vm.pos.floatingStyles.value.pointerEvents).toBeUndefined()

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

  it('генерирует уникальные DOM ID при рендере двух экземпляров каждого компонента', () => {
    const Host = defineComponent({
      components: {
        SncSelect,
        SncMultiSelect,
        SncAutoComplete,
        SncListbox,
        SncPassword,
        SncTreeSelect,
        SncTabs,
        SncTabList,
        SncTab,
        SncAccordion,
        SncAccordionPanel,
        SncAccordionHeader,
        SncAccordionContent,
        SncStepper,
        SncStepList,
        SncStep
      },
      template: `
        <div>
          <SncSelect :options="['A']" />
          <SncSelect :options="['B']" />
          <SncMultiSelect :options="['A']" />
          <SncMultiSelect :options="['B']" />
          <SncAutoComplete :suggestions="['A']" />
          <SncAutoComplete :suggestions="['B']" />
          <SncListbox :options="['A']" />
          <SncListbox :options="['B']" />
          <SncPassword />
          <SncPassword />
          <SncTreeSelect :options="[]" />
          <SncTreeSelect :options="[]" />
          <SncTabs value="0"><SncTabList><SncTab value="0">1</SncTab></SncTabList></SncTabs>
          <SncTabs value="0"><SncTabList><SncTab value="0">2</SncTab></SncTabList></SncTabs>
          <SncAccordion value="0"><SncAccordionPanel value="0"><SncAccordionHeader>H1</SncAccordionHeader><SncAccordionContent>C1</SncAccordionContent></SncAccordionPanel></SncAccordion>
          <SncAccordion value="0"><SncAccordionPanel value="0"><SncAccordionHeader>H2</SncAccordionHeader><SncAccordionContent>C2</SncAccordionContent></SncAccordionPanel></SncAccordion>
          <SncStepper value="1"><SncStepList><SncStep value="1">S1</SncStep></SncStepList></SncStepper>
          <SncStepper value="1"><SncStepList><SncStep value="1">S2</SncStep></SncStepList></SncStepper>
        </div>
      `
    })

    const wrapper = mount(Host)
    const ids = wrapper
      .findAll('[id]')
      .map((el) => el.attributes('id'))
      .filter((id): id is string => Boolean(id))

    const uniqueIds = new Set(ids)
    expect(uniqueIds.size).toBe(ids.length)

    // aria-controls у двух SncSelect должны быть различны
    const selects = wrapper.findAll('.snc-select [role="combobox"]')
    expect(selects[0]?.attributes('aria-controls')).not.toBe(
      selects[1]?.attributes('aria-controls')
    )
    wrapper.unmount()
  })
})

describe('SSR safety for global stacks', () => {
  it('не утекает в глобальные стеки useEscapeStack и useZIndex при отсутствии document (SSR)', () => {
    const origDocument = globalThis.document
    // Эмулируем SSR-среду без document
    vi.stubGlobal('document', undefined)
    const scope = effectScope()
    try {
      scope.run(() => {
        const handler = vi.fn()
        const { unregister } = useEscapeStack(true, handler)
        const { allocate, zIndex } = useZIndex('modal')
        const allocated = allocate()

        expect(allocated).toBeGreaterThanOrEqual(1100)
        expect(zIndex.value).toBe(allocated)
        // В SSR-среде глобальный стек zIndexManager не должен накапливать записи
        expect(zIndexManager.current()).toBe(0)

        unregister()
      })
    } finally {
      scope.stop()
      vi.stubGlobal('document', origDocument)
    }

    // После восстановления document нажатие Escape не должно вызывать SSR-обработчик
    const clientScope = effectScope()
    const clientHandler = vi.fn()
    clientScope.run(() => {
      useEscapeStack(true, clientHandler)
    })
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(clientHandler).toHaveBeenCalledTimes(1)
    clientScope.stop()
  })
})
