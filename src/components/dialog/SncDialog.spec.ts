import { mount } from '@vue/test-utils'
import { defineComponent, nextTick, ref } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import { resetEscapeStack } from '../../composables/useEscapeStack'
import { zIndexManager } from '../../composables/useZIndex'
import SncDialog from './SncDialog.vue'

afterEach(() => {
  resetEscapeStack()
  zIndexManager.reset()
  document.body.style.overflow = ''
  document.body.innerHTML = ''
})

describe('SncDialog', () => {
  it('рендерит header, content, footer, поддерживает maximizable и закрытие по маске', async () => {
    const wrapper = mount(SncDialog, {
      props: {
        visible: true,
        modal: true,
        header: 'Редактирование',
        dismissableMask: true,
        maximizable: true,
        blockScroll: true,
        appendTo: 'self',
        pt: { root: 'my-dialog' }
      },
      slots: {
        default: 'Контент окна',
        footer: '<button id="ok-btn">OK</button>'
      },
      attachTo: document.body
    })

    const dialog = wrapper.find('[role="dialog"]')
    expect(dialog.exists()).toBe(true)
    expect(dialog.classes()).toContain('my-dialog')
    expect(dialog.attributes('aria-modal')).toBe('true')
    expect(wrapper.find('.snc-dialog-title').text()).toBe('Редактирование')
    expect(wrapper.find('.snc-dialog-content').text()).toBe('Контент окна')
    expect(wrapper.find('#ok-btn').exists()).toBe(true)
    expect(document.body.style.overflow).toBe('hidden')

    // Разворачивание на весь экран
    const buttons = wrapper.findAll('.snc-dialog-header-button')
    await buttons[0]!.trigger('click')
    expect(dialog.classes()).toContain('snc-dialog-maximized')
    expect(wrapper.emitted('maximize')).toHaveLength(1)

    // Закрытие по клику на маску
    await wrapper.find('.snc-dialog-mask').trigger('mousedown')
    expect(wrapper.emitted('update:visible')?.[0]).toEqual([false])
    expect(wrapper.emitted('hide')).toHaveLength(1)

    wrapper.unmount()
    expect(document.body.style.overflow).toBe('')
  })

  it('закрывает по Escape только верхний из вложенных диалогов', async () => {
    const Host = defineComponent({
      components: { SncDialog },
      setup() {
        const first = ref(true)
        const second = ref(true)
        return { first, second }
      },
      template: `
        <div>
          <SncDialog v-model:visible="first" header="Первый" append-to="self">1</SncDialog>
          <SncDialog v-model:visible="second" header="Второй" append-to="self">2</SncDialog>
        </div>
      `
    })

    const wrapper = mount(Host, { attachTo: document.body })
    expect(wrapper.findAll('[role="dialog"]')).toHaveLength(2)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(wrapper.vm.second).toBe(false)
    expect(wrapper.vm.first).toBe(true)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(wrapper.vm.first).toBe(false)

    wrapper.unmount()
  })
})
