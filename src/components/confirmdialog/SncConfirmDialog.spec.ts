import { mount } from '@vue/test-utils'
import { defineComponent, nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { resetEscapeStack } from '../../composables/useEscapeStack'
import { zIndexManager } from '../../composables/useZIndex'
import { SncIconAlertTriangle } from '../../icons'
import { SncConfirmService, useSncConfirm } from '../../services/confirm'
import SncConfirmPopup from '../confirmpopup/SncConfirmPopup.vue'
import SncConfirmDialog from './SncConfirmDialog.vue'

afterEach(() => {
  resetEscapeStack()
  zIndexManager.reset()
  document.body.innerHTML = ''
})

describe('SncConfirmDialog & SncConfirmPopup', () => {
  it('открывает SncConfirmDialog без target и вызывает accept/reject с RU-кнопками', async () => {
    const onAccept = vi.fn()
    const onReject = vi.fn()
    const onHide = vi.fn()

    const Host = defineComponent({
      components: { SncConfirmDialog, SncConfirmPopup },
      setup() {
        const confirm = useSncConfirm()
        return { confirm }
      },
      template: `
        <div>
          <SncConfirmDialog append-to="self" />
          <SncConfirmPopup append-to="self" />
        </div>
      `
    })

    const wrapper = mount(Host, {
      global: { plugins: [SncConfirmService] },
      attachTo: document.body
    })

    wrapper.vm.confirm.require({
      header: 'Удаление записи',
      message: 'Вы уверены?',
      icon: SncIconAlertTriangle,
      accept: onAccept,
      reject: onReject,
      onHide
    })
    await nextTick()

    // Открылся только ConfirmDialog, а не ConfirmPopup
    expect(wrapper.find('.snc-confirmdialog').exists()).toBe(true)
    expect(wrapper.find('.snc-confirmpopup').exists()).toBe(false)
    expect(wrapper.find('.snc-confirmdialog-message').text()).toBe('Вы уверены?')

    const buttons = wrapper.findAll('.snc-dialog-footer button')
    expect(buttons[0]?.text()).toBe('Нет')
    expect(buttons[1]?.text()).toBe('Да')

    await buttons[1]!.trigger('click')
    expect(onAccept).toHaveBeenCalledTimes(1)
    expect(onHide).toHaveBeenCalledTimes(1)

    // Повторное открытие и отклонение
    wrapper.vm.confirm.require({
      message: 'Отменить?',
      rejectLabel: 'Назад',
      reject: onReject
    })
    await nextTick()
    const rejectBtn = wrapper.findAll('.snc-dialog-footer button')[0]!
    expect(rejectBtn.text()).toBe('Назад')
    await rejectBtn.trigger('click')
    expect(onReject).toHaveBeenCalledTimes(1)

    wrapper.unmount()
  })

  it('открывает SncConfirmPopup при переданном target и закрывает по Escape', async () => {
    const onAccept = vi.fn()

    const Host = defineComponent({
      components: { SncConfirmDialog, SncConfirmPopup },
      setup() {
        const confirm = useSncConfirm()
        return { confirm }
      },
      template: `
        <div>
          <button id="trigger">Удалить</button>
          <SncConfirmDialog append-to="self" />
          <SncConfirmPopup append-to="self" />
        </div>
      `
    })

    const wrapper = mount(Host, {
      global: { plugins: [SncConfirmService] },
      attachTo: document.body
    })

    const target = wrapper.find('#trigger').element as HTMLElement
    wrapper.vm.confirm.require({
      target,
      message: 'Точно удалить?',
      accept: onAccept
    })
    await nextTick()

    expect(wrapper.find('.snc-confirmpopup').exists()).toBe(true)
    expect(wrapper.find('.snc-confirmdialog').exists()).toBe(false)
    expect(wrapper.find('.snc-confirmpopup-message').text()).toBe('Точно удалить?')

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(wrapper.find('.snc-confirmpopup').exists()).toBe(false)

    // Повторное открытие и accept
    wrapper.vm.confirm.require({ target, message: 'Удалить?', accept: onAccept })
    await nextTick()
    const popupButtons = wrapper.findAll('.snc-confirmpopup-footer button')
    await popupButtons[1]!.trigger('click')
    expect(onAccept).toHaveBeenCalledTimes(1)

    wrapper.unmount()
  })

  it('изолирует шину SncConfirmService между независимыми Vue-приложениями', async () => {
    const makeHost = () =>
      defineComponent({
        components: { SncConfirmDialog },
        setup() {
          const confirm = useSncConfirm()
          return { confirm }
        },
        template: '<SncConfirmDialog append-to="self" />'
      })

    const app1 = mount(makeHost(), { global: { plugins: [SncConfirmService] } })
    const app2 = mount(makeHost(), { global: { plugins: [SncConfirmService] } })

    app1.vm.confirm.require({ message: 'Только app1' })
    await nextTick()

    expect(app1.find('.snc-confirmdialog').exists()).toBe(true)
    expect(app2.find('.snc-confirmdialog').exists()).toBe(false)

    app1.unmount()
    app2.unmount()
  })

  it('объединяет классы из acceptProps/rejectProps и pt вместо перезаписи', async () => {
    const Host = defineComponent({
      components: { SncConfirmDialog },
      setup() {
        const confirm = useSncConfirm()
        return { confirm }
      },
      template: `<SncConfirmDialog append-to="self" :pt="{ acceptButton: { class: 'pt-accept' }, rejectButton: { class: 'pt-reject' } }" />`
    })

    const wrapper = mount(Host, { global: { plugins: [SncConfirmService] } })
    wrapper.vm.confirm.require({
      message: 'Проверить классы',
      acceptProps: { class: 'opt-accept' } as never,
      rejectProps: { class: 'opt-reject' } as never
    })
    await nextTick()

    const buttons = wrapper.findAll('.snc-dialog-footer button')
    expect(buttons[0]?.classes()).toEqual(expect.arrayContaining(['opt-reject', 'pt-reject']))
    expect(buttons[1]?.classes()).toEqual(expect.arrayContaining(['opt-accept', 'pt-accept']))

    wrapper.unmount()
  })
})
